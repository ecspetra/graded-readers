"""The package document (.opf): which files make up the book, and in what order."""

from __future__ import annotations

import posixpath
from dataclasses import dataclass

from lxml import etree

from .archive import EpubArchive
from .archive import resolve_href
from .models import EpubParseError
from .xml_tree import descendants

CONTAINER_PATH = "META-INF/container.xml"
DOCUMENT_TYPES = {"application/xhtml+xml", "text/html", "application/xml", "text/xml"}
NCX_TYPE = "application/x-dtbncx+xml"

# SVG is left out on purpose: it can carry scripts
RASTER_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
}
RASTER_SUFFIXES = {".jpg": "jpg", ".jpeg": "jpg", ".png": "png", ".gif": "gif", ".webp": "webp"}


@dataclass
class ManifestItem:
    path: str
    media_type: str
    properties: set[str]

    @property
    def is_document(self) -> bool:
        return self.media_type in DOCUMENT_TYPES


@dataclass
class Package:
    root: etree._Element
    manifest: dict[str, ManifestItem]

    def item_with_property(self, name: str) -> ManifestItem | None:
        return next((item for item in self.manifest.values() if name in item.properties), None)

    def raster_extension(self, path: str) -> str | None:
        """File extension of a raster image; None for any other file."""
        media_types = (item.media_type for item in self.manifest.values() if item.path == path)
        suffix = posixpath.splitext(path)[1].lower()
        return RASTER_TYPES.get(next(media_types, "")) or RASTER_SUFFIXES.get(suffix)

    def spine(self) -> list[str]:
        """Paths of the book's documents in reading order."""
        linear: list[str] = []
        non_linear: list[str] = []
        for itemref in descendants(self.root, "itemref"):
            item = self.manifest.get(itemref.get("idref"))
            if item is None or not item.is_document or item.path in linear + non_linear:
                continue
            if itemref.get("linear") == "no":
                non_linear.append(item.path)
            else:
                linear.append(item.path)
        # Non-linear documents are footnotes and appendices: they go last
        return linear + non_linear or self._documents_in_manifest_order()

    def _documents_in_manifest_order(self) -> list[str]:
        return [
            item.path
            for item in self.manifest.values()
            if item.is_document and "nav" not in item.properties
        ]

    def nav_path(self) -> str | None:
        """The EPUB 3 table of contents."""
        nav = self.item_with_property("nav")
        return nav.path if nav else None

    def ncx_path(self) -> str | None:
        """The EPUB 2 table of contents."""
        ncx_ids = [spine.get("toc") for spine in descendants(self.root, "spine")]
        referenced = self.manifest.get(ncx_ids[-1]) if ncx_ids else None
        by_type = (item for item in self.manifest.values() if item.media_type == NCX_TYPE)
        ncx = referenced or next(by_type, None)
        return ncx.path if ncx else None


def read_package(archive: EpubArchive) -> Package:
    opf_path = _find_opf_path(archive)
    root = archive.read_xml(opf_path)
    if root is None:
        msg = "The EPUB package document could not be read."
        raise EpubParseError(msg)
    manifest = {
        item.get("id"): ManifestItem(
            path=resolve_href(opf_path, item.get("href")),
            media_type=item.get("media-type", "").lower(),
            properties=set(item.get("properties", "").split()),
        )
        for item in descendants(root, "item")
        if item.get("id") and item.get("href")
    }
    return Package(root, manifest)


def _find_opf_path(archive: EpubArchive) -> str:
    container = archive.read_xml(CONTAINER_PATH)
    rootfiles = descendants(container, "rootfile") if container is not None else []
    declared = [path for rootfile in rootfiles if (path := rootfile.get("full-path"))]
    present = sorted(name for name in archive.names if name.lower().endswith(".opf"))
    candidates = declared + present
    if not candidates:
        msg = "The EPUB has no package document (.opf)."
        raise EpubParseError(msg)
    return candidates[0]
