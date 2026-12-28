"""Page-number pagination with DRF's response shape: {count, next, previous, results}."""

from __future__ import annotations

from typing import Any

from fastapi import Request
from sqlalchemy import Select
from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.orm import Session

from .errors import not_found

EMPTY_PAGE: dict[str, Any] = {"count": 0, "next": None, "previous": None, "results": []}


def _page_number(request: Request) -> int:
    raw = request.query_params.get("page", "1")
    if raw == "last":
        return -1
    try:
        number = int(raw)
    except ValueError:
        raise not_found("Invalid page.") from None
    if number < 1:
        raise not_found("Invalid page.")
    return number


def _page_size(request: Request, default: int, maximum: int) -> int:
    try:
        size = int(request.query_params.get("page_size", default))
    except ValueError:
        return default
    return min(size, maximum) if size > 0 else default


def _link(request: Request, page: int) -> str:
    if page == 1:
        return str(request.url.remove_query_params("page"))
    return str(request.url.include_query_params(page=page))


def paginate(
    db: Session,
    request: Request,
    query: Select,
    *,
    default_size: int,
    max_size: int = 100,
) -> tuple[list[Any], dict[str, Any]]:
    """Return (rows of the page, response without "results")."""
    size = _page_size(request, default_size, max_size)
    count = db.scalar(select(func.count()).select_from(query.order_by(None).subquery())) or 0
    last_page = max(1, -(-count // size))
    page = _page_number(request)
    if page == -1:
        page = last_page
    if page > last_page:
        raise not_found("Invalid page.")
    rows = db.scalars(query.limit(size).offset((page - 1) * size)).all()
    return list(rows), {
        "count": count,
        "next": _link(request, page + 1) if page < last_page else None,
        "previous": _link(request, page - 1) if page > 1 else None,
    }
