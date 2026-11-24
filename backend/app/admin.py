"""Staff admin at /admin (sqladmin): users, books, versions, texts, reading states, words.

Catalog books (books without an owner) are added with the CLI:
    python -m app.cli import-book path/to/book.epub
"""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI
from sqladmin import Admin
from sqladmin import ModelView
from sqladmin import action
from sqladmin.authentication import AuthenticationBackend
from sqlalchemy import select
from starlette.requests import Request
from starlette.responses import RedirectResponse
from wtforms import StringField

from . import storage
from .auth.security import create_session
from .auth.security import delete_session
from .auth.security import user_for_session
from .auth.security import verify_password
from .books.content import schedule_content_parsing
from .books.services import delete_book
from .books.services import delete_graded_version
from .books.services import delete_user
from .books.services import schedule_cover_lookup
from .config import settings
from .db import SessionLocal
from .db import engine
from .models import Book
from .models import BookContent
from .models import GradedVersion
from .models import ReadingState
from .models import User
from .models import VocabularyItem

ADMIN_SESSION_KEY = "admin_session"


class StaffAuth(AuthenticationBackend):
    """Only staff can sign in; the admin keeps its own session key."""

    async def login(self, request: Request) -> bool:
        form = await request.form()
        email = str(form.get("username", "")).strip().lower()
        password = str(form.get("password", ""))
        with SessionLocal() as db:
            user = db.scalar(select(User).where(User.email == email))
            if user is None or not user.is_staff or not user.is_active:
                return False
            if not verify_password(password, user.password):
                return False
            request.session[ADMIN_SESSION_KEY] = create_session(db, user)
            db.commit()
        return True

    async def logout(self, request: Request) -> bool:
        with SessionLocal() as db:
            delete_session(db, request.session.pop(ADMIN_SESSION_KEY, None))
            db.commit()
        request.session.clear()
        return True

    async def authenticate(self, request: Request) -> bool:
        with SessionLocal() as db:
            user = user_for_session(db, request.session.get(ADMIN_SESSION_KEY))
            return bool(user and user.is_staff)


class ListField(StringField):
    """A PostgreSQL text array edited as a comma-separated line."""

    def _value(self) -> str:
        return ", ".join(self.data or [])

    def process_formdata(self, valuelist: list[Any]) -> None:
        raw = valuelist[0] if valuelist else ""
        self.data = [item.strip() for item in raw.split(",") if item.strip()]


def _redirect_back(request: Request) -> RedirectResponse:
    return RedirectResponse(request.headers.get("referer", str(request.url_for("admin:index"))))


def _selected_ids(request: Request) -> list[str]:
    return [pk for pk in request.query_params.get("pks", "").split(",") if pk]


class UserAdmin(ModelView, model=User):
    name_plural = "Users"
    icon = "fa-solid fa-user"
    column_list = [
        User.id,
        User.email,
        User.first_name,
        User.last_name,
        User.is_staff,
        User.email_verified,
        User.conversions_used,
        User.date_joined,
    ]
    column_searchable_list = [User.email, User.first_name, User.last_name]
    column_sortable_list = [User.id, User.email, User.date_joined]
    form_excluded_columns = [User.password, User.sessions, User.last_login, User.date_joined]
    column_details_exclude_list = [User.password, User.sessions]
    can_create = False

    async def delete_model(self, request: Request, pk: Any) -> None:
        with SessionLocal() as db:
            user = db.get(User, int(pk))
            if user is not None:
                delete_user(db, user)


class BookAdmin(ModelView, model=Book):
    name_plural = "Books"
    icon = "fa-solid fa-book"
    column_list = [Book.title, Book.language, Book.level, Book.user, Book.isbn, Book.created_at]
    column_searchable_list = [Book.title, Book.isbn]
    column_sortable_list = [Book.title, Book.language, Book.level, Book.created_at]
    column_default_sort = [(Book.created_at, True)]
    form_columns = [
        Book.title,
        Book.authors,
        Book.description,
        Book.language,
        Book.level,
        Book.tags,
        Book.isbn,
        Book.publisher,
        Book.publish_date,
        Book.copyright,
    ]
    form_overrides = {"authors": ListField, "tags": ListField}
    column_formatters = {Book.user: lambda m, a: m.user.email if m.user else "— catalog —"}
    can_create = False

    async def after_model_change(self, data: dict, model: Book, is_created: bool, request) -> None:
        with SessionLocal() as db:
            book = db.get(Book, model.id)
            if book is not None:
                schedule_cover_lookup(db, book)
                db.commit()

    async def delete_model(self, request: Request, pk: Any) -> None:
        with SessionLocal() as db:
            book = db.get(Book, pk)
            if book is not None:
                delete_book(db, book)

    @action(name="reparse", label="Re-parse original text", add_in_detail=True, add_in_list=True)
    async def reparse(self, request: Request) -> RedirectResponse:
        with SessionLocal() as db:
            for pk in _selected_ids(request):
                book = db.get(Book, pk)
                if book is not None and book.original_file:
                    schedule_content_parsing(db, book, force=True)
            db.commit()
        return _redirect_back(request)

    @action(name="find_cover", label="Find a cover", add_in_detail=True, add_in_list=True)
    async def find_cover(self, request: Request) -> RedirectResponse:
        with SessionLocal() as db:
            for pk in _selected_ids(request):
                book = db.get(Book, pk)
                if book is not None:
                    schedule_cover_lookup(db, book)
            db.commit()
        return _redirect_back(request)


class GradedVersionAdmin(ModelView, model=GradedVersion):
    name_plural = "Graded versions"
    icon = "fa-solid fa-layer-group"
    column_list = [
        GradedVersion.book,
        GradedVersion.language,
        GradedVersion.level,
        GradedVersion.status,
        GradedVersion.progress,
        GradedVersion.updated_at,
    ]
    column_sortable_list = [GradedVersion.status, GradedVersion.updated_at]
    column_formatters = {GradedVersion.book: lambda m, a: m.book.title if m.book else ""}
    column_formatters_detail = {GradedVersion.file: lambda m, a: storage.url(m.file) or ""}
    form_columns = [GradedVersion.status, GradedVersion.progress]
    can_create = False

    async def delete_model(self, request: Request, pk: Any) -> None:
        with SessionLocal() as db:
            version = db.get(GradedVersion, pk)
            if version is not None:
                delete_graded_version(db, version)

    @action(name="reparse", label="Re-parse text", add_in_detail=True, add_in_list=True)
    async def reparse(self, request: Request) -> RedirectResponse:
        with SessionLocal() as db:
            for pk in _selected_ids(request):
                version = db.get(GradedVersion, pk)
                if version is not None and version.file:
                    schedule_content_parsing(db, version, force=True)
            db.commit()
        return _redirect_back(request)


class BookContentAdmin(ModelView, model=BookContent):
    name = "Book text"
    name_plural = "Book texts"
    icon = "fa-solid fa-file-lines"
    column_list = [
        BookContent.id,
        BookContent.status,
        BookContent.total_pages,
        BookContent.total_words,
        BookContent.parsed_at,
    ]
    column_sortable_list = [BookContent.status, BookContent.parsed_at]
    column_details_exclude_list = [BookContent.book, BookContent.graded_version]
    # Created and filled automatically when a file is uploaded
    can_create = False
    can_edit = False


class ReadingStateAdmin(ModelView, model=ReadingState):
    name_plural = "Reading states"
    icon = "fa-solid fa-bookmark"
    column_list = [
        ReadingState.user,
        ReadingState.book,
        ReadingState.is_favorite,
        ReadingState.progress,
        ReadingState.last_read_at,
        ReadingState.finished_at,
    ]
    column_formatters = {
        ReadingState.user: lambda m, a: m.user.email,
        ReadingState.book: lambda m, a: m.book.title,
    }
    can_create = False
    can_edit = False


class VocabularyAdmin(ModelView, model=VocabularyItem):
    name = "Vocabulary item"
    name_plural = "Vocabulary"
    icon = "fa-solid fa-spell-check"
    column_list = [
        VocabularyItem.word,
        VocabularyItem.language,
        VocabularyItem.user,
        VocabularyItem.book,
        VocabularyItem.created_at,
    ]
    column_searchable_list = [VocabularyItem.word]
    column_formatters = {
        VocabularyItem.user: lambda m, a: m.user.email,
        VocabularyItem.book: lambda m, a: m.book.title if m.book else "",
    }
    can_create = False
    can_edit = False


def setup_admin(app: FastAPI) -> Admin:
    admin = Admin(
        app,
        engine,
        title=f"{settings.project_name} admin",
        authentication_backend=StaffAuth(secret_key=settings.secret_key),
    )
    for view in (
        UserAdmin,
        BookAdmin,
        GradedVersionAdmin,
        BookContentAdmin,
        ReadingStateAdmin,
        VocabularyAdmin,
    ):
        admin.add_view(view)
    return admin
