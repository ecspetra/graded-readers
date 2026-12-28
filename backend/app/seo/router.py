"""Public pages with their metadata and content in the HTML, and files for crawlers.

nginx sends these addresses here (see frontend/docker/nginx.conf). React replaces the
content once it has loaded.
"""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from fastapi import APIRouter
from fastapi import Request
from fastapi.responses import HTMLResponse
from fastapi.responses import PlainTextResponse
from fastapi.responses import Response

from app.auth.deps import DB
from app.auth.deps import OptionalUser

from . import crawling
from . import pages
from . import urls
from .about import ABOUT_INTRO
from .about import ABOUT_SECTIONS
from .rendering import render
from .shell import fill_shell
from .shell import load_shell

router = APIRouter(tags=["pages"])

# Crawlers and link checkers also send HEAD, which FastAPI doesn't add to GET routes
READ_METHODS = ["GET", "HEAD"]


@router.get("/api/about/")
def about_text() -> dict[str, Any]:
    return {"intro": ABOUT_INTRO, "sections": [asdict(section) for section in ABOUT_SECTIONS]}


@router.api_route(urls.HOME, methods=READ_METHODS, include_in_schema=False)
def home(db: DB) -> HTMLResponse:
    return _html(pages.home_page(db))


@router.api_route(urls.ABOUT, methods=READ_METHODS, include_in_schema=False)
def about() -> HTMLResponse:
    return _html(pages.about_page())


@router.api_route(urls.LIBRARY, methods=READ_METHODS, include_in_schema=False)
def library(request: Request, db: DB) -> HTMLResponse:
    return _html(pages.library_page(db, request))


@router.api_route("/books/{book_id}", methods=READ_METHODS, include_in_schema=False)
def book(book_id: str, db: DB, user: OptionalUser) -> HTMLResponse:
    return _html(pages.book_page(db, user, book_id))


@router.api_route("/books/{language}/{level}", methods=READ_METHODS, include_in_schema=False)
def books_of_level(language: str, level: str, db: DB) -> HTMLResponse:
    return _html(pages.level_page(db, language, level))


@router.api_route("/robots.txt", methods=READ_METHODS, include_in_schema=False)
def robots() -> PlainTextResponse:
    return PlainTextResponse(crawling.robots_txt())


@router.api_route(urls.SITEMAP, methods=READ_METHODS, include_in_schema=False)
def sitemap(db: DB) -> Response:
    return Response(crawling.sitemap_xml(db), media_type="application/xml")


@router.api_route("/llms.txt", methods=READ_METHODS, include_in_schema=False)
def llms(db: DB) -> PlainTextResponse:
    return PlainTextResponse(crawling.llms_txt(db))


def _html(page: pages.Page) -> HTMLResponse:
    head = render("head.html", page=page, title=pages.full_title(page))
    content = render(page.template, **page.context) if page.template else ""
    return HTMLResponse(
        fill_shell(load_shell(), head=head, content=content),
        status_code=page.status_code,
        headers={"Cache-Control": "no-cache"},
    )
