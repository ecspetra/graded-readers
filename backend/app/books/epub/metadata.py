"""Title, authors, cover, etc. from the package document."""

from __future__ import annotations

import html
import re
from collections.abc import Iterable

from .archive import EpubArchive
from .markup import plain_text
from .models import EpubMetadata
from .models import RasterImage
from .package import Package
from .xml_tree import descendants
from .xml_tree import element_text

ISBN = re.compile(r"97[89]\d{10}|\d{9}[\dX]")


def read_metadata(archive: EpubArchive, package: Package) -> EpubMetadata:
    def texts(name: str) -> list[str]:
        return [
            text for element in descendants(package.root, name) if (text := element_text(element))
        ]

    return EpubMetadata(
        title=_first(texts("title")),
        authors=texts("creator"),
        language=_first(map(_primary_language, texts("language"))),
        description=_first(map(_unescaped_text, texts("description"))),
        publisher=_first(texts("publisher")),
        date=_first(texts("date")),
        isbn=_first(map(_isbn, texts("identifier"))),
        rights=_first(texts("rights")),
        subjects=texts("subject"),
        cover=_read_cover(archive, package),
    )


def _first(values: Iterable[str]) -> str:
    return next(filter(None, values), "")


def _primary_language(tag: str) -> str:
    """Without the region: "en" for "en-GB" or "en_US"."""
    return re.split("[-_]", tag)[0].lower()


def _unescaped_text(description: str) -> str:
    return plain_text(html.unescape(description))


def _isbn(identifier: str) -> str:
    """ISBN-10/13 from an identifier like "urn:isbn:978-0-14-..." or ""."""
    match = ISBN.search(re.sub(r"[\s-]", "", identifier).upper())
    return match.group() if match else ""


def _read_cover(archive: EpubArchive, package: Package) -> RasterImage | None:
    item = package.item_with_property("cover-image") or package.manifest.get(
        _epub2_cover_id(package)
    )
    if item is None:
        return None
    content = archive.read(item.path)
    extension = package.raster_extension(item.path)
    return RasterImage(content, extension) if content and extension else None


def _epub2_cover_id(package: Package) -> str | None:
    metas = descendants(package.root, "meta")
    cover_ids = [meta.get("content") for meta in metas if meta.get("name") == "cover"]
    return cover_ids[-1] if cover_ids else None
