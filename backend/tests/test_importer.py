import json
import uuid

import pytest
from sqlalchemy import create_engine
from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy import text
from sqlalchemy.engine import make_url

from app import storage
from app.auth.security import hash_password
from app.config import settings
from app.importer import import_from_django
from app.models import Book
from app.models import BookContent
from app.models import BookTextBlock
from app.models import BookTextPage
from app.models import GradedVersion
from app.models import User

from .conftest import ApiClient

# The tables of the Django project, only the columns the importer reads
DJANGO_SCHEMA = """
CREATE TABLE users_user (
    id bigint PRIMARY KEY, email varchar(254), password varchar(128),
    first_name varchar(150), last_name varchar(150), is_active boolean, is_staff boolean,
    is_superuser boolean, date_joined timestamptz, last_login timestamptz,
    conversions_used integer);
CREATE TABLE account_emailaddress (id serial, user_id bigint, verified boolean);
CREATE TABLE books_book (
    id uuid PRIMARY KEY, title varchar(255), description text, language varchar(7),
    publisher varchar(255), publish_date date, copyright varchar(255), tags varchar(30)[],
    authors varchar(255)[], isbn varchar(13), original_file varchar(255), cover varchar(255),
    created_at timestamptz, updated_at timestamptz, user_id bigint, level varchar(2));
CREATE TABLE books_gradedversion (
    id uuid PRIMARY KEY, level varchar(2), language varchar(7), status varchar(255),
    progress smallint, file varchar(255), created_at timestamptz, updated_at timestamptz,
    book_id uuid, requested_at timestamptz);
CREATE TABLE books_bookcontent (
    id uuid PRIMARY KEY, status varchar(20), error text, source_hash varchar(64),
    total_blocks integer, total_length bigint, toc jsonb, parsed_at timestamptz,
    created_at timestamptz, updated_at timestamptz, book_id uuid, graded_version_id uuid,
    total_pages integer, total_words integer, words_per_page integer);
CREATE TABLE books_booktextblock (
    id serial, index integer, type varchar(10), clean_html text, text_length integer,
    previous_text_length bigint, content_id uuid);
CREATE TABLE books_booktextpage (
    id serial, number integer, html text, word_count integer, content_id uuid);
"""

CATALOG_BOOK = uuid.uuid4()
OWNED_BOOK = uuid.uuid4()
VERSION = uuid.uuid4()
CONTENT = uuid.uuid4()


@pytest.fixture
def source(tmp_path):
    """A database shaped like the Django one, with a catalog book and a user's book."""
    url = make_url(settings.sqlalchemy_url)
    name = f"{url.database}_django_source"
    admin = create_engine(url.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        connection.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
        connection.execute(text(f'CREATE DATABASE "{name}"'))
    source_url = url.set(database=name)
    engine = create_engine(source_url)

    media = tmp_path / "old_media"
    files = {
        f"books/{CATALOG_BOOK}/original/story.epub": b"catalog epub",
        f"books/{CATALOG_BOOK}/cover/cover.png": b"png",
        f"books/{CATALOG_BOOK}/graded/{VERSION}/story-en-a1.epub": b"graded epub",
        f"books/{CATALOG_BOOK}/content/{CONTENT}/images/0-pic.png": b"image",
        f"books/{OWNED_BOOK}/original/mine.epub": b"owned epub",
    }
    for name_, data in files.items():
        (media / name_).parent.mkdir(parents=True, exist_ok=True)
        (media / name_).write_bytes(data)

    with engine.begin() as connection:
        connection.execute(text(DJANGO_SCHEMA))
        connection.execute(
            text(
                "INSERT INTO users_user VALUES (7, 'Owner@Example.com', :password, 'Ann', 'Lee',"
                " true, false, false, now(), null, 1)",
            ),
            {"password": "argon2" + hash_password("old-Django-pass-5")},
        )
        connection.execute(
            text("INSERT INTO account_emailaddress (user_id, verified) VALUES (7, true)")
        )
        connection.execute(
            text(
                "INSERT INTO books_book VALUES"
                " (:catalog, 'Story', 'About', 'en', '', null, '', '{fiction}', '{Poe}', '',"
                "  :catalog_file, :cover, now(), now(), null, 'B2'),"
                " (:owned, 'Mine', '', 'es', '', null, '', '{}', '{}', null,"
                "  :owned_file, '', now(), now(), 7, '')",
            ),
            {
                "catalog": CATALOG_BOOK,
                "owned": OWNED_BOOK,
                "catalog_file": f"books/{CATALOG_BOOK}/original/story.epub",
                "cover": f"books/{CATALOG_BOOK}/cover/cover.png",
                "owned_file": f"books/{OWNED_BOOK}/original/mine.epub",
            },
        )
        connection.execute(
            text(
                "INSERT INTO books_gradedversion VALUES (:id, 'A1', 'en', 'done', 100, :file,"
                " now(), now(), :book, now())",
            ),
            {
                "id": VERSION,
                "book": CATALOG_BOOK,
                "file": f"books/{CATALOG_BOOK}/graded/{VERSION}/story-en-a1.epub",
            },
        )
        connection.execute(
            text(
                "INSERT INTO books_bookcontent VALUES (:id, 'done', '', :hash, 2, 20, :toc, now(),"
                " now(), now(), :book, null, 1, 4, 500)",
            ),
            {
                "id": CONTENT,
                "book": CATALOG_BOOK,
                "hash": "a" * 64,
                "toc": json.dumps([{"title": "One", "level": 1, "block_index": 0, "page": 1}]),
            },
        )
        image_path = f"books/{CATALOG_BOOK}/content/{CONTENT}/images/0-pic.png"
        image = f'<img src="http://localhost:8000/media/{image_path}" alt="">'
        connection.execute(
            text(
                "INSERT INTO books_booktextblock (index, type, clean_html, text_length,"
                " previous_text_length, content_id) VALUES"
                " (0, 'image', :image, 0, 0, :content),"
                " (1, 'paragraph', '<p>One two.</p>', 8, 0, :content)",
            ),
            {"image": image, "content": CONTENT},
        )
        connection.execute(
            text(
                "INSERT INTO books_booktextpage (number, html, word_count, content_id)"
                " VALUES (1, :html, 2, :content)",
            ),
            {"html": image + "<p>One two.</p>", "content": CONTENT},
        )
    engine.dispose()
    yield source_url.render_as_string(hide_password=False), media
    with admin.connect() as connection:
        connection.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
    admin.dispose()


def test_imports_books_texts_files_and_owners(db, source):
    url, media = source

    report = import_from_django(db, url, media)

    assert (report.books, report.versions, report.contents, report.blocks, report.pages) == (
        2,
        1,
        1,
        2,
        1,
    )
    assert report.users == 1
    assert report.files == 5
    assert report.missing_files == []

    catalog = db.get(Book, CATALOG_BOOK)
    assert (catalog.title, catalog.level, catalog.tags, catalog.authors) == (
        "Story",
        "B2",
        ["fiction"],
        ["Poe"],
    )
    assert catalog.user_id is None and catalog.isbn is None
    assert storage.read(catalog.original_file) == b"catalog epub"
    assert storage.read(db.get(GradedVersion, VERSION).file) == b"graded epub"
    content = db.get(BookContent, CONTENT)
    assert content.status == "done" and content.toc[0]["title"] == "One"
    image = db.scalar(select(BookTextBlock).where(BookTextBlock.index == 0))
    assert image.clean_html.startswith('<img src="/media/books/')
    assert storage.exists(image.clean_html.split('src="/media/')[1].split('"')[0])

    owner = db.scalar(select(User).where(User.email == "owner@example.com"))
    assert owner.email_verified and owner.conversions_used == 1
    assert db.get(Book, OWNED_BOOK).user_id == owner.id

    # The imported texts are readable and the old password still works
    guest = ApiClient()
    page = guest.get(f"/api/books/{CATALOG_BOOK}/content/pages/1/").json()
    assert page["html"].endswith("<p>One two.</p>")
    login = guest.post(
        "/api/auth/auth/login",
        json={"email": "owner@example.com", "password": "old-Django-pass-5"},
    )
    assert login.status_code == 200


def test_running_again_skips_imported_books(db, source):
    url, media = source
    import_from_django(db, url, media)

    again = import_from_django(db, url, media)

    assert (again.books, again.skipped_books, again.files) == (0, 2, 0)
    assert db.scalar(select(func.count()).select_from(Book)) == 2
    assert db.scalar(select(func.count()).select_from(BookTextPage)) == 1


def test_dry_run_changes_nothing(db, source):
    url, media = source

    report = import_from_django(db, url, media, dry_run=True)

    assert report.books == 2
    assert db.scalar(select(func.count()).select_from(Book)) == 0
    assert db.scalar(select(func.count()).select_from(User)) == 0
