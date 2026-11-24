"""Who can see which books: the single place for book visibility rules."""

from __future__ import annotations

from sqlalchemy import ColumnElement
from sqlalchemy import or_

from app.models import Book
from app.models import GradedVersion
from app.models import User

from .enums import ConversionStatus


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
