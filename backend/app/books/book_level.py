"""The CEFR level of a book's original text (graded versions have theirs)."""

from __future__ import annotations

import logging
from collections.abc import Iterable

from lxml import html as lxml_html
from sqlalchemy.orm import Session

from app import storage
from app.models import Book

from .epub_parser import parse_epub
from .level_detection import detect_level

logger = logging.getLogger(__name__)


def save_detected_level(db: Session, book: Book, html_parts: Iterable[str]) -> None:
    try:
        book.level = _text_level(book, html_parts)
    except Exception:
        # The text itself is parsed fine: a missing level must not fail it
        logger.exception("Failed to detect the level of book %s", book.id)
        book.level = ""
    db.commit()


def original_level(book: Book) -> str:
    """The saved level, or one detected now if the text was not parsed yet."""
    if book.level:
        return book.level
    with storage.open_file(book.original_file) as epub:
        blocks = parse_epub(epub).blocks
    return _text_level(book, (block.html for block in blocks))


def _text_level(book: Book, html_parts: Iterable[str]) -> str:
    return detect_level("\n".join(map(_plain_text, html_parts)), book.language)


def _plain_text(markup: str) -> str:
    if not markup.strip():
        return ""
    # Paragraphs and headings are separate sentences: keep them on separate lines
    return "\n".join(
        element.text_content()
        for element in lxml_html.fragments_fromstring(markup)
        if not isinstance(element, str)
    )
