"""What each public page tells search engines: metadata, structured data and content.

Everything is built for a guest, so a user's own books never get into a page.
"""

from __future__ import annotations

import textwrap
from dataclasses import dataclass
from dataclasses import field
from typing import Any

from fastapi import Request
from sqlalchemy.orm import Session

from app.books.catalog import catalog_levels
from app.books.enums import Language
from app.books.enums import Level
from app.books.library import LibrarySection
from app.books.library import library_query
from app.books.queries import get_visible_book
from app.books.queries import visible_versions_by_book
from app.config import settings
from app.errors import APIError
from app.models import Book
from app.models import User
from app.pagination import paginate

from . import structured_data
from . import urls
from .about import ABOUT_INTRO
from .about import ABOUT_SECTIONS

LIBRARY_PAGE_SIZE = 12
FEATURED_BOOKS = 4
DESCRIPTION_LENGTH = 160


@dataclass(frozen=True)
class Page:
    title: str
    description: str = ""
    # None keeps the page out of search results
    path: str | None = None
    image: str | None = None
    type: str = "website"
    template: str | None = None
    context: dict[str, Any] = field(default_factory=dict)
    structured_data: list[dict[str, Any]] = field(default_factory=list)
    status_code: int = 200


NOT_FOUND = Page(title="Page not found", status_code=404)


def home_page(db: Session) -> Page:
    books = db.scalars(library_query(None, {}).limit(FEATURED_BOOKS)).all()
    return Page(
        title="Books adapted to your language level",
        description=(
            "Read books in a foreign language with the text adapted to your CEFR level, "
            "from A1 to C2. Browse the library or convert your own EPUB."
        ),
        path=urls.HOME,
        template="home.html",
        context={"books": books, "levels": catalog_levels(db)},
        structured_data=[structured_data.website()],
    )


def about_page() -> Page:
    return Page(
        title="About",
        description=ABOUT_INTRO,
        path=urls.ABOUT,
        template="about.html",
        context={"intro": ABOUT_INTRO, "sections": ABOUT_SECTIONS},
        structured_data=[structured_data.breadcrumbs(("About", urls.ABOUT))],
    )


def library_page(db: Session, request: Request) -> Page:
    section = request.query_params.get("list") or LibrarySection.PUBLIC_LIBRARY
    if section != LibrarySection.PUBLIC_LIBRARY:
        return Page(title="Library")
    page_number = request.query_params.get("page", "1")
    if not page_number.isdecimal():
        return NOT_FOUND
    try:
        books, links = paginate(
            db, request, library_query(None, {}), default_size=LIBRARY_PAGE_SIZE
        )
    except APIError:
        return NOT_FOUND
    number = int(page_number)
    return Page(
        title="Public Library" if number == 1 else f"Public Library, page {number}",
        description="Books to read in a foreign language, listed with their CEFR level.",
        path=urls.library_page(number),
        template="library.html",
        context={
            "books": books,
            "levels": catalog_levels(db),
            "previous_page": urls.library_page(number - 1) if links["previous"] else None,
            "next_page": urls.library_page(number + 1) if links["next"] else None,
        },
        structured_data=[structured_data.breadcrumbs(("Public Library", urls.LIBRARY))],
    )


def level_page(db: Session, language_name: str, level_name: str) -> Page:
    path = f"{urls.LIBRARY}/{language_name}/{level_name}"
    for language, level in catalog_levels(db):
        if urls.level(language, level) == path:
            return _level_page(db, language, level)
    return NOT_FOUND


def _level_page(db: Session, language: Language, level: Level) -> Page:
    title = f"{language.label} books for level {level}"
    path = urls.level(language, level)
    books = db.scalars(library_query(None, {"language": language, "level": level})).all()
    return Page(
        title=title,
        description=(
            f"Books in {language.label} for CEFR level {level.label}: "
            "originals and versions adapted for learners."
        ),
        path=path,
        template="level.html",
        context={"heading": title, "books": books},
        structured_data=[
            structured_data.breadcrumbs(("Public Library", urls.LIBRARY), (title, path)),
        ],
    )


def book_page(db: Session, user: User | None, book_id: str) -> Page:
    try:
        book = get_visible_book(db, user, book_id)
    except APIError:
        return NOT_FOUND
    if book.user_id is not None:
        return Page(title="My book")

    title = _title_with_authors(book)
    versions = visible_versions_by_book(db, None, [book])[book.id]
    return Page(
        title=title,
        description=textwrap.shorten(
            book.description or f"Read {title} at your language level.",
            DESCRIPTION_LENGTH,
            placeholder="…",
        ),
        path=urls.book(book),
        image=book.cover,
        type="book",
        template="book.html",
        context={"book": book, "versions": versions},
        structured_data=[
            structured_data.book(book, versions),
            structured_data.breadcrumbs(
                ("Public Library", urls.LIBRARY), (book.title, urls.book(book))
            ),
        ],
    )


def _title_with_authors(book: Book) -> str:
    return f"{book.title} by {', '.join(book.authors)}" if book.authors else book.title


def full_title(page: Page) -> str:
    return f"{page.title} | {settings.project_name}"
