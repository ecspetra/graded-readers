"""Copying books from the old Django database (graded_readers) into this one.

    SOURCE_DATABASE_URL=postgresql://user:password@host:5432/graded_readers \\
        python -m app.cli import-django --source-media /import/media

Copies books, graded versions, parsed texts (contents, blocks, pages) and their
files, keeping the ids: media paths stay the same and running it again skips
what is already here. Owners of imported books come along with their accounts
(password hashes included: Django's argon2 hashes are accepted at sign in).
Reading states and vocabulary are not copied.
"""

from __future__ import annotations

import re
import shutil
from dataclasses import dataclass
from dataclasses import field
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from sqlalchemy import insert
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import storage
from .models import Book
from .models import BookContent
from .models import BookTextBlock
from .models import BookTextPage
from .models import GradedVersion
from .models import User

BATCH = 1000
# Image links written with an absolute media URL become relative ones
ABSOLUTE_MEDIA = re.compile(r'(src=")https?://[^/"]+/media/')

BOOK_COLUMNS = (
    "id, title, description, language, level, publisher, publish_date, copyright, "
    "tags, authors, isbn, original_file, cover, created_at, updated_at, user_id"
)
VERSION_COLUMNS = (
    "id, level, language, status, progress, requested_at, file, created_at, updated_at, book_id"
)
CONTENT_COLUMNS = (
    "id, book_id, graded_version_id, status, error, source_hash, total_blocks, total_length, "
    "total_pages, total_words, words_per_page, toc, parsed_at, created_at, updated_at"
)


@dataclass
class ImportReport:
    users: int = 0
    books: int = 0
    skipped_books: int = 0
    versions: int = 0
    contents: int = 0
    blocks: int = 0
    pages: int = 0
    files: int = 0
    missing_files: list[str] = field(default_factory=list)


def _source_url(url: str) -> str:
    return re.sub(r"^postgres(ql)?(\+\w+)?://", "postgresql://", url)


def _fetch(source: psycopg.Connection, query: str, params: tuple = ()) -> list[dict]:
    with source.cursor(row_factory=dict_row) as cursor:
        cursor.execute(query, params)
        return cursor.fetchall()


def _copy_file(source_media: Path, name: str, report: ImportReport) -> None:
    if not name:
        return
    origin = source_media / name
    if not origin.is_file():
        report.missing_files.append(name)
        return
    target = storage.path(name)
    if target.exists():
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(origin, target)
    report.files += 1


def _import_owners(
    db: Session,
    source: psycopg.Connection,
    user_ids: set[int],
    report: ImportReport,
) -> dict[int, int]:
    """Create the owners of the books; return old user id -> new user id."""
    if not user_ids:
        return {}
    rows = _fetch(
        source,
        """
        SELECT u.id, u.email, u.password, u.first_name, u.last_name, u.is_active,
               u.is_staff, u.is_superuser, u.date_joined, u.last_login, u.conversions_used,
               EXISTS (SELECT 1 FROM account_emailaddress e
                       WHERE e.user_id = u.id AND e.verified) AS email_verified
        FROM users_user u WHERE u.id = ANY(%s)
        """,
        (list(user_ids),),
    )
    mapping = {}
    for row in rows:
        existing = db.scalar(select(User).where(User.email == row["email"].lower()))
        if existing is None:
            existing = User(
                email=row["email"].lower(),
                password=row["password"],
                first_name=row["first_name"],
                last_name=row["last_name"],
                is_active=row["is_active"],
                is_staff=row["is_staff"],
                is_superuser=row["is_superuser"],
                email_verified=row["email_verified"],
                conversions_used=row["conversions_used"],
                date_joined=row["date_joined"],
                last_login=row["last_login"],
            )
            db.add(existing)
            db.flush()
            report.users += 1
        mapping[row["id"]] = existing.id
    return mapping


def _insert(db: Session, model: type, rows: list[dict]) -> None:
    for start in range(0, len(rows), BATCH):
        db.execute(insert(model), rows[start : start + BATCH])


def import_from_django(
    db: Session,
    source_url: str,
    source_media: Path,
    *,
    dry_run: bool = False,
) -> ImportReport:
    report = ImportReport()
    with psycopg.connect(_source_url(source_url)) as source:
        books = _fetch(source, f"SELECT {BOOK_COLUMNS} FROM books_book ORDER BY created_at")
        existing = set(db.scalars(select(Book.id)))
        new_books = [book for book in books if book["id"] not in existing]
        report.skipped_books = len(books) - len(new_books)
        if not new_books:
            return report
        book_ids = [book["id"] for book in new_books]

        owners = _import_owners(
            db,
            source,
            {book["user_id"] for book in new_books if book["user_id"]},
            report,
        )
        for book in new_books:
            book["user_id"] = owners.get(book["user_id"]) if book["user_id"] else None
            book["isbn"] = book["isbn"] or None
            book["level"] = book["level"] or ""
        _insert(db, Book, new_books)
        report.books = len(new_books)

        versions = _fetch(
            source,
            f"SELECT {VERSION_COLUMNS} FROM books_gradedversion WHERE book_id = ANY(%s)",
            (book_ids,),
        )
        _insert(db, GradedVersion, versions)
        report.versions = len(versions)

        version_ids = [version["id"] for version in versions]
        contents = _fetch(
            source,
            f"SELECT {CONTENT_COLUMNS} FROM books_bookcontent "
            "WHERE book_id = ANY(%s) OR graded_version_id = ANY(%s)",
            (book_ids, version_ids),
        )
        _insert(db, BookContent, contents)
        report.contents = len(contents)

        content_ids = [content["id"] for content in contents]
        blocks = _fetch(
            source,
            "SELECT content_id, index, type, clean_html, text_length, previous_text_length "
            "FROM books_booktextblock WHERE content_id = ANY(%s)",
            (content_ids,),
        )
        for block in blocks:
            block["clean_html"] = ABSOLUTE_MEDIA.sub(r"\1/media/", block["clean_html"])
        _insert(db, BookTextBlock, blocks)
        report.blocks = len(blocks)

        pages = _fetch(
            source,
            "SELECT content_id, number, html, word_count "
            "FROM books_booktextpage WHERE content_id = ANY(%s)",
            (content_ids,),
        )
        for page in pages:
            page["html"] = ABSOLUTE_MEDIA.sub(r"\1/media/", page["html"])
        _insert(db, BookTextPage, pages)
        report.pages = len(pages)

    if dry_run:
        db.rollback()
        return report

    # Files first, then commit: a failed copy leaves no rows pointing at nothing
    for book in new_books:
        _copy_file(source_media, book["original_file"], report)
        _copy_file(source_media, book["cover"], report)
        # Images of parsed texts
        for directory in (source_media / "books" / str(book["id"]) / "content").glob("*/images"):
            for image in directory.iterdir():
                _copy_file(source_media, str(image.relative_to(source_media)), report)
    for version in versions:
        _copy_file(source_media, version["file"], report)
    db.commit()
    return report
