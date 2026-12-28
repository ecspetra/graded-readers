"""Management commands.

python -m app.cli create-superuser --email admin@example.com
python -m app.cli import-book path/to/book.epub [--levels A2 B1 | --owner user@example.com]
python -m app.cli convert-book "Book title" --levels A2 B1 [--language es]
python -m app.cli parse-texts [--force] [--sync]
"""

from __future__ import annotations

import argparse
import getpass
import os
import sys
from pathlib import Path

from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.orm import Session

from .auth.security import hash_password
from .auth.security import password_errors
from .books.book_level import original_level
from .books.catalog import find_by_title
from .books.catalog import find_same_book
from .books.catalog import is_level_offered
from .books.content import get_or_create_content
from .books.content import parse_content
from .books.content import schedule_content_parsing
from .books.enums import ConversionStatus
from .books.enums import Language
from .books.enums import Level
from .books.epub_parser import EpubParseError
from .books.services import create_book
from .books.services import request_graded_version
from .books.services import validate_epub_upload
from .config import settings
from .db import SessionLocal
from .errors import APIError
from .importer import import_from_django
from .models import Book
from .models import GradedVersion
from .models import User


class CommandError(Exception):
    """Printed to stderr; the command exits with status 1."""


def create_superuser(args: argparse.Namespace) -> None:
    email = (args.email or input("Email: ")).strip().lower()
    password = args.password or getpass.getpass("Password: ")
    if problems := "\n".join(password_errors(password, [email])):
        if not args.password:
            raise CommandError(problems)
        print(problems, file=sys.stderr)
    with SessionLocal() as db:
        user = _find_user(db, email)
        if user is None:
            user = User(email=email)
            db.add(user)
        user.password = hash_password(password)
        user.is_staff = user.is_superuser = user.is_active = user.email_verified = True
        db.commit()
    print(f"Superuser {email} is ready.")


def _find_user(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.email) == email.lower()))


def import_book(args: argparse.Namespace) -> None:
    path = Path(args.path)
    epub = path.read_bytes()
    with SessionLocal() as db:
        # Checked first: a book must not be imported if its levels can't be made
        staff = _conversion_staff(db) if args.levels else None
        owner = _find_user(db, args.owner) if args.owner else None
        if args.owner and owner is None:
            raise CommandError(f"No user {args.owner}")

        try:
            validate_epub_upload(path.name, len(epub))
            book = None if owner else _find_in_catalog(db, epub, path)
            if book:
                print(f"Already in the catalog, not imported again: {book.title!r} ({book.id}).")
            else:
                book = create_book(db, owner, path.name, epub)
                db.commit()
                target = f"for {args.owner}" if owner else "to the catalog"
                print(f"Imported {book.title!r} ({book.id}) {target}.")
        except APIError as error:
            raise CommandError(str(error.body)) from error

        if staff:
            _queue_levels(db, staff, book, book.language, args.levels)


def _find_in_catalog(db: Session, epub: bytes, path: Path) -> Book | None:
    try:
        return find_same_book(db, epub, fallback_title=path.stem)
    except EpubParseError:
        return None  # create_book reports it


def convert_book(args: argparse.Namespace) -> None:
    """Queue graded versions of a book that is already in the catalog."""
    with SessionLocal() as db:
        staff = _conversion_staff(db)
        books = find_by_title(db, args.title)
        if len(books) != 1:
            summary = f"{len(books)} catalog books match {args.title!r}, expected one."
            raise CommandError("\n".join([summary, *(f"  {book.title}" for book in books)]))
        book = books[0]
        _queue_levels(db, staff, book, args.language or book.language, args.levels)


def _conversion_staff(db: Session) -> User:
    """The staff account that requests conversions."""
    if not settings.openai_api_key:
        raise CommandError("OPENAI_API_KEY is not set.")
    staff = db.scalar(
        select(User).where(User.is_staff, User.is_active).order_by(User.id).limit(1),
    )
    if staff is None:
        raise CommandError("Create a staff account first: create-superuser.")
    return staff


def _queue_levels(db: Session, staff: User, book: Book, language: str, levels: list[str]) -> None:
    """Request a graded version per level; failed ones are queued again."""
    print(f"{book.title} ({language})")
    try:
        original = original_level(book)
    except (EpubParseError, OSError) as error:
        raise CommandError(f"Can't read the text of the book: {error}") from error
    for level in dict.fromkeys(levels):
        if not is_level_offered(book, original, language, level):
            print(f"  {level}: skipped, the original is {original}")
            continue
        try:
            version, is_new = request_graded_version(db, staff, book, language, level)
        except APIError as error:
            raise CommandError(f"  {level}: {error.body['detail']}") from error
        print(f"  {level}: {_request_outcome(version, is_new=is_new)}")


def _request_outcome(version: GradedVersion, *, is_new: bool) -> str:
    if is_new:
        return "queued"
    if version.status == ConversionStatus.DONE:
        return "already done"
    return f"already {version.status} ({version.progress}%)"


def parse_texts(args: argparse.Namespace) -> None:
    with SessionLocal() as db:
        sources: list[Book | GradedVersion] = [
            *db.scalars(select(Book).where(Book.original_file != "")),
            *db.scalars(select(GradedVersion).where(GradedVersion.file != "")),
        ]
        if args.sync:
            for source in sources:
                _parse_now(db, source, force=args.force)
            return
        for source in sources:
            schedule_content_parsing(db, source, force=args.force)
        db.commit()
    print(f"Queued {len(sources)} texts for parsing.")


def _parse_now(db: Session, source: Book | GradedVersion, *, force: bool) -> None:
    content = parse_content(db, get_or_create_content(db, source), force=force)
    error = f" ({content.error})" if content.error else ""
    print(f"{source}: {content.status}{error}")


def import_django(args: argparse.Namespace) -> None:
    source_url = os.environ.get("SOURCE_DATABASE_URL", "")
    if not source_url:
        raise CommandError("Set SOURCE_DATABASE_URL to the old Django database.")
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


def main(argv: list[str] | None = None) -> int:
    args = _build_parser().parse_args(argv)
    try:
        args.handler(args)
    except CommandError as error:
        print(error, file=sys.stderr)
        return 1
    return 0


def _build_parser() -> argparse.ArgumentParser:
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
    return parser


if __name__ == "__main__":
    sys.exit(main())
