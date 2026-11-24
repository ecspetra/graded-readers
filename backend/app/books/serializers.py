"""JSON of books, versions, reading states and texts (the fields the frontend reads)."""

from __future__ import annotations

from typing import Any

from app import storage
from app.models import Book
from app.models import BookContent
from app.models import BookTextBlock
from app.models import BookTextPage
from app.models import GradedVersion
from app.models import ReadingState
from app.models import User

from .enums import ConversionStatus

WORDS_PER_MINUTE = 200
# Key of the book's own (not graded) text in ReadingState.source_progress
ORIGINAL_SOURCE = "original"


def graded_version(version: GradedVersion) -> dict[str, Any]:
    return {
        "id": version.id,
        "level": version.level,
        "language": version.language,
        "status": version.status,
        "progress": version.progress,
        "file": storage.url(version.file),
        "created_at": version.created_at,
        "updated_at": version.updated_at,
    }


def book_list_item(
    book: Book,
    user: User | None,
    versions: list[GradedVersion],
    state: ReadingState | None,
) -> dict[str, Any]:
    """Only what a library card needs."""
    return {
        "id": book.id,
        "title": book.title,
        "language": book.language,
        "authors": list(book.authors),
        "tags": list(book.tags),
        "cover": storage.url(book.cover),
        "graded_versions": [graded_version(version) for version in versions],
        "is_owner": bool(user and book.user_id and book.user_id == user.id),
        "is_favorite": bool(state and state.is_favorite),
        "is_finished": bool(state and state.finished_at),
        "reading_progress": state.progress if state else 0,
        "created_at": book.created_at,
    }


def book_detail(
    book: Book,
    user: User | None,
    versions: list[GradedVersion],
    state: ReadingState | None,
    content: BookContent | None,
) -> dict[str, Any]:
    reading_time = None
    if content is not None and content.total_words:
        reading_time = max(1, round(content.total_words / WORDS_PER_MINUTE))
    return {
        **book_list_item(book, user, versions, state),
        "description": book.description,
        "publisher": book.publisher,
        "publish_date": book.publish_date,
        "copyright": book.copyright,
        "isbn": book.isbn,
        "original_file": storage.url(book.original_file),
        "reading_time_minutes": reading_time,
        "source_progress": dict(state.source_progress) if state else {},
        # CEFR level of the original; "" until the text is parsed
        "level": book.level,
        # Parsing of the original text: the level is known once it is done
        "text_status": content.status if content else ConversionStatus.PENDING,
        "updated_at": book.updated_at,
    }


def reading_state(state: ReadingState) -> dict[str, Any]:
    return {
        "is_favorite": state.is_favorite,
        "is_finished": state.finished_at is not None,
        "progress": state.progress,
        "source_progress": dict(state.source_progress),
        "last_read_at": state.last_read_at,
        "finished_at": state.finished_at,
    }


def book_content(content: BookContent) -> dict[str, Any]:
    return {
        "status": content.status,
        "error": content.error,
        "total_pages": content.total_pages,
        "total_words": content.total_words,
        "words_per_page": content.words_per_page,
        "total_blocks": content.total_blocks,
        "total_length": content.total_length,
        "toc": content.toc,
        "parsed_at": content.parsed_at,
    }


def text_block(block: BookTextBlock) -> dict[str, Any]:
    return {
        "index": block.index,
        "type": block.type,
        "html": block.clean_html,
        "text_length": block.text_length,
        "previous_text_length": block.previous_text_length,
    }


def text_page(page: BookTextPage) -> dict[str, Any]:
    return {"number": page.number, "html": page.html, "word_count": page.word_count}
