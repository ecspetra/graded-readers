"""Files that tell crawlers what is on the site: robots.txt, sitemap.xml, llms.txt."""

from __future__ import annotations

import datetime
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.books.catalog import IN_CATALOG
from app.books.catalog import catalog_levels
from app.books.queries import visible_versions_by_book
from app.models import Book

from . import urls
from .rendering import render


@dataclass(frozen=True)
class SitemapEntry:
    url: str
    last_modified: datetime.datetime | None = None


def robots_txt() -> str:
    # /api/ stays allowed: Google calls it when it renders a page. What should not
    # be in search results has a noindex header instead (see docker/nginx.conf)
    return f"User-agent: *\nAllow: /\n\nSitemap: {urls.absolute(urls.SITEMAP)}\n"


def sitemap_xml(db: Session) -> str:
    paths = [urls.HOME, urls.ABOUT, urls.LIBRARY]
    paths += [urls.level(language, level) for language, level in catalog_levels(db)]
    entries = [SitemapEntry(urls.absolute(path)) for path in paths]
    return render("sitemap.xml", entries=entries + _book_entries(db))


def _book_entries(db: Session) -> list[SitemapEntry]:
    books = list(db.scalars(select(Book).where(IN_CATALOG).order_by(Book.created_at, Book.id)))
    versions = visible_versions_by_book(db, None, books)
    return [
        SitemapEntry(
            urls.absolute(urls.book(book)),
            max(changed.updated_at for changed in [book, *versions[book.id]]),
        )
        for book in books
    ]


def llms_txt(db: Session) -> str:
    return render("llms.txt", levels=catalog_levels(db))
