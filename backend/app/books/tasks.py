"""Background work on books (Celery tasks)."""

from __future__ import annotations

import uuid

from sqlalchemy import update

from app import storage
from app.celery_app import celery
from app.config import settings
from app.db import SessionLocal
from app.models import Book
from app.models import BookContent
from app.models import GradedVersion

from .content import parse_content
from .cover_lookup import CoverQuery
from .cover_lookup import find_cover


@celery.task()
def parse_book_content(content_id: str, *, force: bool = False) -> str | None:
    """Parse the EPUB behind a BookContent into text blocks; return the status."""
    with SessionLocal() as db:
        content = db.get(BookContent, uuid.UUID(content_id))
        if content is None:
            # Book/version deleted before the task ran
            return None
        return parse_content(db, content, force=force).status


@celery.task(
    soft_time_limit=settings.graded_version_time_limit,
    time_limit=settings.graded_version_time_limit + 60,
)
def convert_graded_version(version_id: str) -> str | None:
    """Convert a pending graded version with the language model; return the status."""
    from .conversion import convert_graded_version as convert

    with SessionLocal() as db:
        version = db.get(GradedVersion, uuid.UUID(version_id))
        if version is None:
            # Deleted before the task ran
            return None
        return convert(db, version).status


@celery.task(soft_time_limit=60, time_limit=90)
def fetch_book_cover(book_id: str) -> bool | None:
    """Find a cover in public catalogs for a book without one; return if it was set."""
    with SessionLocal() as db:
        book = db.get(Book, uuid.UUID(book_id))
        if book is None or book.cover:
            return None
        query = CoverQuery(title=book.title, authors=list(book.authors), isbn=book.isbn or None)
        db.rollback()  # don't hold a transaction open during the HTTP requests

    cover = find_cover(query)
    if cover is None:
        return False
    name = storage.save(f"books/{book_id}/cover/cover.{cover.extension}", cover.data)
    with SessionLocal() as db:
        # The book may have got a cover (admin) or been deleted while we searched
        updated = db.execute(
            update(Book).where(Book.id == uuid.UUID(book_id), Book.cover == "").values(cover=name),
        ).rowcount
        db.commit()
    if not updated:
        storage.delete(name)
    return bool(updated)
