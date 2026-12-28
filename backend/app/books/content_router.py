"""Reader endpoints: parsed book text as pages and as a flat stream of blocks.

GET {source}/content/                         -> status, totals, table of contents
GET {source}/content/pages/{number}/          -> one page (exactly N words)
GET {source}/content/blocks/?from=0&limit=50  -> blocks [from, from + limit)

where {source} is /api/books/{id} (original text) or
/api/graded-versions/{id} (a graded version).
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter
from fastapi import Request
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse
from fastapi.responses import Response
from sqlalchemy import select

from app.auth.deps import DB
from app.auth.deps import OptionalUser
from app.errors import not_found
from app.errors import validation_error
from app.models import BookContent
from app.models import BookTextBlock
from app.models import BookTextPage

from . import serializers
from .enums import ConversionStatus
from .queries import get_visible_book
from .queries import get_visible_version

router = APIRouter(tags=["reader"])

DEFAULT_BLOCKS_LIMIT = 50
MAX_BLOCKS_LIMIT = 200


def _int_param(request: Request, name: str, default: int, minimum: int, maximum: int | None) -> int:
    raw = request.query_params.get(name)
    if raw is None:
        return default
    try:
        value = int(raw)
    except ValueError:
        raise validation_error({name: "Must be an integer."}) from None
    if value < minimum or (maximum is not None and value > maximum):
        bounds = f"between {minimum} and {maximum}" if maximum is not None else f">= {minimum}"
        raise validation_error({name: f"Must be {bounds}."})
    return value


def _not_modified(request: Request, etag: str) -> bool:
    return etag in [tag.strip() for tag in request.headers.get("If-None-Match", "").split(",")]


def _with_etag(response: Response, etag: str) -> Response:
    response.headers["ETag"] = etag
    # Always revalidate: the text changes only when the file is re-parsed
    response.headers["Cache-Control"] = "private, no-cache"
    return response


def _json(data: dict[str, Any], etag: str) -> Response:
    return _with_etag(JSONResponse(jsonable_encoder(data)), etag)


def _not_ready(content: BookContent) -> JSONResponse:
    return JSONResponse(
        {"detail": "The text is not ready yet.", "status": content.status},
        status_code=409,
    )


def _content_of(db: DB, *, book_id=None, version_id=None) -> BookContent:
    query = select(BookContent)
    query = (
        query.where(BookContent.book_id == book_id)
        if book_id is not None
        else query.where(BookContent.graded_version_id == version_id)
    )
    content = db.scalar(query)
    if content is None:
        raise not_found("This book has no text yet.")
    return content


def _content_meta(request: Request, content: BookContent) -> Response:
    etag = f'"{content.id}-{content.updated_at.timestamp()}"'
    if _not_modified(request, etag):
        return _with_etag(Response(status_code=304), etag)
    return _json(serializers.book_content(content), etag)


def _content_page(db: DB, request: Request, content: BookContent, number: int) -> Response:
    if content.status != ConversionStatus.DONE:
        return _not_ready(content)
    etag = f'"{content.source_hash}-{content.parsed_at.timestamp()}-p{number}"'
    if _not_modified(request, etag):
        return _with_etag(Response(status_code=304), etag)
    page = db.scalar(
        select(BookTextPage).where(
            BookTextPage.content_id == content.id,
            BookTextPage.number == number,
        ),
    )
    if page is None:
        raise not_found("No such page.")
    return _json({**serializers.text_page(page), "total_pages": content.total_pages}, etag)


def _content_blocks(db: DB, request: Request, content: BookContent) -> Response:
    if content.status != ConversionStatus.DONE:
        return _not_ready(content)
    start = _int_param(request, "from", 0, 0, None)
    limit = _int_param(request, "limit", DEFAULT_BLOCKS_LIMIT, 1, MAX_BLOCKS_LIMIT)
    etag = f'"{content.source_hash}-{content.parsed_at.timestamp()}-{start}-{limit}"'
    if _not_modified(request, etag):
        return _with_etag(Response(status_code=304), etag)

    end = start + limit
    blocks = db.scalars(
        select(BookTextBlock)
        .where(
            BookTextBlock.content_id == content.id,
            BookTextBlock.index >= start,
            BookTextBlock.index < end,
        )
        .order_by(BookTextBlock.index),
    )
    return _json(
        {
            "blocks": [serializers.text_block(block) for block in blocks],
            "next_from": end if end < content.total_blocks else None,
            "total_blocks": content.total_blocks,
        },
        etag,
    )


# Original text of a book
# ------------------------------------------------------------------------------


@router.get("/api/books/{book_id}/content/")
def book_content(book_id: str, request: Request, db: DB, user: OptionalUser) -> Response:
    book = get_visible_book(db, user, book_id)
    return _content_meta(request, _content_of(db, book_id=book.id))


@router.get("/api/books/{book_id}/content/pages/{number}/")
def book_page(
    book_id: str,
    number: int,
    request: Request,
    db: DB,
    user: OptionalUser,
) -> Response:
    book = get_visible_book(db, user, book_id)
    return _content_page(db, request, _content_of(db, book_id=book.id), number)


@router.get("/api/books/{book_id}/content/blocks/")
def book_blocks(book_id: str, request: Request, db: DB, user: OptionalUser) -> Response:
    book = get_visible_book(db, user, book_id)
    return _content_blocks(db, request, _content_of(db, book_id=book.id))


# Text of a graded version
# ------------------------------------------------------------------------------


@router.get("/api/graded-versions/{version_id}/content/")
def version_content(version_id: str, request: Request, db: DB, user: OptionalUser) -> Response:
    version = get_visible_version(db, user, version_id)
    return _content_meta(request, _content_of(db, version_id=version.id))


@router.get("/api/graded-versions/{version_id}/content/pages/{number}/")
def version_page(
    version_id: str,
    number: int,
    request: Request,
    db: DB,
    user: OptionalUser,
) -> Response:
    version = get_visible_version(db, user, version_id)
    return _content_page(db, request, _content_of(db, version_id=version.id), number)


@router.get("/api/graded-versions/{version_id}/content/blocks/")
def version_blocks(version_id: str, request: Request, db: DB, user: OptionalUser) -> Response:
    version = get_visible_version(db, user, version_id)
    return _content_blocks(db, request, _content_of(db, version_id=version.id))
