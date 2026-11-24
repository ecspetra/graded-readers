"""Test setup: a real PostgreSQL database (arrays, JSONB, advisory locks are used).

TEST_DATABASE_URL points at a server where the test database can be created,
e.g. postgresql://user:password@localhost:5432/graded_readers_test
(in Docker: docker compose run --rm api pytest).
"""

from __future__ import annotations

import os
import tempfile
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from dataclasses import field
from typing import Any
from unittest import mock

_media = tempfile.mkdtemp(prefix="graded-readers-media-")
os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql://graded_readers:graded_readers@localhost:5432/graded_readers_test",
)
os.environ["MEDIA_ROOT"] = _media
os.environ["EMAIL_ENABLED"] = "false"
os.environ.setdefault("REDIS_URL", "redis://localhost:1/0")
os.environ["SECRET_KEY"] = "test-secret"
os.environ["OPENAI_API_KEY"] = ""
os.environ["GOOGLE_BOOKS_API_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy import event  # noqa: E402
from sqlalchemy import text  # noqa: E402
from sqlalchemy.engine import make_url  # noqa: E402

from app import storage  # noqa: E402
from app.auth.security import create_session  # noqa: E402
from app.auth.security import hash_password  # noqa: E402
from app.config import settings  # noqa: E402
from app.db import Base  # noqa: E402
from app.db import SessionLocal  # noqa: E402
from app.db import engine  # noqa: E402
from app.models import Book  # noqa: E402
from app.models import User  # noqa: E402


def _create_database() -> None:
    url = make_url(settings.sqlalchemy_url)
    admin = create_engine(url.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        connection.execute(text(f'DROP DATABASE IF EXISTS "{url.database}" WITH (FORCE)'))
        connection.execute(text(f'CREATE DATABASE "{url.database}"'))
    admin.dispose()


@pytest.fixture(scope="session", autouse=True)
def _database() -> Iterator[None]:
    _create_database()
    Base.metadata.create_all(engine)
    yield
    engine.dispose()


@pytest.fixture(autouse=True)
def _clean_tables() -> Iterator[None]:
    yield
    tables = ", ".join(f'"{table.name}"' for table in Base.metadata.sorted_tables)
    with engine.begin() as connection:
        connection.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))


@pytest.fixture(autouse=True)
def _media_root(tmp_path, monkeypatch) -> None:
    monkeypatch.setattr(settings, "media_root", tmp_path / "media")


@dataclass
class QueuedTasks:
    calls: list[tuple[str, tuple, dict]] = field(default_factory=list)

    def names(self) -> list[str]:
        return [name for name, _, _ in self.calls]

    def of(self, name: str) -> list[tuple[tuple, dict]]:
        return [(args, kwargs) for task, args, kwargs in self.calls if task.endswith(name)]


@pytest.fixture(autouse=True)
def queued() -> Iterator[QueuedTasks]:
    """Celery tasks are recorded, not sent: tests run the ones they need directly."""
    tasks = QueuedTasks()

    def apply_async(task, args=None, kwargs=None, **_options):
        tasks.calls.append((task.name, tuple(args or ()), dict(kwargs or {})))
        return mock.Mock()

    with mock.patch("celery.app.task.Task.apply_async", autospec=True, side_effect=apply_async):
        yield tasks


@pytest.fixture
def db() -> Iterator[Any]:
    with SessionLocal() as session:
        yield session


_counter = {"users": 0}


def make_user(**kwargs: Any) -> User:
    _counter["users"] += 1
    kwargs.setdefault("email", f"user{_counter['users']}@example.com")
    kwargs.setdefault("password", hash_password("a-Secret-pass-42"))
    kwargs.setdefault("email_verified", True)
    with SessionLocal() as session:
        user = User(**kwargs)
        session.add(user)
        session.commit()
        return user


def make_book(user: User | None = None, *, data: bytes = b"epub", **kwargs: Any) -> Book:
    with SessionLocal() as session:
        book = Book(
            title=kwargs.pop("title", "Book"),
            language=kwargs.pop("language", "en"),
            user_id=user.id if user else None,
            **kwargs,
        )
        session.add(book)
        session.flush()
        book.original_file = storage.save(f"books/{book.id}/original/book.epub", data)
        session.commit()
        return book


def create(instance: Any) -> Any:
    with SessionLocal() as session:
        session.add(instance)
        session.commit()
        return instance


def reload(model: type, pk: Any) -> Any:
    with SessionLocal() as session:
        return session.get(model, pk)


class ApiClient(TestClient):
    """A TestClient that sends the CSRF header like the frontend's axios client."""

    CSRF = "test-csrf-token"

    def __init__(self, user: User | None = None) -> None:
        from app.main import app

        super().__init__(app)
        self.cookies.set(settings.csrf_cookie_name, self.CSRF)
        self.headers[settings.csrf_header_name] = self.CSRF
        if user is not None:
            self.login(user)

    def login(self, user: User) -> None:
        with SessionLocal() as session:
            key = create_session(session, session.get(User, user.id))
            session.commit()
        self.cookies.set(settings.session_cookie_name, key)


@pytest.fixture
def user() -> User:
    return make_user()


@pytest.fixture
def client(user) -> ApiClient:
    return ApiClient(user)


@pytest.fixture
def guest() -> ApiClient:
    return ApiClient()


@pytest.fixture
def count_queries():
    @contextmanager
    def counter() -> Iterator[list[str]]:
        statements: list[str] = []

        def record(_conn, _cursor, statement, *_args) -> None:
            statements.append(statement)

        event.listen(engine, "before_cursor_execute", record)
        try:
            yield statements
        finally:
            event.remove(engine, "before_cursor_execute", record)

    return counter
