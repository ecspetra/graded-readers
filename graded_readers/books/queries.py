"""Who can see which books: the single place for book visibility rules."""

from __future__ import annotations

from django.db.models import Q
from django.db.models import QuerySet

from .models import Book
from .models import GradedVersion


def visible_books_filter(user, prefix: str = "") -> Q:
    """Catalog books (no owner) for everyone, plus the user's own books."""
    public = Q(**{f"{prefix}user__isnull": True})
    if user is None or not user.is_authenticated:
        return public
    return public | Q(**{f"{prefix}user": user})


def visible_books(user) -> QuerySet[Book]:
    return Book.objects.filter(visible_books_filter(user))


def visible_graded_versions(user) -> QuerySet[GradedVersion]:
    return GradedVersion.objects.select_related("book").filter(
        visible_books_filter(user, prefix="book__"),
    )


def can_manage_book(user, book: Book) -> bool:
    """Delete the book, request or delete its versions.

    The owner manages their own books; catalog books only staff.
    """
    if user is None or not user.is_authenticated:
        return False
    if book.user_id is None:
        return user.is_staff
    return book.user_id == user.id
