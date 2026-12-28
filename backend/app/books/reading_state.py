"""A user's reading state of a book: favorite, finished, progress of each text."""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from typing import Any

from sqlalchemy import exists
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import validation_error
from app.models import Book
from app.models import GradedVersion
from app.models import ReadingState
from app.models import User
from app.models import utcnow

# Key of the book's own (not graded) text in ReadingState.source_progress
ORIGINAL_SOURCE = "original"

TRUE_VALUES = (True, "true", "True", "1", 1)
FALSE_VALUES = (False, "false", "False", "0", 0)


@dataclass
class ReadingStateChanges:
    """None means the field was not sent and stays as it is."""

    is_favorite: bool | None = None
    is_finished: bool | None = None
    progress: float | None = None
    source: str = ORIGINAL_SOURCE


def parse_changes(db: Session, book: Book, body: dict[str, Any]) -> ReadingStateChanges:
    parsers = {
        "is_favorite": _parse_boolean,
        "is_finished": _parse_boolean,
        "progress": _parse_progress,
    }
    changes = ReadingStateChanges()
    errors: dict[str, str] = {}
    for field, parse in parsers.items():
        if field not in body:
            continue
        try:
            setattr(changes, field, parse(body[field]))
        except ValueError as error:
            errors[field] = str(error)
    if errors:
        raise validation_error(errors)

    if "source" in body:
        changes.source = str(body["source"])
        if not _is_text_of(db, book, changes.source):
            raise validation_error({"source": "Unknown text of this book."})
        if changes.progress is None:
            raise validation_error({"progress": "Required with source."})
    return changes


def _parse_boolean(value: Any) -> bool:
    if value in TRUE_VALUES:
        return True
    if value in FALSE_VALUES:
        return False
    raise ValueError("Must be a valid boolean.")


def _parse_progress(value: Any) -> float:
    try:
        progress = float(value)
    except TypeError, ValueError:
        raise ValueError("A valid number is required.") from None
    if progress < 0:
        raise ValueError("Ensure this value is greater than or equal to 0.")
    if progress > 1:
        raise ValueError("Ensure this value is less than or equal to 1.")
    return progress


def _is_text_of(db: Session, book: Book, source: str) -> bool:
    if source == ORIGINAL_SOURCE:
        return True
    try:
        version_id = uuid.UUID(source)
    except ValueError:
        return False
    is_version = exists().where(GradedVersion.book_id == book.id, GradedVersion.id == version_id)
    return bool(db.scalar(select(is_version)))


def apply_changes(
    db: Session,
    user: User,
    book: Book,
    changes: ReadingStateChanges,
) -> ReadingState:
    state = _get_or_create(db, user, book)
    now = utcnow()
    if changes.progress is not None:
        state.progress = changes.progress
        state.source_progress = {**state.source_progress, changes.source: changes.progress}
        state.last_read_at = now
    if changes.is_favorite is not None:
        state.is_favorite = changes.is_favorite
    if changes.is_finished is True:
        state.finished_at = state.finished_at or now
    elif changes.is_finished is False:
        state.finished_at = None
    state.updated_at = now
    db.commit()
    return state


def _get_or_create(db: Session, user: User, book: Book) -> ReadingState:
    find_state = select(ReadingState).where(
        ReadingState.user_id == user.id,
        ReadingState.book_id == book.id,
    )
    if state := db.scalar(find_state):
        return state
    state = ReadingState(user_id=user.id, book_id=book.id, source_progress={})
    db.add(state)
    try:
        db.flush()
    except IntegrityError:
        # Created by a parallel request
        db.rollback()
        return db.scalar(find_state)
    return state
