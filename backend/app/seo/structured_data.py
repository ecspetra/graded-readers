"""schema.org descriptions (JSON-LD) of the public pages."""

from __future__ import annotations

from typing import Any

from app import storage
from app.config import settings
from app.models import Book
from app.models import GradedVersion

from . import urls

SCHEMA = "https://schema.org"


def website() -> dict[str, Any]:
    return {
        "@context": SCHEMA,
        "@type": "WebSite",
        "name": settings.project_name,
        "url": urls.absolute(urls.HOME),
    }


def breadcrumbs(*pages: tuple[str, str]) -> dict[str, Any]:
    """The path from the home page down to a page, given as (name, path) pairs."""
    return {
        "@context": SCHEMA,
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": position,
                "name": name,
                "item": urls.absolute(path),
            }
            for position, (name, path) in enumerate(((settings.project_name, urls.HOME), *pages), 1)
        ],
    }


def book(book: Book, versions: list[GradedVersion]) -> dict[str, Any]:
    description = {
        "@context": SCHEMA,
        **_edition(book, book.language, book.level),
        "url": urls.absolute(urls.book(book)),
        "description": book.description,
        "image": urls.absolute(storage.url(book.cover)) if book.cover else None,
        "isbn": book.isbn,
        "genre": list(book.tags),
        "workExample": [_edition(book, version.language, version.level) for version in versions],
    }
    return {name: value for name, value in description.items() if value}


def _edition(book: Book, language: str, level: str) -> dict[str, Any]:
    edition = {
        "@type": "Book",
        "name": book.title,
        "author": [{"@type": "Person", "name": author} for author in book.authors],
        "bookFormat": f"{SCHEMA}/EBook",
        "inLanguage": language,
        "educationalLevel": f"CEFR {level}" if level else None,
    }
    return {name: value for name, value in edition.items() if value}
