"""Book actions shared by the API, the admin and the CLI."""

from __future__ import annotations

import datetime
import io
import re

from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import storage
from app.config import settings
from app.db import after_commit
from app.errors import permission_denied
from app.errors import validation_error
from app.models import Book
from app.models import BookContent
from app.models import GradedVersion
from app.models import User
from app.models import utcnow

from .content import schedule_content_parsing
from .conversion import schedule_conversion
from .enums import ConversionStatus
from .enums import Language
from .epub_parser import EpubParseError
from .epub_parser import read_epub_metadata
from .genres import detect_tags

TITLE_MAX_LENGTH = 255
MAX_EPUB_SIZE = 10 * 1024 * 1024
YEAR = re.compile(r"^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?")
ISBN = re.compile(r"^(\d{9}[\dX]|\d{13})$")


def _publish_date(raw: str) -> datetime.date | None:
    match = YEAR.match(raw)
    if not match:
        return None
    year, month, day = match.groups()
    try:
        return datetime.date(int(year), int(month or 1), int(day or 1))
    except ValueError:
        return None


def schedule_cover_lookup(db: Session, book: Book) -> None:
    """Queue a search for a cover in public catalogs if the book has none."""
    if book.cover:
        return
    from .tasks import fetch_book_cover

    book_id = str(book.id)
    after_commit(db, lambda: fetch_book_cover.delay(book_id))


def validate_epub_upload(filename: str | None, size: int, field: str = "original_file") -> None:
    extension = (filename or "").rsplit(".", 1)[-1].lower() if "." in (filename or "") else ""
    if extension != "epub":
        raise validation_error(
            {
                field: f"File extension “{extension}” is not allowed. "
                "Allowed extensions are: epub.",
            },
        )
    if size == 0:
        raise validation_error({field: "The submitted file is empty."})
    if size > MAX_EPUB_SIZE:
        raise validation_error({field: "The EPUB file must not exceed 10 MB."})


def create_book(db: Session, user: User | None, filename: str, data: bytes) -> Book:
    """Save an EPUB as a book filled from its metadata (does not commit).

    user=None makes a catalog book; the API always passes the uploader.
    """
    try:
        metadata = read_epub_metadata(io.BytesIO(data))
    except EpubParseError as error:
        raise validation_error({"original_file": str(error)}) from error

    if metadata.language not in Language.values():
        supported = ", ".join(language.label for language in Language)
        msg = f"The book's language is not supported yet. Supported: {supported}."
        raise validation_error({"original_file": msg})

    fallback_title = filename.rsplit(".", 1)[0] if filename else "Untitled"
    isbn = metadata.isbn if metadata.isbn and ISBN.match(metadata.isbn) else None

    duplicate = select(Book.id).where(Book.isbn == isbn)
    duplicate = (
        duplicate.where(Book.user_id == user.id)
        if user is not None
        else duplicate.where(Book.user_id.is_(None))
    )
    if isbn and db.scalar(duplicate) is not None:
        raise validation_error({"original_file": "You have already uploaded this book."})

    book = Book(
        user_id=user.id if user is not None else None,
        title=(metadata.title or fallback_title)[:TITLE_MAX_LENGTH],
        authors=[author[:255] for author in metadata.authors],
        language=metadata.language,
        description=metadata.description,
        publisher=metadata.publisher[:255],
        publish_date=_publish_date(metadata.date),
        copyright=metadata.rights[:255],
        isbn=isbn,
        tags=detect_tags(metadata.subjects),
    )
    db.add(book)
    try:
        db.flush()
    except IntegrityError as error:
        # unique_book_isbn_per_user: a parallel upload of the same edition
        db.rollback()
        raise validation_error({"original_file": "You have already uploaded this book."}) from error

    safe_name = re.sub(r"[^\w.-]", "_", filename or "book.epub")[-100:]
    book.original_file = storage.save(f"books/{book.id}/original/{safe_name}", data)
    if metadata.cover:
        cover_data, extension = metadata.cover
        book.cover = storage.save(f"books/{book.id}/cover/cover.{extension}", cover_data)

    book_id = book.id
    # The files of a book that was never committed must not stay behind
    db.info.setdefault("rollback_dirs", []).append(f"books/{book_id}")
    schedule_content_parsing(db, book)
    schedule_cover_lookup(db, book)
    return book


def create_book_from_upload(db: Session, user: User, filename: str, data: bytes) -> Book:
    """POST /api/books/: the owner is always the uploader (catalog books: admin, CLI)."""
    try:
        book = create_book(db, user, filename, data)
        db.commit()
    except Exception:
        db.rollback()
        for directory in db.info.pop("rollback_dirs", []):
            storage.delete_dir(directory)
        raise
    db.info.pop("rollback_dirs", None)
    return book


DAILY_LIMIT_WINDOW = datetime.timedelta(hours=24)
# Any constant shared by all requests: serializes the daily limit check
DAILY_LIMIT_LOCK_ID = 2_024_001


def _check_daily_conversions_limit(db: Session) -> None:
    """Refuse once the server has started DAILY_CONVERSIONS_LIMIT conversions in 24h.

    Call inside a transaction: the advisory lock is held until it ends, so two
    parallel requests can't both take the last slot.
    """
    db.execute(text("SELECT pg_advisory_xact_lock(:id)"), {"id": DAILY_LIMIT_LOCK_ID})
    since = utcnow() - DAILY_LIMIT_WINDOW
    started = db.scalar(
        select(func.count()).select_from(GradedVersion).where(GradedVersion.requested_at >= since),
    )
    if started >= settings.daily_conversions_limit:
        raise permission_denied(
            "The daily conversion limit has been reached. Please try again tomorrow.",
            code="daily_conversion_limit_reached",
        )


def request_graded_version(
    db: Session,
    user: User,
    book: Book,
    language: str,
    level: str,
) -> tuple[GradedVersion, bool]:
    """Create a pending graded version; return (version, is_new_request). Commits.

    * The same version again is not a new request and costs nothing; a failed
      one is queued again for free.
    * Every new version costs one of the user's free conversions. Staff
      (managing the catalog) are not limited.
    * The server starts at most DAILY_CONVERSIONS_LIMIT conversions in 24 hours
      for everyone together, staff and retries included: each one costs OpenAI
      requests. A refused request doesn't spend the user's conversion.
    * The conversion itself runs in a Celery task (see conversion).
    """
    try:
        # Lock the user row: two parallel requests can't both spend the last conversion
        locked_user = db.scalar(select(User).where(User.id == user.id).with_for_update())
        version = db.scalar(
            select(GradedVersion).where(
                GradedVersion.book_id == book.id,
                GradedVersion.language == language,
                GradedVersion.level == level,
            ),
        )

        if version is not None:
            if version.status != ConversionStatus.FAILED:
                db.rollback()
                return version, False
            _check_daily_conversions_limit(db)
            version.status = ConversionStatus.PENDING
            version.progress = 0
            version.requested_at = utcnow()
            schedule_conversion(db, version)
            db.commit()
            return version, True

        if not locked_user.is_staff and locked_user.conversions_left <= 0:
            raise permission_denied(
                "You have used all your free conversions.",
                code="conversion_limit_reached",
            )
        _check_daily_conversions_limit(db)

        version = GradedVersion(
            book_id=book.id,
            language=language,
            level=level,
            requested_at=utcnow(),
        )
        db.add(version)
        if not locked_user.is_staff:
            locked_user.conversions_used += 1
        db.flush()
        schedule_conversion(db, version)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return version, True


# Deleting: rows go with ON DELETE CASCADE, their files are removed after commit
# ------------------------------------------------------------------------------


def _delete_dirs_after_commit(db: Session, directories: list[str]) -> None:
    def delete() -> None:
        for directory in directories:
            storage.delete_dir(directory)

    after_commit(db, delete)


def delete_book(db: Session, book: Book) -> None:
    _delete_dirs_after_commit(db, [f"books/{book.id}"])
    db.delete(book)
    db.commit()


def delete_graded_version(db: Session, version: GradedVersion) -> None:
    directories = [f"books/{version.book_id}/graded/{version.id}"]
    content_id = db.scalar(
        select(BookContent.id).where(BookContent.graded_version_id == version.id),
    )
    if content_id:
        directories.append(f"books/{version.book_id}/content/{content_id}")
    _delete_dirs_after_commit(db, directories)
    db.delete(version)
    db.commit()


def delete_user(db: Session, user: User) -> None:
    """Delete the account with all its books, versions, reading states and words."""
    book_ids = db.scalars(select(Book.id).where(Book.user_id == user.id)).all()
    _delete_dirs_after_commit(db, [f"books/{book_id}" for book_id in book_ids])
    db.delete(user)
    db.commit()
