"""The public catalog: finding its books and choosing the levels to make for them."""

from __future__ import annotations

import hashlib
import io

from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Book
from app.models import BookContent
from app.models import GradedVersion

from .enums import ConversionStatus
from .enums import Language
from .enums import Level
from .epub_parser import read_epub_metadata

IN_CATALOG = Book.user_id.is_(None)
# Titles have typographic apostrophes, keyboards don't
TYPOGRAPHIC_APOSTROPHE = "\u2019"


def find_same_book(db: Session, epub: bytes, fallback_title: str) -> Book | None:
    """The catalog's copy of this EPUB: the same file, ISBN, or title and authors.

    Many public domain EPUBs have no ISBN, so the unique index can't catch them.
    """
    metadata = read_epub_metadata(io.BytesIO(epub))
    same_file = (
        select(Book)
        .join(BookContent, BookContent.book_id == Book.id)
        .where(IN_CATALOG, BookContent.source_hash == hashlib.sha256(epub).hexdigest())
        .order_by(Book.created_at)
    )
    if book := db.scalars(same_file).first():
        return book

    title = metadata.title or fallback_title
    same_language = (
        select(Book).where(IN_CATALOG, Book.language == metadata.language).order_by(Book.created_at)
    )
    for book in db.scalars(same_language):
        if _is_same_edition(book, metadata.isbn, title, metadata.authors):
            return book
    return None


def _is_same_edition(book: Book, isbn: str, title: str, authors: list[str]) -> bool:
    if isbn and book.isbn == isbn:
        return True
    has_same_title = _plain(book.title) == _plain(title)
    has_same_authors = sorted(map(_plain, book.authors)) == sorted(map(_plain, authors))
    return has_same_title and has_same_authors


def _plain(text: str) -> str:
    """For comparing titles and names: no case, no typographic apostrophes."""
    return " ".join(_with_plain_apostrophes(text).casefold().split())


def _with_plain_apostrophes(text: str) -> str:
    return text.replace(TYPOGRAPHIC_APOSTROPHE, "'")


def find_by_title(db: Session, title: str) -> list[Book]:
    """Books with exactly this title, or else those that have it as a part of theirs."""
    stored_title = func.replace(Book.title, TYPOGRAPHIC_APOSTROPHE, "'")
    books = db.scalars(
        select(Book)
        .where(
            IN_CATALOG,
            stored_title.icontains(_with_plain_apostrophes(title), autoescape=True),
        )
        .order_by(Book.title),
    ).all()
    return [book for book in books if _plain(book.title) == _plain(title)] or list(books)


def is_level_offered(book: Book, original_level: str, language: str, level: str) -> bool:
    """Only levels below the original, or the same one in another language.

    This rule is for the catalog: users may request any level on the site.
    """
    if not original_level:
        return True
    if level == original_level:
        return language != book.language
    # Level codes sort from the easiest to the hardest
    return level < original_level


def catalog_levels(db: Session) -> list[tuple[Language, Level]]:
    """Each language and level that at least one original or finished version has."""
    originals = select(Book.language, Book.level).where(IN_CATALOG)
    versions = (
        select(GradedVersion.language, GradedVersion.level)
        .join(Book, GradedVersion.book_id == Book.id)
        .where(IN_CATALOG, GradedVersion.status == ConversionStatus.DONE)
    )
    found = {(language, level) for language, level in db.execute(originals.union(versions))}
    return [
        (language, level) for language in Language for level in Level if (language, level) in found
    ]
