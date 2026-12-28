"""The library: its sections and filters (GET /api/books/)."""

from __future__ import annotations

from collections.abc import Mapping
from enum import StrEnum

from sqlalchemy import ColumnElement
from sqlalchemy import Select
from sqlalchemy import and_
from sqlalchemy import exists
from sqlalchemy import func
from sqlalchemy import or_
from sqlalchemy import select

from app.models import Book
from app.models import GradedVersion
from app.models import ReadingState
from app.models import User

from .enums import ConversionStatus
from .queries import visible_books_filter


class LibrarySection(StrEnum):
    PUBLIC_LIBRARY = "public_library"
    MY_BOOKS = "my_books"
    CURRENTLY_READING = "currently_reading"
    FINISHED = "finished"
    FAVORITES = "favorites"


def library_query(user: User | None, params: Mapping[str, str]) -> Select | None:
    """Books of the section in ?list= that match the other parameters.

    None if there is no such section, or it is a personal one and user is a guest.
    """
    section = params.get("list") or LibrarySection.PUBLIC_LIBRARY
    books = _books_of_section(section, user)
    if books is None:
        return None

    # An uploaded book stays out of the lists until a version of it is requested
    conversion_requested = exists().where(GradedVersion.book_id == Book.id)
    return books.where(
        visible_books_filter(user),
        or_(Book.user_id.is_(None), conversion_requested),
        *_filters(params),
    ).order_by(Book.id)


def _books_of_section(section: str, user: User | None) -> Select | None:
    if section == LibrarySection.PUBLIC_LIBRARY:
        return select(Book).where(Book.user_id.is_(None)).order_by(Book.created_at.desc())
    if user is None:
        return None
    if section == LibrarySection.MY_BOOKS:
        return select(Book).where(Book.user_id == user.id).order_by(Book.created_at.desc())

    # One reading state per user and book: the join can't duplicate books
    books_with_state = select(Book).join(
        ReadingState,
        and_(ReadingState.book_id == Book.id, ReadingState.user_id == user.id),
    )
    match section:
        case LibrarySection.CURRENTLY_READING:
            return books_with_state.where(
                ReadingState.last_read_at.is_not(None),
                ReadingState.finished_at.is_(None),
            ).order_by(ReadingState.last_read_at.desc())
        case LibrarySection.FINISHED:
            return books_with_state.where(
                ReadingState.finished_at.is_not(None),
            ).order_by(ReadingState.finished_at.desc())
        case LibrarySection.FAVORITES:
            return books_with_state.where(
                ReadingState.is_favorite.is_(True),
            ).order_by(ReadingState.updated_at.desc())
        case _:
            return None


def _filters(params: Mapping[str, str]) -> list[ColumnElement[bool]]:
    filters: list[ColumnElement[bool]] = []
    if search := params.get("search", "").strip():
        filters.append(_title_or_author_contains(search))
    if tag := params.get("tag"):
        filters.append(Book.tags.contains([tag]))
    language = params.get("language")
    level = params.get("level")
    if language or level:
        filters.append(_original_or_version_matches(language, level))
    return filters


def _title_or_author_contains(search: str) -> ColumnElement[bool]:
    pattern = f"%{search}%"
    authors = func.array_to_string(Book.authors, " ")
    return or_(Book.title.ilike(pattern), authors.ilike(pattern))


def _original_or_version_matches(language: str | None, level: str | None) -> ColumnElement[bool]:
    """The original or one finished version matches both the language and the level."""
    original_conditions = []
    version_conditions = [
        GradedVersion.book_id == Book.id,
        GradedVersion.status == ConversionStatus.DONE,
    ]
    if language:
        original_conditions.append(Book.language == language)
        version_conditions.append(GradedVersion.language == language)
    if level:
        original_conditions.append(Book.level == level)
        version_conditions.append(GradedVersion.level == level)
    # EXISTS, not a join: a join returns the book once per matching version
    return or_(and_(*original_conditions), exists().where(*version_conditions))
