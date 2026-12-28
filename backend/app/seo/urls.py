"""Addresses of the public pages, the same as the routes of the frontend."""

from __future__ import annotations

from app.books.enums import Language
from app.books.enums import Level
from app.config import settings
from app.models import Book

HOME = "/"
ABOUT = "/about"
LIBRARY = "/books"
SITEMAP = "/sitemap.xml"


def absolute(path: str) -> str:
    return f"{settings.frontend_url.rstrip('/')}{path}"


def library_page(number: int) -> str:
    return LIBRARY if number == 1 else f"{LIBRARY}?page={number}"


def book(book: Book) -> str:
    return f"{LIBRARY}/{book.id}"


def level(language: Language, level: Level) -> str:
    return f"{LIBRARY}/{language.label.lower()}/{level.lower()}"
