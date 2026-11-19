"""Book actions shared by the API: uploading a book and requesting a version."""

from __future__ import annotations

import datetime
import re
from typing import TYPE_CHECKING

from django.core.files.base import ContentFile
from django.db import IntegrityError
from django.db import transaction
from rest_framework.exceptions import PermissionDenied
from rest_framework.exceptions import ValidationError

from graded_readers.users.models import User

from .content import schedule_content_parsing
from .conversion import schedule_conversion
from .conversion_statuses import ConversionStatus
from .epub_parser import EpubParseError
from .epub_parser import read_epub_metadata
from .languages import Language
from .models import Book
from .models import GradedVersion

if TYPE_CHECKING:
    from django.core.files.uploadedfile import UploadedFile

TITLE_MAX_LENGTH = 255
YEAR = re.compile(r"^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?")


def _publish_date(raw: str) -> datetime.date | None:
    match = YEAR.match(raw)
    if not match:
        return None
    year, month, day = match.groups()
    try:
        return datetime.date(int(year), int(month or 1), int(day or 1))
    except ValueError:
        return None


def create_book_from_upload(user: User, file: UploadedFile) -> Book:
    """Save an uploaded EPUB as the user's book, filled from its metadata.

    The owner is always the uploader: catalog books are added only in the admin.
    """
    try:
        metadata = read_epub_metadata(file)
    except EpubParseError as error:
        raise ValidationError({"original_file": [str(error)]}) from error
    finally:
        file.seek(0)

    if metadata.language not in Language.values:
        supported = ", ".join(str(label) for _, label in Language.choices)
        msg = f"The book's language is not supported yet. Supported: {supported}."
        raise ValidationError({"original_file": [msg]})

    fallback_title = file.name.rsplit(".", 1)[0] if file.name else "Untitled"
    book = Book(
        user=user,
        title=(metadata.title or fallback_title)[:TITLE_MAX_LENGTH],
        authors=[author[:255] for author in metadata.authors],
        language=metadata.language,
        description=metadata.description,
        publisher=metadata.publisher[:255],
        publish_date=_publish_date(metadata.date),
        copyright=metadata.rights[:255],
        isbn=metadata.isbn or None,
        original_file=file,
    )
    if metadata.cover:
        data, extension = metadata.cover
        book.cover.save(f"cover.{extension}", ContentFile(data), save=False)

    try:
        with transaction.atomic():
            book.save()
    except IntegrityError as error:
        # unique_book_isbn_per_user: the same edition is already on the shelf
        raise ValidationError(
            {"original_file": ["You have already uploaded this book."]},
        ) from error

    schedule_content_parsing(book)
    return book


def request_graded_version(
    user: User,
    book: Book,
    language: str,
    level: str,
) -> tuple[GradedVersion, bool]:
    """Create a pending graded version; return (version, is_new_request).

    * The same version again is not a new request and costs nothing; a failed
      one is queued again for free.
    * Every new version costs one of the user's free conversions. Staff
      (managing the catalog) are not limited.
    * The conversion itself runs in a Celery task (see conversion).
    """
    with transaction.atomic():
        # Lock the user row: two parallel requests can't both spend the last conversion
        locked_user = User.objects.select_for_update().get(pk=user.pk)
        version = GradedVersion.objects.filter(
            book=book,
            language=language,
            level=level,
        ).first()

        if version is not None:
            if version.status != ConversionStatus.FAILED:
                return version, False
            version.status = ConversionStatus.PENDING
            version.progress = 0
            version.save(update_fields=["status", "progress", "updated_at"])
            schedule_conversion(version)
            return version, True

        if not locked_user.is_staff and locked_user.conversions_left <= 0:
            msg = "You have used all your free conversions."
            raise PermissionDenied({"detail": msg, "code": "conversion_limit_reached"})

        version = GradedVersion.objects.create(
            book=book,
            language=language,
            level=level,
        )
        if not locked_user.is_staff:
            locked_user.conversions_used += 1
            locked_user.save(update_fields=["conversions_used"])
        schedule_conversion(version)

    return version, True
