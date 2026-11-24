"""Converting a book into a graded version: its EPUB rewritten for a CEFR level."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

from slugify import slugify
from sqlalchemy import select
from sqlalchemy import update
from sqlalchemy.orm import Session

from app import storage
from app.books.content import schedule_content_parsing
from app.books.enums import ConversionStatus
from app.db import SessionLocal
from app.db import after_commit
from app.models import GradedVersion
from app.models import utcnow

from .epub_converter import EpubConverter
from .text_adapter import OpenAiTextAdapter

if TYPE_CHECKING:
    from .text_adapter import TextAdapter

logger = logging.getLogger(__name__)

FILE_STEM_MAX_LENGTH = 80


def schedule_conversion(db: Session, version: GradedVersion) -> None:
    """Queue converting a pending version once the current transaction commits."""
    from app.books.tasks import convert_graded_version

    version_id = str(version.id)
    after_commit(db, lambda: convert_graded_version.delay(version_id))


class _ProgressReporter:
    """Store the share of paragraphs adapted as GradedVersion.progress (0..99).

    100 is set only together with DONE. Written only when the percentage grows,
    so a book of thousands of paragraphs makes at most ~100 small updates.
    Uses its own session: the progress is committed while the conversion runs.
    """

    def __init__(self, version: GradedVersion) -> None:
        self.version_id = version.id
        self.percent = 0

    def __call__(self, completed: int, total: int) -> None:
        percent = min(completed * 100 // total, 99) if total else 0
        if percent > self.percent:
            self.percent = percent
            with SessionLocal() as db:
                db.execute(
                    update(GradedVersion)
                    .where(GradedVersion.id == self.version_id)
                    .values(progress=percent),
                )
                db.commit()


def _file_name(version: GradedVersion) -> str:
    stem = slugify(version.book.title)[:FILE_STEM_MAX_LENGTH] or "book"
    return f"{stem}-{version.language}-{version.level.lower()}.epub"


def convert_graded_version(
    db: Session,
    version: GradedVersion,
    adapter: TextAdapter | None = None,
) -> GradedVersion:
    """Grade the book's original EPUB for the version's level and language.

    Only a pending version is converted (a duplicated task does nothing).
    On success the version is DONE with its file, and the file is queued for
    parsing into reader text; on any error it is FAILED (requesting it again
    retries for free, see services.request_graded_version).
    """
    claimed = db.execute(
        update(GradedVersion)
        .where(
            GradedVersion.id == version.id,
            GradedVersion.status == ConversionStatus.PENDING,
        )
        .values(status=ConversionStatus.PROCESSING, progress=0, updated_at=utcnow()),
    ).rowcount
    db.commit()
    db.refresh(version)
    if not claimed:
        return version

    book = version.book
    # Same language as the book: only simplify; otherwise translate too
    target_language = version.language if version.language != book.language else None
    try:
        converter = EpubConverter(adapter or OpenAiTextAdapter())
        with storage.open_file(book.original_file) as source:
            data = converter.convert(
                source,
                version.level,
                target_language,
                _ProgressReporter(version),
            )
    except Exception:
        logger.exception("Conversion of graded version %s failed", version.id)
        db.execute(
            update(GradedVersion)
            .where(GradedVersion.id == version.id)
            .values(status=ConversionStatus.FAILED, updated_at=utcnow()),
        )
        db.commit()
        db.refresh(version)
        return version

    current = db.scalar(
        select(GradedVersion).where(GradedVersion.id == version.id).with_for_update(),
    )
    if current is None:
        # Deleted while it was being converted
        db.rollback()
        return version

    old_file = current.file
    current.file = storage.save(
        f"books/{current.book_id}/graded/{current.id}/{_file_name(current)}",
        data,
    )
    current.status = ConversionStatus.DONE
    current.progress = 100
    if old_file:
        after_commit(db, lambda: storage.delete(old_file))
    schedule_content_parsing(db, current)
    db.commit()
    return current
