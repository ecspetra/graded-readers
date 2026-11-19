"""Converting a book into a graded version: its EPUB rewritten for a CEFR level."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from graded_readers.books.content import schedule_content_parsing
from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.models import GradedVersion

from .epub_converter import EpubConverter
from .text_adapter import OpenAiTextAdapter

if TYPE_CHECKING:
    from .text_adapter import TextAdapter

logger = logging.getLogger(__name__)

FILE_STEM_MAX_LENGTH = 80


def schedule_conversion(version: GradedVersion) -> None:
    """Queue converting a pending version once the current transaction commits."""
    from graded_readers.books.tasks import (  # noqa: PLC0415 - tasks imports this module
        convert_graded_version,
    )

    version_id = str(version.id)
    transaction.on_commit(lambda: convert_graded_version.delay(version_id))


class _ProgressReporter:
    """Store the share of paragraphs adapted as GradedVersion.progress (0..99).

    100 is set only together with DONE. Written only when the percentage grows,
    so a book of thousands of paragraphs makes at most ~100 small updates.
    """

    def __init__(self, version: GradedVersion) -> None:
        self.version_id = version.pk
        self.percent = 0

    def __call__(self, completed: int, total: int) -> None:
        percent = min(completed * 100 // total, 99) if total else 0
        if percent > self.percent:
            self.percent = percent
            GradedVersion.objects.filter(pk=self.version_id).update(progress=percent)


def _file_name(version: GradedVersion) -> str:
    stem = slugify(version.book.title)[:FILE_STEM_MAX_LENGTH] or "book"
    return f"{stem}-{version.language}-{version.level.lower()}.epub"


def convert_graded_version(
    version: GradedVersion,
    adapter: TextAdapter | None = None,
) -> GradedVersion:
    """Grade the book's original EPUB for the version's level and language.

    Only a pending version is converted (a duplicated task does nothing).
    On success the version is DONE with its file, and the file is queued for
    parsing into reader text; on any error it is FAILED (requesting it again
    retries for free, see services.request_graded_version).
    """
    claimed = GradedVersion.objects.filter(
        pk=version.pk,
        status=ConversionStatus.PENDING,
    ).update(status=ConversionStatus.PROCESSING, progress=0, updated_at=timezone.now())
    if not claimed:
        version.refresh_from_db()
        return version
    version.status = ConversionStatus.PROCESSING
    version.progress = 0

    book = version.book
    # Same language as the book: only simplify; otherwise translate too
    target_language = version.language if version.language != book.language else None
    try:
        converter = EpubConverter(adapter or OpenAiTextAdapter())
        with book.original_file.open("rb") as source:
            data = converter.convert(
                source,
                version.level,
                target_language,
                _ProgressReporter(version),
            )
    except Exception:
        logger.exception("Conversion of graded version %s failed", version.pk)
        GradedVersion.objects.filter(pk=version.pk).update(
            status=ConversionStatus.FAILED,
            updated_at=timezone.now(),
        )
        version.status = ConversionStatus.FAILED
        return version

    if not GradedVersion.objects.filter(pk=version.pk).exists():
        # Deleted while it was being converted
        return version

    if version.file:
        version.file.delete(save=False)
    version.file.save(_file_name(version), ContentFile(data), save=False)
    version.status = ConversionStatus.DONE
    version.progress = 100
    version.save(update_fields=["file", "status", "progress", "updated_at"])
    schedule_content_parsing(version)
    return version
