"""Management commands.

python -m app.cli create-superuser --email admin@example.com
python -m app.cli import-book path/to/book.epub [--levels A2 B1 | --owner user@example.com]
python -m app.cli convert-book "Book title" --levels A2 B1 [--language es]
python -m app.cli parse-texts [--force] [--sync]
"""

from __future__ import annotations

import argparse
import getpass
import hashlib
import io
import os
import sys
from pathlib import Path

from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.orm import Session

from .auth.security import hash_password
from .auth.security import password_errors
from .books.book_level import original_level
from .books.content import get_or_create_content
from .books.content import parse_content
from .books.content import schedule_content_parsing
from .books.enums import ConversionStatus
from .books.enums import Language
from .books.enums import Level
from .books.epub_parser import EpubParseError
from .books.epub_parser import read_epub_metadata
from .books.services import create_book
from .books.services import request_graded_version
from .books.services import validate_epub_upload
from .config import settings
from .db import SessionLocal
from .errors import APIError
from .importer import import_from_django
from .models import Book
from .models import BookContent
from .models import GradedVersion
from .models import User


def create_superuser(args: argparse.Namespace) -> int:
    email = (args.email or input("Email: ")).strip().lower()
    password = args.password or getpass.getpass("Password: ")
    if problems := password_errors(password, [email]):
        print("\n".join(problems), file=sys.stderr)
        if not args.password:
            return 1
    with SessionLocal() as db:
        user = db.scalar(select(User).where(func.lower(User.email) == email))
        if user is None:
            user = User(email=email)
            db.add(user)
        user.password = hash_password(password)
        user.is_staff = user.is_superuser = user.is_active = user.email_verified = True
        db.commit()
    print(f"Superuser {email} is ready.")
    return 0


def _conversion_staff(db: Session) -> User | None:
    """The staff account that requests conversions; None (and a message) if impossible."""
    if not settings.openai_api_key:
        print("OPENAI_API_KEY is not set.", file=sys.stderr)
        return None
    staff = db.scalar(
        select(User).where(User.is_staff, User.is_active).order_by(User.id).limit(1),
    )
    if staff is None:
        print("Create a staff account first: create-superuser.", file=sys.stderr)
    return staff


def _queue_levels(db: Session, staff: User, book: Book, language: str, levels: list[str]) -> int:
    """Request a graded version per level; failed ones are queued again.

    Only levels below the original are made, or the same one in another language.
    This rule is for the catalog: users may request any level on the site.
    """
    print(f"{book.title} ({language})")
    try:
        original = original_level(book)
    except (EpubParseError, OSError) as error:
        print(f"Can't read the text of the book: {error}", file=sys.stderr)
        return 1
    for level in dict.fromkeys(levels):
        # Level codes sort from the easiest to the hardest
        is_same = level == original and language == book.language
        if original and (is_same or level > original):
            print(f"  {level}: skipped, the original is {original}")
            continue
        try:
            version, is_new = request_graded_version(db, staff, book, language, level)
        except APIError as error:
            print(f"  {level}: {error.body['detail']}", file=sys.stderr)
            return 1
        if is_new:
            print(f"  {level}: queued")
        elif version.status == ConversionStatus.DONE:
            print(f"  {level}: already done")
        else:
            print(f"  {level}: already {version.status} ({version.progress}%)")
    return 0


def _plain(text: str) -> str:
    """For comparing titles and names: no case, no typographic apostrophes."""
    return " ".join(text.replace("\u2019", "'").casefold().split())


def _find_in_catalog(db: Session, path: Path, data: bytes) -> Book | None:
    """The catalog's copy of this EPUB: the same file, ISBN, or title and authors.

    Many public domain EPUBs have no ISBN, so the unique index can't catch them.
    """
    try:
        metadata = read_epub_metadata(io.BytesIO(data))
    except EpubParseError:
        return None  # create_book reports it
    catalog = select(Book).where(Book.user_id.is_(None)).order_by(Book.created_at)
    file_hash = hashlib.sha256(data).hexdigest()
    same_file = catalog.join(BookContent, BookContent.book_id == Book.id).where(
        BookContent.source_hash == file_hash,
    )
    if book := db.scalars(same_file).first():
        return book

    title = _plain(metadata.title or path.stem)
    authors = sorted(map(_plain, metadata.authors))
    for book in db.scalars(catalog.where(Book.language == metadata.language)):
        if metadata.isbn and book.isbn == metadata.isbn:
            return book
        if _plain(book.title) == title and sorted(map(_plain, book.authors)) == authors:
            return book
    return None


def import_book(args: argparse.Namespace) -> int:
    path = Path(args.path)
    data = path.read_bytes()
    with SessionLocal() as db:
        # Checked first: a book must not be imported if its levels can't be made
        staff = _conversion_staff(db) if args.levels else None
        if args.levels and staff is None:
            return 1
        owner = None
        if args.owner:
            owner = db.scalar(select(User).where(func.lower(User.email) == args.owner.lower()))
            if owner is None:
                print(f"No user {args.owner}", file=sys.stderr)
                return 1
        try:
            validate_epub_upload(path.name, len(data))
            book = None if owner else _find_in_catalog(db, path, data)
            is_new = book is None
            if book is None:
                book = create_book(db, owner, path.name, data)
                db.commit()
        except APIError as error:
            db.rollback()
            print(error.body, file=sys.stderr)
            return 1
        where = f"for {args.owner}" if owner else "to the catalog"
        if is_new:
            print(f"Imported {book.title!r} ({book.id}) {where}.")
        else:
            print(f"Already in the catalog, not imported again: {book.title!r} ({book.id}).")
        if staff is not None:
            return _queue_levels(db, staff, book, book.language, args.levels)
    return 0


def convert_book(args: argparse.Namespace) -> int:
    """Queue graded versions of a book that is already in the catalog."""
    with SessionLocal() as db:
        staff = _conversion_staff(db)
        if staff is None:
            return 1
        # Titles have typographic apostrophes, keyboards don't
        title = func.replace(Book.title, "\u2019", "'")
        books = db.scalars(
            select(Book)
            .where(
                Book.user_id.is_(None),
                title.icontains(args.title.replace("\u2019", "'"), autoescape=True),
            )
            .order_by(Book.title),
        ).all()
        # "Emma" is that book even if "Emma and Other Stories" is there too
        books = [book for book in books if _plain(book.title) == _plain(args.title)] or books
        if len(books) != 1:
            print(
                f"{len(books)} catalog books match {args.title!r}, expected one.",
                *(f"  {book.title}" for book in books),
                sep="\n",
                file=sys.stderr,
            )
            return 1
        return _queue_levels(db, staff, books[0], args.language or books[0].language, args.levels)


def parse_texts(args: argparse.Namespace) -> int:
    with SessionLocal() as db:
        sources: list[Book | GradedVersion] = [
            *db.scalars(select(Book).where(Book.original_file != "")),
            *db.scalars(select(GradedVersion).where(GradedVersion.file != "")),
        ]
        for source in sources:
            if args.sync:
                content = parse_content(db, get_or_create_content(db, source), force=args.force)
                line = f"{source}: {content.status}"
                if content.error:
                    line += f" ({content.error})"
                print(line)
            else:
                schedule_content_parsing(db, source, force=args.force)
        db.commit()
    if not args.sync:
        print(f"Queued {len(sources)} texts for parsing.")
    return 0


def import_django(args: argparse.Namespace) -> int:
    source_url = os.environ.get("SOURCE_DATABASE_URL", "")
    if not source_url:
        print("Set SOURCE_DATABASE_URL to the old Django database.", file=sys.stderr)
        return 1
    with SessionLocal() as db:
        report = import_from_django(db, source_url, Path(args.source_media), dry_run=args.dry_run)
    print(
        f"{'Would import' if args.dry_run else 'Imported'}: {report.books} books "
        f"({report.skipped_books} already here), {report.versions} graded versions, "
        f"{report.contents} texts ({report.blocks} blocks, {report.pages} pages), "
        f"{report.users} owners, {report.files} files.",
    )
    for name in report.missing_files:
        print(f"Missing file: {name}", file=sys.stderr)
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    commands = parser.add_subparsers(dest="command", required=True)

    command = commands.add_parser("create-superuser", help="Create or update a staff account.")
    command.add_argument("--email")
    command.add_argument("--password", help="Non-interactive (e.g. in scripts)")
    command.set_defaults(handler=create_superuser)

    command = commands.add_parser("import-book", help="Add an EPUB to the public catalog.")
    command.add_argument("path")
    target = command.add_mutually_exclusive_group()
    target.add_argument("--owner", help="Email of a user: their book instead of a catalog one")
    target.add_argument(
        "--levels",
        nargs="+",
        type=str.upper,
        choices=Level.values(),
        help="Also create graded versions for these levels with OpenAI",
    )
    command.set_defaults(handler=import_book)

    command = commands.add_parser(
        "convert-book",
        help="Create graded versions of a catalog book with OpenAI, or retry failed ones.",
    )
    command.add_argument("title", help="The title or a part of it that only one book has")
    command.add_argument(
        "--levels",
        nargs="+",
        required=True,
        type=str.upper,
        choices=Level.values(),
    )
    command.add_argument(
        "--language",
        choices=Language.values(),
        help="Translate into this language (default: the book's own)",
    )
    command.set_defaults(handler=convert_book)

    command = commands.add_parser(
        "parse-texts",
        help="Parse the EPUB text of all books and graded versions into reader blocks.",
    )
    command.add_argument("--force", action="store_true", help="Re-parse unchanged files too.")
    command.add_argument("--sync", action="store_true", help="Parse here, not in Celery.")
    command.set_defaults(handler=parse_texts)

    command = commands.add_parser(
        "import-django",
        help="Copy books from the old Django database (SOURCE_DATABASE_URL).",
    )
    command.add_argument("--source-media", required=True, help="The old MEDIA_ROOT")
    command.add_argument("--dry-run", action="store_true", help="Count, change nothing.")
    command.set_defaults(handler=import_django)

    args = parser.parse_args(argv)
    return args.handler(args)


if __name__ == "__main__":
    sys.exit(main())
