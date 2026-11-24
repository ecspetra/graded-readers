"""Management commands.

python -m app.cli create-superuser --email admin@example.com
python -m app.cli import-book path/to/book.epub [--owner user@example.com]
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

from .auth.security import hash_password
from .auth.security import password_errors
from .books.content import get_or_create_content
from .books.content import parse_content
from .books.content import schedule_content_parsing
from .books.services import create_book
from .books.services import validate_epub_upload
from .db import SessionLocal
from .errors import APIError
from .importer import import_from_django
from .models import Book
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


def import_book(args: argparse.Namespace) -> int:
    path = Path(args.path)
    data = path.read_bytes()
    with SessionLocal() as db:
        owner = None
        if args.owner:
            owner = db.scalar(select(User).where(func.lower(User.email) == args.owner.lower()))
            if owner is None:
                print(f"No user {args.owner}", file=sys.stderr)
                return 1
        try:
            validate_epub_upload(path.name, len(data))
            book = create_book(db, owner, path.name, data)
            db.commit()
        except APIError as error:
            db.rollback()
            print(error.body, file=sys.stderr)
            return 1
        where = f"for {args.owner}" if owner else "to the catalog"
        print(f"Imported {book.title!r} ({book.id}) {where}.")
    return 0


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
    command.add_argument("--owner", help="Email of a user: their book instead of a catalog one")
    command.set_defaults(handler=import_book)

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
