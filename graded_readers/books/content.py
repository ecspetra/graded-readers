"""Turning an uploaded EPUB into BookContent + BookTextBlock rows."""

from __future__ import annotations

import hashlib
import html
import logging
import posixpath

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.db import transaction
from django.utils import timezone

from .book_text_block_types import BookTextBlockTypes
from .conversion_statuses import ConversionStatus
from .epub_parser import EpubParseError
from .epub_parser import ParsedBook
from .epub_parser import parse_epub
from .models import Book
from .models import BookContent
from .models import BookTextBlock
from .models import BookTextPage
from .models import GradedVersion
from .paginator import PageBlock
from .paginator import paginate

logger = logging.getLogger(__name__)

BULK_BATCH_SIZE = 1000


def content_images_dir(content: BookContent) -> str:
    return f"books/{content.owner_book.id}/content/{content.id}/images"


def get_or_create_content(source: Book | GradedVersion) -> BookContent:
    if isinstance(source, Book):
        content, _ = BookContent.objects.get_or_create(book=source)
    else:
        content, _ = BookContent.objects.get_or_create(graded_version=source)
    return content


def schedule_content_parsing(
    source: Book | GradedVersion,
    *,
    force: bool = False,
) -> None:
    """Queue (re)parsing of the source's EPUB once the current transaction commits.

    Call it whenever Book.original_file or GradedVersion.file is set or replaced.
    """
    from .tasks import parse_book_content  # noqa: PLC0415 - tasks imports this module

    file = source.original_file if isinstance(source, Book) else source.file
    if not file:
        return
    content = get_or_create_content(source)
    content.status = ConversionStatus.PENDING
    content.error = ""
    content.save(update_fields=["status", "error", "updated_at"])
    transaction.on_commit(
        lambda: parse_book_content.delay(str(content.id), force=force),
    )


def _file_hash(file) -> str:
    digest = hashlib.sha256()
    file.open("rb")
    try:
        for chunk in file.chunks():
            digest.update(chunk)
    finally:
        file.seek(0)
    return digest.hexdigest()


def _save_images(content: BookContent, parsed: ParsedBook) -> dict[str, str]:
    """Store the book's images in media storage; return archive path -> URL."""
    directory = content_images_dir(content)
    _delete_images(directory)
    urls = {}
    for number, (path, (data, extension)) in enumerate(parsed.images.items()):
        stem = posixpath.splitext(posixpath.basename(path))[0][:50] or "image"
        name = default_storage.save(
            f"{directory}/{number}-{stem}.{extension}",
            ContentFile(data),
        )
        urls[path] = default_storage.url(name)
    return urls


def _delete_images(directory: str) -> None:
    try:
        _, files = default_storage.listdir(directory)
    except FileNotFoundError, NotImplementedError:
        return
    for name in files:
        default_storage.delete(f"{directory}/{name}")


def _build_blocks(
    content: BookContent,
    parsed: ParsedBook,
    image_urls: dict[str, str],
) -> list[BookTextBlock]:
    blocks = []
    previous_length = 0
    for parsed_block in parsed.blocks:
        markup = parsed_block.html
        if parsed_block.type == BookTextBlockTypes.IMAGE:
            url = image_urls.get(parsed_block.image_path)
            if not url:
                continue
            alt = html.escape(parsed_block.alt)
            markup = f'<img src="{html.escape(url)}" alt="{alt}">'
        blocks.append(
            BookTextBlock(
                content=content,
                index=len(blocks),
                type=parsed_block.type,
                clean_html=markup,
                text_length=parsed_block.text_length,
                previous_text_length=previous_length,
            ),
        )
        previous_length += parsed_block.text_length
    return blocks


def _reindex_toc(parsed: ParsedBook, blocks_kept: list[bool]) -> list[dict]:
    """Shift TOC indexes if image blocks were dropped (image failed to store)."""
    new_index = []
    count = 0
    for kept in blocks_kept:
        new_index.append(count)
        count += kept
    return [
        {
            "title": entry.title,
            "level": entry.level,
            "block_index": new_index[entry.block_index],
        }
        for entry in parsed.toc
        if entry.block_index < len(new_index) and new_index[entry.block_index] < count
    ]


def parse_content(content: BookContent, *, force: bool = False) -> BookContent:
    """Parse the content's EPUB and replace its blocks and pages. Idempotent."""
    file = content.source_file
    if not file:
        content.status = ConversionStatus.FAILED
        content.error = "No EPUB file is attached."
        content.save(update_fields=["status", "error", "updated_at"])
        return content

    source_hash = _file_hash(file)
    if (
        not force
        and content.status == ConversionStatus.DONE
        and content.source_hash == source_hash
        and content.words_per_page == settings.BOOK_PAGE_WORDS
    ):
        return content

    content.status = ConversionStatus.PROCESSING
    content.error = ""
    content.save(update_fields=["status", "error", "updated_at"])

    try:
        file.open("rb")
        try:
            parsed = parse_epub(file)
        finally:
            file.close()
        image_urls = _save_images(content, parsed)
        blocks = _build_blocks(content, parsed, image_urls)
        blocks_kept = [
            block.type != BookTextBlockTypes.IMAGE or block.image_path in image_urls
            for block in parsed.blocks
        ]
        toc = _reindex_toc(parsed, blocks_kept)

        words_per_page = settings.BOOK_PAGE_WORDS
        pagination = paginate(
            [PageBlock(block.type, block.clean_html) for block in blocks],
            words_per_page,
        )
        for entry in toc:
            entry["page"] = pagination.block_pages[entry["block_index"]]
        pages = [
            BookTextPage(
                content=content,
                number=page.number,
                html=page.html,
                word_count=page.word_count,
            )
            for page in pagination.pages
        ]

        with transaction.atomic():
            content.blocks.all().delete()
            content.pages.all().delete()
            BookTextBlock.objects.bulk_create(blocks, batch_size=BULK_BATCH_SIZE)
            BookTextPage.objects.bulk_create(pages, batch_size=BULK_BATCH_SIZE)
            content.total_pages = len(pages)
            content.total_words = pagination.total_words
            content.words_per_page = words_per_page
            content.status = ConversionStatus.DONE
            content.source_hash = source_hash
            content.total_blocks = len(blocks)
            content.total_length = sum(block.text_length for block in blocks)
            content.toc = toc
            content.parsed_at = timezone.now()
            content.save()
    except EpubParseError as error:
        _mark_failed(content, str(error))
    except Exception:
        logger.exception("Failed to parse book content %s", content.id)
        _mark_failed(content, "Unexpected error while parsing the EPUB.")
    return content


def _mark_failed(content: BookContent, message: str) -> None:
    content.status = ConversionStatus.FAILED
    content.error = message
    content.save(update_fields=["status", "error", "updated_at"])
