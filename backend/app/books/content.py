"""Turning an uploaded EPUB into BookContent + BookTextBlock + BookTextPage rows."""

from __future__ import annotations

import hashlib
import html
import logging
import posixpath
from collections.abc import Iterable

from lxml import html as lxml_html
from sqlalchemy import delete
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import storage
from app.config import settings
from app.db import after_commit
from app.models import Book
from app.models import BookContent
from app.models import BookTextBlock
from app.models import BookTextPage
from app.models import GradedVersion
from app.models import utcnow

from .enums import BlockType
from .enums import ConversionStatus
from .epub_parser import EpubParseError
from .epub_parser import ParsedBook
from .epub_parser import parse_epub
from .level_detection import detect_level
from .paginator import PageBlock
from .paginator import paginate

logger = logging.getLogger(__name__)


def content_images_dir(content: BookContent) -> str:
    return f"books/{content.owner_book.id}/content/{content.id}/images"


def get_or_create_content(db: Session, source: Book | GradedVersion) -> BookContent:
    if isinstance(source, Book):
        content = db.scalar(select(BookContent).where(BookContent.book_id == source.id))
        if content is None:
            content = BookContent(book=source)
    else:
        content = db.scalar(
            select(BookContent).where(BookContent.graded_version_id == source.id),
        )
        if content is None:
            content = BookContent(graded_version=source)
    db.add(content)
    db.flush()
    return content


def schedule_content_parsing(
    db: Session,
    source: Book | GradedVersion,
    *,
    force: bool = False,
) -> None:
    """Queue (re)parsing of the source's EPUB once the current transaction commits.

    Call it whenever Book.original_file or GradedVersion.file is set or replaced.
    """
    from .tasks import parse_book_content

    file = source.original_file if isinstance(source, Book) else source.file
    if not file:
        return
    content = get_or_create_content(db, source)
    content.status = ConversionStatus.PENDING
    content.error = ""
    content_id = str(content.id)
    after_commit(db, lambda: parse_book_content.delay(content_id, force=force))


def _file_hash(name: str) -> str:
    digest = hashlib.sha256()
    with storage.open_file(name) as file:
        for chunk in iter(lambda: file.read(64 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _save_images(content: BookContent, parsed: ParsedBook) -> dict[str, str]:
    """Store the book's images in media storage; return archive path -> URL."""
    directory = content_images_dir(content)
    _delete_images(directory)
    urls = {}
    for number, (path, (data, extension)) in enumerate(parsed.images.items()):
        stem = posixpath.splitext(posixpath.basename(path))[0][:50] or "image"
        name = storage.save(f"{directory}/{number}-{stem}.{extension}", data)
        urls[path] = storage.url(name)
    return urls


def _delete_images(directory: str) -> None:
    for name in storage.list_files(directory):
        storage.delete(f"{directory}/{name}")


def _build_blocks(
    content: BookContent,
    parsed: ParsedBook,
    image_urls: dict[str, str],
) -> list[BookTextBlock]:
    blocks = []
    previous_length = 0
    for parsed_block in parsed.blocks:
        markup = parsed_block.html
        if parsed_block.type == BlockType.IMAGE:
            url = image_urls.get(parsed_block.image_path)
            if not url:
                continue
            alt = html.escape(parsed_block.alt)
            markup = f'<img src="{html.escape(url)}" alt="{alt}">'
        blocks.append(
            BookTextBlock(
                content_id=content.id,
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


def _is_up_to_date(content: BookContent, source_hash: str) -> bool:
    return (
        content.status == ConversionStatus.DONE
        and content.source_hash == source_hash
        and content.words_per_page == settings.book_page_words
    )


def _set_status(db: Session, content: BookContent, status: str, error: str = "") -> None:
    content.status = status
    content.error = error
    db.commit()


def parse_content(db: Session, content: BookContent, *, force: bool = False) -> BookContent:
    """Parse the content's EPUB and replace its blocks and pages. Idempotent.

    Commits as it goes: the status is visible to the reader while it works.
    """
    file = content.source_file
    if not file or not storage.exists(file):
        _set_status(db, content, ConversionStatus.FAILED, "No EPUB file is attached.")
        return content

    source_hash = _file_hash(file)
    is_new_file = source_hash != content.source_hash
    if not force and _is_up_to_date(content, source_hash):
        # Text parsed before levels were detected: take the level from its pages
        pages = db.scalars(
            select(BookTextPage)
            .where(BookTextPage.content_id == content.id)
            .order_by(BookTextPage.number),
        )
        _update_book_level(db, content, pages, redetect=False)
        return content

    _set_status(db, content, ConversionStatus.PROCESSING)

    try:
        with storage.open_file(file) as source:
            parsed = parse_epub(source)
        image_urls = _save_images(content, parsed)
        blocks = _build_blocks(content, parsed, image_urls)
        blocks_kept = [
            block.type != BlockType.IMAGE or block.image_path in image_urls
            for block in parsed.blocks
        ]
        toc = _reindex_toc(parsed, blocks_kept)

        words_per_page = settings.book_page_words
        pagination = paginate(
            [PageBlock(block.type, block.clean_html) for block in blocks],
            words_per_page,
        )
        for entry in toc:
            entry["page"] = pagination.block_pages[entry["block_index"]]
        pages = [
            BookTextPage(
                content_id=content.id,
                number=page.number,
                html=page.html,
                word_count=page.word_count,
            )
            for page in pagination.pages
        ]

        db.execute(delete(BookTextBlock).where(BookTextBlock.content_id == content.id))
        db.execute(delete(BookTextPage).where(BookTextPage.content_id == content.id))
        db.add_all(blocks)
        db.add_all(pages)
        content.total_pages = len(pages)
        content.total_words = pagination.total_words
        content.words_per_page = words_per_page
        content.status = ConversionStatus.DONE
        content.error = ""
        content.source_hash = source_hash
        content.total_blocks = len(blocks)
        content.total_length = sum(block.text_length for block in blocks)
        content.toc = toc
        content.parsed_at = utcnow()
        db.commit()
        # A level set by hand in the admin is kept while the file stays the same
        _update_book_level(db, content, pages, redetect=is_new_file)
    except EpubParseError as error:
        db.rollback()
        _set_status(db, content, ConversionStatus.FAILED, str(error))
    except Exception:
        logger.exception("Failed to parse book content %s", content.id)
        db.rollback()
        _set_status(
            db,
            content,
            ConversionStatus.FAILED,
            "Unexpected error while parsing the EPUB.",
        )
    return content


def _update_book_level(
    db: Session,
    content: BookContent,
    pages: Iterable[BookTextPage],
    *,
    redetect: bool,
) -> None:
    """Detect the level of the original text (graded versions have theirs)."""
    if not content.book_id or (content.book.level and not redetect):
        return
    book = content.book
    try:
        text = "\n".join(_page_text(page.html) for page in pages)
        book.level = detect_level(text, book.language)
    except Exception:
        # The text itself is parsed fine; a missing level must not fail it
        logger.exception("Failed to detect the level of book %s", book.id)
        book.level = ""
    db.commit()


def original_level(book: Book) -> str:
    """Level of the original text; detected now if the text was not parsed yet."""
    if book.level:
        return book.level
    with storage.open_file(book.original_file) as source:
        parsed = parse_epub(source)
    text = "\n".join(_page_text(block.html) for block in parsed.blocks)
    return detect_level(text, book.language)


def _page_text(markup: str) -> str:
    if not markup.strip():
        return ""
    # Paragraphs and headings are separate sentences: keep them apart in plain text
    return "\n".join(
        element.text_content()
        for element in lxml_html.fragments_fromstring(markup)
        if not isinstance(element, str)
    )
