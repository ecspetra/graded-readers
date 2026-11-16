"""Reader endpoints: parsed book text as a flat stream of blocks.

GET {source}/content/                         -> status, totals, table of contents
GET {source}/content/pages/{number}/          -> one page (exactly N words)
GET {source}/content/blocks/?from=0&limit=50  -> blocks [from, from + limit)

where {source} is /api/books/{id} (original text) or
/api/graded-versions/{id} (a graded version).
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from django.db.models import Q
from django.db.models import QuerySet
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from graded_readers.books.conversion_statuses import ConversionStatus
from graded_readers.books.models import Book
from graded_readers.books.models import BookContent
from graded_readers.books.models import GradedVersion

from .serializers import BookContentSerializer
from .serializers import BookTextBlockSerializer
from .serializers import BookTextPageSerializer

if TYPE_CHECKING:
    from rest_framework.request import Request

DEFAULT_BLOCKS_LIMIT = 50
MAX_BLOCKS_LIMIT = 200


def visible_books_filter(user, prefix: str = "") -> Q:
    """The user's own books plus public ones (no owner)."""
    return Q(**{f"{prefix}user": user}) | Q(**{f"{prefix}user__isnull": True})


def _int_param(
    request: Request,
    name: str,
    default: int,
    minimum: int,
    maximum: int | None,
) -> int:
    raw = request.query_params.get(name)
    if raw is None:
        return default
    try:
        value = int(raw)
    except ValueError:
        raise ValidationError({name: "Must be an integer."}) from None
    if value < minimum or (maximum is not None and value > maximum):
        bounds = (
            f"between {minimum} and {maximum}"
            if maximum is not None
            else f">= {minimum}"
        )
        raise ValidationError({name: f"Must be {bounds}."})
    return value


def _not_modified(request: Request, etag: str) -> bool:
    return etag in [
        tag.strip() for tag in request.headers.get("If-None-Match", "").split(",")
    ]


def _with_etag(response: Response, etag: str) -> Response:
    response["ETag"] = etag
    # Always revalidate: the text changes only when the file is re-parsed
    response["Cache-Control"] = "private, no-cache"
    return response


class BookContentActionsMixin:
    """Reader content endpoints for a viewset whose object owns a BookContent."""

    content_lookup: str  # "book" or "graded_version"

    def _get_content(self) -> BookContent:
        source = self.get_object()
        content = BookContent.objects.filter(**{self.content_lookup: source}).first()
        if content is None:
            msg = "This book has no text yet."
            raise NotFound(msg)
        return content

    @action(detail=True, methods=["get"], url_path="content")
    def text_content(self, request: Request, pk=None) -> Response:
        content = self._get_content()
        etag = f'"{content.id}-{content.updated_at.timestamp()}"'
        if _not_modified(request, etag):
            return _with_etag(Response(status=status.HTTP_304_NOT_MODIFIED), etag)
        return _with_etag(Response(BookContentSerializer(content).data), etag)

    @action(detail=True, methods=["get"], url_path=r"content/pages/(?P<number>\d+)")
    def text_page(self, request: Request, pk=None, number: str = "1") -> Response:
        content = self._get_content()
        if content.status != ConversionStatus.DONE:
            return Response(
                {"detail": "The text is not ready yet.", "status": content.status},
                status=status.HTTP_409_CONFLICT,
            )

        etag = f'"{content.source_hash}-{content.parsed_at.timestamp()}-p{number}"'
        if _not_modified(request, etag):
            return _with_etag(Response(status=status.HTTP_304_NOT_MODIFIED), etag)

        page = content.pages.filter(number=int(number)).first()
        if page is None:
            msg = "No such page."
            raise NotFound(msg)
        data = {**BookTextPageSerializer(page).data, "total_pages": content.total_pages}
        return _with_etag(Response(data), etag)

    @action(detail=True, methods=["get"], url_path="content/blocks")
    def text_blocks(self, request: Request, pk=None) -> Response:
        content = self._get_content()
        if content.status != ConversionStatus.DONE:
            return Response(
                {"detail": "The text is not ready yet.", "status": content.status},
                status=status.HTTP_409_CONFLICT,
            )

        start = _int_param(request, "from", 0, 0, None)
        limit = _int_param(request, "limit", DEFAULT_BLOCKS_LIMIT, 1, MAX_BLOCKS_LIMIT)

        etag = (
            f'"{content.source_hash}-{content.parsed_at.timestamp()}-{start}-{limit}"'
        )
        if _not_modified(request, etag):
            return _with_etag(Response(status=status.HTTP_304_NOT_MODIFIED), etag)

        blocks = content.blocks.filter(
            index__gte=start,
            index__lt=start + limit,
        ).order_by("index")
        end = start + limit
        next_from = end if end < content.total_blocks else None
        data = {
            "blocks": BookTextBlockSerializer(blocks, many=True).data,
            "next_from": next_from,
            "total_blocks": content.total_blocks,
        }
        return _with_etag(Response(data), etag)


def visible_graded_versions(user) -> QuerySet[GradedVersion]:
    return GradedVersion.objects.select_related("book").filter(
        visible_books_filter(user, prefix="book__"),
    )


def visible_books(user) -> QuerySet[Book]:
    return Book.objects.filter(visible_books_filter(user))
