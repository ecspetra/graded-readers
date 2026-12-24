"""Books and graded versions: /api/books/... and /api/graded-versions/...

GET    /api/books/?list=&search=&language=&level=&tag=&page=&page_size=
GET    /api/books/{id}/
POST   /api/books/                       multipart {original_file}
DELETE /api/books/{id}/                  owner (catalog books: staff)
POST   /api/books/{id}/graded-versions/  {language, level}
PATCH  /api/books/{id}/reading-state/    {is_favorite?, is_finished?, progress?, source?}
GET    /api/graded-versions/{id}/        status and progress (polling)
DELETE /api/graded-versions/{id}/        whoever manages the book

Reader text of both (see content_router):
GET    {source}/content/  {source}/content/pages/{n}/  {source}/content/blocks/

Anyone can read the catalog; everything that changes data needs an account.
"""

from __future__ import annotations

import uuid
from collections import defaultdict
from typing import Annotated
from typing import Any

from fastapi import APIRouter
from fastapi import Body
from fastapi import File
from fastapi import Request
from fastapi import Response
from fastapi import UploadFile
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse
from sqlalchemy import Select
from sqlalchemy import and_
from sqlalchemy import exists
from sqlalchemy import func
from sqlalchemy import or_
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.auth.deps import DB
from app.auth.deps import CurrentUser
from app.auth.deps import OptionalUser
from app.errors import not_found
from app.errors import permission_denied
from app.errors import validation_error
from app.models import Book
from app.models import BookContent
from app.models import GradedVersion
from app.models import ReadingState
from app.models import User
from app.models import utcnow
from app.pagination import paginate

from . import serializers
from .enums import ConversionStatus
from .enums import Language
from .enums import Level
from .queries import can_manage_book
from .queries import visible_books_filter
from .queries import visible_versions_filter
from .services import create_book_from_upload
from .services import delete_book
from .services import delete_graded_version
from .services import request_graded_version
from .services import validate_epub_upload

router = APIRouter(tags=["books"])

# Library sections (?list=)
PUBLIC_LIBRARY = "public_library"
MY_BOOKS = "my_books"
CURRENTLY_READING = "currently_reading"
FINISHED = "finished"
FAVORITES = "favorites"
PERSONAL_LISTS = {MY_BOOKS, CURRENTLY_READING, FINISHED, FAVORITES}
BOOKS_PAGE_SIZE = 12


def parse_uuid(value: str, detail: str = "No Book matches the given query.") -> uuid.UUID:
    try:
        return uuid.UUID(value)
    except ValueError:
        raise not_found(detail) from None


def get_visible_book(db: DB, user: User | None, book_id: str) -> Book:
    book = db.scalar(
        select(Book).where(Book.id == parse_uuid(book_id), visible_books_filter(user)),
    )
    if book is None:
        raise not_found()
    return book


def get_visible_version(db: DB, user: User | None, version_id: str) -> GradedVersion:
    detail = "No GradedVersion matches the given query."
    version = db.scalar(
        select(GradedVersion)
        .join(Book, GradedVersion.book_id == Book.id)
        .where(
            GradedVersion.id == parse_uuid(version_id, detail),
            visible_books_filter(user),
            visible_versions_filter(user),
        ),
    )
    if version is None:
        raise not_found(detail)
    return version


# Loading what the serializers need, a fixed number of queries per page
# ------------------------------------------------------------------------------


def _versions_by_book(
    db: DB,
    user: User | None,
    book_ids: list[uuid.UUID],
) -> dict[uuid.UUID, list[GradedVersion]]:
    grouped: dict[uuid.UUID, list[GradedVersion]] = defaultdict(list)
    if not book_ids:
        return grouped
    versions = db.scalars(
        select(GradedVersion)
        .join(Book, GradedVersion.book_id == Book.id)
        .where(GradedVersion.book_id.in_(book_ids), visible_versions_filter(user))
        .order_by(GradedVersion.language, GradedVersion.level),
    )
    for version in versions:
        grouped[version.book_id].append(version)
    return grouped


def _states_by_book(
    db: DB,
    user: User | None,
    book_ids: list[uuid.UUID],
) -> dict[uuid.UUID, ReadingState]:
    if user is None or not book_ids:
        return {}
    states = db.scalars(
        select(ReadingState).where(
            ReadingState.user_id == user.id,
            ReadingState.book_id.in_(book_ids),
        ),
    )
    return {state.book_id: state for state in states}


def _book_detail(db: DB, user: User | None, book: Book) -> dict[str, Any]:
    content = db.scalar(select(BookContent).where(BookContent.book_id == book.id))
    return serializers.book_detail(
        book,
        user,
        _versions_by_book(db, user, [book.id]).get(book.id, []),
        _states_by_book(db, user, [book.id]).get(book.id),
        content,
    )


# Books
# ------------------------------------------------------------------------------


def _filter_list(query: Select, request: Request, user: User | None) -> Select | None:
    """Apply ?list= and the filters; None means an empty list."""
    params = request.query_params
    list_type = params.get("list") or PUBLIC_LIBRARY

    if list_type in PERSONAL_LISTS and user is None:
        return None
    # A user's own book appears in lists only once a version was requested:
    # a book that was just uploaded and never converted stays hidden
    query = query.where(
        or_(
            Book.user_id.is_(None),
            exists().where(GradedVersion.book_id == Book.id),
        ),
    )
    if list_type == PUBLIC_LIBRARY:
        query = query.where(Book.user_id.is_(None)).order_by(Book.created_at.desc())
    elif list_type == MY_BOOKS:
        query = query.where(Book.user_id == user.id).order_by(Book.created_at.desc())
    elif list_type in {CURRENTLY_READING, FINISHED, FAVORITES}:
        # One reading state per user and book: the join can't duplicate books
        query = query.join(
            ReadingState,
            (ReadingState.book_id == Book.id) & (ReadingState.user_id == user.id),
        )
        if list_type == CURRENTLY_READING:
            query = query.where(
                ReadingState.last_read_at.is_not(None),
                ReadingState.finished_at.is_(None),
            ).order_by(ReadingState.last_read_at.desc())
        elif list_type == FINISHED:
            query = query.where(ReadingState.finished_at.is_not(None)).order_by(
                ReadingState.finished_at.desc(),
            )
        else:
            query = query.where(ReadingState.is_favorite.is_(True)).order_by(
                ReadingState.updated_at.desc(),
            )
    else:
        return None

    if search := params.get("search", "").strip():
        pattern = f"%{search}%"
        query = query.where(
            or_(
                Book.title.ilike(pattern),
                func.array_to_string(Book.authors, " ").ilike(pattern),
            ),
        )
    if tag := params.get("tag"):
        query = query.where(Book.tags.contains([tag]))
    # The original or a finished version must match both the language and the level.
    # Versions are checked with EXISTS, not a join: a join returns the book
    # once per matching version, so it would show up several times in a list
    original_matches = []
    matching_versions = select(GradedVersion.id).where(
        GradedVersion.book_id == Book.id, GradedVersion.status == ConversionStatus.DONE
    )
    if language := params.get("language"):
        original_matches.append(Book.language == language)
        matching_versions = matching_versions.where(GradedVersion.language == language)
    if level := params.get("level"):
        original_matches.append(Book.level == level)
        matching_versions = matching_versions.where(GradedVersion.level == level)
    if original_matches:
        query = query.where(or_(and_(*original_matches), matching_versions.exists()))
    return query.order_by(Book.id)


@router.get("/api/books/")
def list_books(request: Request, db: DB, user: OptionalUser) -> dict[str, Any]:
    query = _filter_list(select(Book).where(visible_books_filter(user)), request, user)
    if query is None:
        return {"count": 0, "next": None, "previous": None, "results": []}
    books, page = paginate(db, request, query, default_size=BOOKS_PAGE_SIZE)
    book_ids = [book.id for book in books]
    versions = _versions_by_book(db, user, book_ids)
    states = _states_by_book(db, user, book_ids)
    return {
        **page,
        "results": [
            serializers.book_list_item(book, user, versions.get(book.id, []), states.get(book.id))
            for book in books
        ],
    }


@router.post("/api/books/", status_code=201)
def upload_book(
    db: DB,
    user: CurrentUser,
    original_file: Annotated[UploadFile | None, File()] = None,
) -> dict[str, Any]:
    if original_file is None:
        raise validation_error({"original_file": "No file was submitted."})
    data = original_file.file.read()
    validate_epub_upload(original_file.filename, len(data))
    book = create_book_from_upload(db, user, original_file.filename or "book.epub", data)
    return _book_detail(db, user, book)


@router.get("/api/books/{book_id}/")
def get_book(book_id: str, db: DB, user: OptionalUser) -> dict[str, Any]:
    return _book_detail(db, user, get_visible_book(db, user, book_id))


@router.delete("/api/books/{book_id}/", status_code=204)
def remove_book(book_id: str, db: DB, user: CurrentUser) -> Response:
    book = get_visible_book(db, user, book_id)
    if not can_manage_book(user, book):
        raise permission_denied("You can't delete this book.")
    delete_book(db, book)
    return Response(status_code=204)


@router.post("/api/books/{book_id}/graded-versions/")
def request_version(
    book_id: str,
    db: DB,
    user: CurrentUser,
    language: Annotated[Language, Body()],
    level: Annotated[Level, Body()],
) -> JSONResponse:
    book = get_visible_book(db, user, book_id)
    if not can_manage_book(user, book):
        raise permission_denied("You can only convert your own books.")
    version, is_new = request_graded_version(db, user, book, language.value, level.value)
    return JSONResponse(
        jsonable_encoder(serializers.graded_version(version)),
        status_code=201 if is_new else 200,
    )


def _validate_source(db: DB, book: Book, source: str) -> str:
    if source == serializers.ORIGINAL_SOURCE:
        return source
    try:
        version_id = uuid.UUID(source)
    except ValueError:
        version_id = None
    if version_id is None or not db.scalar(
        select(
            exists().where(GradedVersion.book_id == book.id, GradedVersion.id == version_id),
        ),
    ):
        raise validation_error({"source": "Unknown text of this book."})
    return source


@router.patch("/api/books/{book_id}/reading-state/")
def update_reading_state(
    book_id: str,
    db: DB,
    user: CurrentUser,
    body: Annotated[dict[str, Any], Body()],
) -> dict[str, Any]:
    book = get_visible_book(db, user, book_id)
    changes = _reading_state_changes(db, book, body)

    state = db.scalar(
        select(ReadingState).where(
            ReadingState.user_id == user.id, ReadingState.book_id == book.id
        ),
    )
    if state is None:
        state = ReadingState(user_id=user.id, book_id=book.id, source_progress={})
        db.add(state)
        try:
            db.flush()
        except IntegrityError:
            # Created by a parallel request
            db.rollback()
            state = db.scalar(
                select(ReadingState).where(
                    ReadingState.user_id == user.id,
                    ReadingState.book_id == book.id,
                ),
            )

    now = utcnow()
    if "progress" in changes:
        progress = changes["progress"]
        state.progress = progress
        state.last_read_at = now
        source = changes.get("source", serializers.ORIGINAL_SOURCE)
        state.source_progress = {**state.source_progress, source: progress}
    if "is_favorite" in changes:
        state.is_favorite = changes["is_favorite"]
    if "is_finished" in changes:
        if changes["is_finished"] and state.finished_at is None:
            state.finished_at = now
        elif not changes["is_finished"]:
            state.finished_at = None
    state.updated_at = now
    db.commit()
    return serializers.reading_state(state)


def _boolean(value: Any, field: str) -> bool:
    if isinstance(value, bool):
        return value
    if value in {"true", "True", "1", 1}:
        return True
    if value in {"false", "False", "0", 0}:
        return False
    raise validation_error({field: "Must be a valid boolean."})


def _reading_state_changes(db: DB, book: Book, body: dict[str, Any]) -> dict[str, Any]:
    changes: dict[str, Any] = {}
    errors: dict[str, str] = {}
    for field in ("is_favorite", "is_finished"):
        if field in body:
            try:
                changes[field] = _boolean(body[field], field)
            except Exception:
                errors[field] = "Must be a valid boolean."
    if "progress" in body:
        try:
            progress = float(body["progress"])
        except TypeError, ValueError:
            errors["progress"] = "A valid number is required."
        else:
            if progress < 0:
                errors["progress"] = "Ensure this value is greater than or equal to 0."
            elif progress > 1:
                errors["progress"] = "Ensure this value is less than or equal to 1."
            else:
                changes["progress"] = progress
    if errors:
        raise validation_error(errors)
    if "source" in body:
        changes["source"] = _validate_source(db, book, str(body["source"]))
        if "progress" not in body:
            raise validation_error({"progress": "Required with source."})
    return changes


# Graded versions
# ------------------------------------------------------------------------------


@router.get("/api/graded-versions/{version_id}/")
def get_version(version_id: str, db: DB, user: OptionalUser) -> dict[str, Any]:
    return serializers.graded_version(get_visible_version(db, user, version_id))


@router.delete("/api/graded-versions/{version_id}/", status_code=204)
def remove_version(version_id: str, db: DB, user: CurrentUser) -> Response:
    version = get_visible_version(db, user, version_id)
    if not can_manage_book(user, version.book):
        raise permission_denied("You can't delete this version.")
    delete_graded_version(db, version)
    return Response(status_code=204)
