"""Books and graded versions: /api/books/... and /api/graded-versions/...

GET    /api/books/?list=&search=&language=&level=&tag=&page=&page_size=
GET    /api/books/{id}/
GET    /api/catalog/levels/              languages and levels the catalog has books for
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
from sqlalchemy import select

from app.auth.deps import DB
from app.auth.deps import CurrentUser
from app.auth.deps import OptionalUser
from app.errors import permission_denied
from app.errors import validation_error
from app.models import Book
from app.models import BookContent
from app.models import User
from app.pagination import EMPTY_PAGE
from app.pagination import paginate

from . import reading_state
from . import serializers
from .catalog import catalog_levels
from .enums import Language
from .enums import Level
from .library import library_query
from .queries import can_manage_book
from .queries import get_visible_book
from .queries import get_visible_version
from .queries import reading_states_by_book
from .queries import visible_versions_by_book
from .services import create_book_from_upload
from .services import delete_book
from .services import delete_graded_version
from .services import request_graded_version
from .services import validate_epub_upload

router = APIRouter(tags=["books"])

BOOKS_PAGE_SIZE = 12


@router.get("/api/books/")
def list_books(request: Request, db: DB, user: OptionalUser) -> dict[str, Any]:
    query = library_query(user, request.query_params)
    if query is None:
        return EMPTY_PAGE
    books, page = paginate(db, request, query, default_size=BOOKS_PAGE_SIZE)
    versions = visible_versions_by_book(db, user, books)
    states = reading_states_by_book(db, user, books)
    return {
        **page,
        "results": [
            serializers.book_list_item(book, user, versions[book.id], states.get(book.id))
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


@router.get("/api/catalog/levels/")
def list_catalog_levels(db: DB) -> list[dict[str, str]]:
    return [
        {"language": language.value, "level": level.value} for language, level in catalog_levels(db)
    ]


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


@router.patch("/api/books/{book_id}/reading-state/")
def update_reading_state(
    book_id: str,
    db: DB,
    user: CurrentUser,
    body: Annotated[dict[str, Any], Body()],
) -> dict[str, Any]:
    book = get_visible_book(db, user, book_id)
    changes = reading_state.parse_changes(db, book, body)
    state = reading_state.apply_changes(db, user, book, changes)
    return serializers.reading_state(state)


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


def _book_detail(db: DB, user: User | None, book: Book) -> dict[str, Any]:
    content = db.scalar(select(BookContent).where(BookContent.book_id == book.id))
    versions = visible_versions_by_book(db, user, [book])[book.id]
    state = reading_states_by_book(db, user, [book]).get(book.id)
    return serializers.book_detail(book, user, versions, state, content)
