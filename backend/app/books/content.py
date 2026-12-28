"""Turning an uploaded EPUB into BookContent + BookTextBlock + BookTextPage rows."""

from __future__ import annotations

import hashlib
import html
import logging
import posixpath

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

from .book_level import save_detected_level
from .enums import BlockType
from .enums import ConversionStatus
from .epub_parser import EpubParseError
from .epub_parser import ParsedBook
from .epub_parser import parse_epub
from .paginator import PageBlock
from .paginator import Pagination
from .paginator import paginate

logger = logging.getLogger(__name__)

IMAGE_STEM_MAX_LENGTH = 50


def get_or_create_content(db: Session, source: Book | GradedVersion) -> BookContent:
    owner = {"book": source} if isinstance(source, Book) else {"graded_version": source}
    content = db.scalar(select(BookContent).filter_by(**owner))
    if content is None:
        content = BookContent(**owner)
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


def parse_content(db: Session, content: BookContent, *, force: bool = False) -> BookContent:
    """Parse the content's EPUB and replace its blocks and pages. Idempotent.

    Commits as it goes: the status is visible to the reader while it works.
    """
    if not storage.exists(content.source_file):
        _set_status(db, content, ConversionStatus.FAILED, "No EPUB file is attached.")
        return content

    source_hash = _file_hash(content.source_file)
    is_new_file = source_hash != content.source_hash
    if not force and _is_up_to_date(content, source_hash):
        # Texts parsed before level detection existed have no level yet
        _update_level_if_needed(db, content, _stored_pages(db, content))
        return content

    _set_status(db, content, ConversionStatus.PROCESSING)
    try:
        pages = _replace_text(db, content, source_hash)
        _update_level_if_needed(db, content, pages, is_new_file=is_new_file)
    except EpubParseError as error:
        db.rollback()
        _set_status(db, content, ConversionStatus.FAILED, str(error))
    except Exception:
        logger.exception("Failed to parse book content %s", content.id)
        db.rollback()
        message = "Unexpected error while parsing the EPUB."
        _set_status(db, content, ConversionStatus.FAILED, message)
    return content


def _set_status(
    db: Session, content: BookContent, status: ConversionStatus, error: str = ""
) -> None:
    content.status = status
    content.error = error
    db.commit()


def _file_hash(name: str) -> str:
    with storage.open_file(name) as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def _is_up_to_date(content: BookContent, source_hash: str) -> bool:
    return (
        content.status == ConversionStatus.DONE
        and content.source_hash == source_hash
        and content.words_per_page == settings.book_page_words
    )


def _stored_pages(db: Session, content: BookContent) -> list[BookTextPage]:
    query = (
        select(BookTextPage)
        .where(BookTextPage.content_id == content.id)
        .order_by(BookTextPage.number)
    )
    return list(db.scalars(query))


def _update_level_if_needed(
    db: Session,
    content: BookContent,
    pages: list[BookTextPage],
    *,
    is_new_file: bool = False,
) -> None:
    """Graded versions have their own; one set by hand is kept until the file changes."""
    book = content.book
    if book and (is_new_file or not book.level):
        save_detected_level(db, book, (page.html for page in pages))


def _replace_text(db: Session, content: BookContent, source_hash: str) -> list[BookTextPage]:
    """Parse the EPUB and save its text in place of the previous one."""
    with storage.open_file(content.source_file) as epub:
        parsed = parse_epub(epub)
    image_urls = _replace_images(content, parsed)
    blocks = _build_blocks(content, parsed, image_urls)
    words_per_page = settings.book_page_words
    pagination = paginate(
        [PageBlock(block.type, block.clean_html) for block in blocks],
        words_per_page,
    )
    pages = _build_pages(content, pagination)

    db.execute(delete(BookTextBlock).where(BookTextBlock.content_id == content.id))
    db.execute(delete(BookTextPage).where(BookTextPage.content_id == content.id))
    db.add_all([*blocks, *pages])
    content.toc = _build_toc(parsed, pagination)
    content.total_blocks = len(blocks)
    content.total_length = parsed.total_length
    content.total_pages = len(pages)
    content.total_words = pagination.total_words
    content.words_per_page = words_per_page
    content.source_hash = source_hash
    content.parsed_at = utcnow()
    _set_status(db, content, ConversionStatus.DONE)
    return pages


def _build_blocks(
    content: BookContent, parsed: ParsedBook, image_urls: dict[str, str]
) -> list[BookTextBlock]:
    blocks: list[BookTextBlock] = []
    previous_text_length = 0
    for index, block in enumerate(parsed.blocks):
        clean_html = block.html
        if block.type == BlockType.IMAGE:
            clean_html = _image_tag(image_urls[block.image_path], block.alt)
        blocks.append(
            BookTextBlock(
                content_id=content.id,
                index=index,
                type=block.type,
                clean_html=clean_html,
                text_length=block.text_length,
                previous_text_length=previous_text_length,
            ),
        )
        previous_text_length += block.text_length
    return blocks


def _image_tag(url: str, alt: str) -> str:
    return f'<img src="{html.escape(url)}" alt="{html.escape(alt)}">'


def _replace_images(content: BookContent, parsed: ParsedBook) -> dict[str, str]:
    """Store the images in place of the previous ones; return archive path -> URL."""
    directory = f"books/{content.owner_book.id}/content/{content.id}/images"
    for file in storage.list_files(directory):
        storage.delete(f"{directory}/{file}")

    urls: dict[str, str] = {}
    for number, (path, image) in enumerate(parsed.images.items()):
        stem = posixpath.splitext(posixpath.basename(path))[0][:IMAGE_STEM_MAX_LENGTH] or "image"
        name = storage.save(f"{directory}/{number}-{stem}.{image.extension}", image.content)
        urls[path] = storage.url(name)
    return urls


def _build_pages(content: BookContent, pagination: Pagination) -> list[BookTextPage]:
    return [
        BookTextPage(
            content_id=content.id,
            number=page.number,
            html=page.html,
            word_count=page.word_count,
        )
        for page in pagination.pages
    ]


def _build_toc(parsed: ParsedBook, pagination: Pagination) -> list[dict[str, str | int]]:
    return [
        {
            "title": entry.title,
            "level": entry.level,
            "block_index": entry.block_index,
            "page": pagination.block_pages[entry.block_index],
        }
        for entry in parsed.toc
    ]
