"""Who can see which books (the single place for these rules), and loading them."""

from __future__ import annotations

import uuid
from collections import defaultdict

from sqlalchemy import ColumnElement
from sqlalchemy import or_
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import not_found
from app.models import Book
from app.models import GradedVersion
from app.models import ReadingState
from app.models import User

from .enums import ConversionStatus

NO_BOOK = "No Book matches the given query."
NO_VERSION = "No GradedVersion matches the given query."


def visible_books_filter(user: User | None) -> ColumnElement[bool]:
    """Catalog books (no owner) for everyone, plus the user's own books."""
    public = Book.user_id.is_(None)
    if user is None:
        return public
    return or_(public, Book.user_id == user.id)


def visible_versions_filter(user: User | None) -> ColumnElement[bool]:
    """Unfinished versions are visible only to whoever manages the book.

    Expects Book to be joined (or correlated) in the query.
    """
    done = GradedVersion.status == ConversionStatus.DONE
    if user is None:
        return done
    if user.is_staff:
        return or_(done, Book.user_id == user.id, Book.user_id.is_(None))
    return or_(done, Book.user_id == user.id)


def can_manage_book(user: User | None, book: Book) -> bool:
    """Delete the book, request or delete its versions.

    The owner manages their own books; catalog books only staff.
    """
    if user is None:
        return False
    if book.user_id is None:
        return user.is_staff
    return book.user_id == user.id


def get_visible_book(db: Session, user: User | None, book_id: str) -> Book:
    book = db.scalar(
        select(Book).where(Book.id == _parse_uuid(book_id, NO_BOOK), visible_books_filter(user)),
    )
    if book is None:
        raise not_found(NO_BOOK)
    return book


def get_visible_version(db: Session, user: User | None, version_id: str) -> GradedVersion:
    version = db.scalar(
        select(GradedVersion)
        .join(Book, GradedVersion.book_id == Book.id)
        .where(
            GradedVersion.id == _parse_uuid(version_id, NO_VERSION),
            visible_books_filter(user),
            visible_versions_filter(user),
        ),
    )
    if version is None:
        raise not_found(NO_VERSION)
    return version


def _parse_uuid(value: str, not_found_detail: str) -> uuid.UUID:
    try:
        return uuid.UUID(value)
    except ValueError:
        raise not_found(not_found_detail) from None


def visible_versions_by_book(
    db: Session,
    user: User | None,
    books: list[Book],
) -> defaultdict[uuid.UUID, list[GradedVersion]]:
    by_book: defaultdict[uuid.UUID, list[GradedVersion]] = defaultdict(list)
    if not books:
        return by_book
    versions = db.scalars(
        select(GradedVersion)
        .join(Book, GradedVersion.book_id == Book.id)
        .where(Book.id.in_([book.id for book in books]), visible_versions_filter(user))
        .order_by(GradedVersion.language, GradedVersion.level),
    )
    for version in versions:
        by_book[version.book_id].append(version)
    return by_book


def reading_states_by_book(
    db: Session,
    user: User | None,
    books: list[Book],
) -> dict[uuid.UUID, ReadingState]:
    if user is None or not books:
        return {}
    states = db.scalars(
        select(ReadingState).where(
            ReadingState.user_id == user.id,
            ReadingState.book_id.in_([book.id for book in books]),
        ),
    )
    return {state.book_id: state for state in states}
