"""The table of contents: titles pointing at block indexes."""

from __future__ import annotations

from collections.abc import Iterator
from typing import NamedTuple

from bs4 import Tag
from lxml import etree

from app.books.enums import BlockType

from .archive import EpubArchive
from .blocks import BlockBuilder
from .markup import collapse_whitespace
from .markup import parse_html
from .markup import plain_text
from .models import ParsedBlock
from .models import TocEntry
from .package import Package
from .xml_tree import children
from .xml_tree import descendants
from .xml_tree import element_text


class TocLink(NamedTuple):
    title: str
    level: int
    href: str


def build_toc(archive: EpubArchive, package: Package, builder: BlockBuilder) -> list[TocEntry]:
    """From the EPUB 3 nav, else the EPUB 2 NCX, else the book's headings."""
    nav_path = package.nav_path()
    ncx_path = package.ncx_path()
    return _without_duplicates(
        _linked_entries(builder, nav_path, _nav_links(archive, nav_path))
        or _linked_entries(builder, ncx_path, _ncx_links(archive, ncx_path))
        or _heading_entries(builder.blocks)
    )


def _linked_entries(
    builder: BlockBuilder,
    toc_path: str | None,
    links: list[TocLink],
) -> list[TocEntry]:
    entries: list[TocEntry] = []
    for link in links:
        index = builder.find_link_target(toc_path, link.href)
        if link.title and index is not None:
            entries.append(TocEntry(link.title, link.level, index))
    return entries


def _nav_links(archive: EpubArchive, nav_path: str | None) -> list[TocLink]:
    content = archive.read(nav_path) if nav_path else None
    navs = parse_html(content).find_all("nav") if content else []
    if not navs:
        return []
    toc_nav = next(filter(_is_toc, navs), navs[0])
    return [
        TocLink(collapse_whitespace(link.get_text(" ")), _list_depth(link, toc_nav), link["href"])
        for link in toc_nav.find_all("a", href=True)
    ]


def _is_toc(nav: Tag) -> bool:
    return "toc" in nav.get("epub:type", "").split()


def _list_depth(link: Tag, nav: Tag) -> int:
    depth = len(link.find_parents("li")) - len(nav.find_parents("li"))
    return max(depth, 1)


def _ncx_links(archive: EpubArchive, ncx_path: str | None) -> list[TocLink]:
    root = archive.read_xml(ncx_path) if ncx_path else None
    nav_maps = descendants(root, "navMap") if root is not None else []
    return list(_nav_point_links(nav_maps[0], level=1)) if nav_maps else []


def _nav_point_links(parent: etree._Element, level: int) -> Iterator[TocLink]:
    for nav_point in children(parent, "navPoint"):
        titles = [element_text(label) for label in children(nav_point, "navLabel")]
        hrefs = [content.get("src") for content in children(nav_point, "content")]
        if titles and hrefs and hrefs[-1]:
            yield TocLink(titles[-1], level, hrefs[-1])
        yield from _nav_point_links(nav_point, level + 1)


def _heading_entries(blocks: list[ParsedBlock]) -> list[TocEntry]:
    return [
        TocEntry(plain_text(block.html), _heading_level(block), index)
        for index, block in enumerate(blocks)
        if block.type == BlockType.HEADING
    ]


def _heading_level(heading: ParsedBlock) -> int:
    return int(heading.html[len("<h")])


def _without_duplicates(entries: list[TocEntry]) -> list[TocEntry]:
    unique: dict[tuple[str, int], TocEntry] = {}
    for entry in entries:
        unique.setdefault((entry.title, entry.block_index), entry)
    return list(unique.values())
