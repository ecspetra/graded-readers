"""Turning the book's documents into one flat list of blocks."""

from __future__ import annotations

import html
import re
from urllib.parse import unquote
from urllib.parse import urldefrag

from bs4 import NavigableString
from bs4 import PageElement
from bs4 import Tag

from app.books.enums import BlockType

from .archive import EpubArchive
from .archive import resolve_href
from .markup import clean_paragraphs
from .markup import parse_html
from .markup import plain_text
from .markup import split_long_paragraph
from .models import ParsedBlock
from .models import RasterImage
from .package import Package

HEADING_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
IMAGE_TAGS = {"img", "image", "svg"}
TEXT_TAGS = {"address", "blockquote", "center", "hr", "p", "pre", "summary"}
LIST_TAGS = {"dd", "dl", "dt", "li", "ol", "ul"}
TABLE_TAGS = {"caption", "table", "tbody", "td", "tfoot", "th", "thead", "tr"}
SECTION_TAGS = {"article", "aside", "body", "details", "div", "main", "section"}
FIGURE_TAGS = {"figcaption", "figure"}
HEADER_TAGS = {"footer", "header", "hgroup"}
BLOCK_TAGS = set().union(
    HEADING_TAGS,
    IMAGE_TAGS,
    TEXT_TAGS,
    LIST_TAGS,
    TABLE_TAGS,
    SECTION_TAGS,
    FIGURE_TAGS,
    HEADER_TAGS,
)
SKIPPED_TAGS = {"head", "math", "nav", "noscript", "script", "style", "template", "title"}

# "Page 12", "p. 12", "Страница 12": the reader has its own page numbers
PRINT_PAGE_HEADING = re.compile(
    r"^(?:page|pg\.?|p\.|pages?|página|pagina|seite|страница|стр\.?)\s*[\divxlcdm]+\.?$",
    re.IGNORECASE,
)


class BlockBuilder:
    def __init__(self, archive: EpubArchive, package: Package) -> None:
        self.archive = archive
        self.package = package
        self.blocks: list[ParsedBlock] = []
        self.images: dict[str, RasterImage] = {}
        # Block index by (document, element id); the id is "" for the document's start
        self.link_targets: dict[tuple[str, str], int] = {}
        self.document = ""
        self.last_document_with_text = ""
        self.top_headings: set[str] = set()
        # Counts headings that were left out, unlike self.blocks[-1]
        self.previous_type: BlockType | None = None

    def add_document(self, path: str) -> None:
        self.document = path
        self._remember_target("")
        content = self.archive.read(path)
        if content is None:
            return
        soup = parse_html(content)
        for page_break in soup.find_all(_is_page_break):
            page_break.decompose()
        self._add_element(soup.body or soup.find("html") or soup)

    def has_text(self) -> bool:
        return any(block.type in {BlockType.PARAGRAPH, BlockType.HEADING} for block in self.blocks)

    def drop_trailing_dividers(self) -> None:
        while self.blocks and self.blocks[-1].type == BlockType.DIVIDER:
            self.blocks.pop()

    def find_link_target(self, base_path: str, href: str) -> int | None:
        """Index of the block that a link in the file at base_path leads to."""
        file, fragment = urldefrag(href)
        path = resolve_href(base_path, file) if file else base_path
        document_start = self.link_targets.get((path, ""))
        index = self.link_targets.get((path, unquote(fragment)), document_start)
        return index if index is not None and index < len(self.blocks) else None

    def _add_element(self, element: Tag) -> None:
        self._remember_ids(element)
        match element.name:
            case "hr":
                self._add_divider()
            case "img" | "image":
                self._add_image(element)
            case "svg":
                for image in element.find_all("image"):
                    self._add_image(image)
            case _ if _has_nested_blocks(element):
                self._add_mixed_content(element)
            case tag_name:
                self._remember_ids(*element.find_all(id=True))
                self._add_text(element.decode_contents(), tag_name)

    def _add_mixed_content(self, element: Tag) -> None:
        """Add nested blocks; the inline nodes between them become paragraphs."""
        inline_markup = ""
        for child in element.children:
            if _is_skipped(child):
                continue
            if _is_block(child) or _has_nested_blocks(child):
                self._add_text(inline_markup)
                inline_markup = ""
                self._add_element(child)
            else:
                inline_markup += self._read_inline(child)
        self._add_text(inline_markup)

    def _read_inline(self, node: PageElement) -> str:
        if isinstance(node, Tag):
            self._remember_ids(node, *node.find_all(id=True))
            return str(node)
        is_comment = type(node) is not NavigableString
        return "" if is_comment else html.escape(node, quote=False)

    def _add_text(self, markup: str, tag_name: str = "p") -> None:
        for paragraph in clean_paragraphs(markup):
            if tag_name in HEADING_TAGS:
                self._add_heading(paragraph, tag_name)
            elif tag_name == "blockquote":
                self._add_paragraph(paragraph, "blockquote")
            else:
                self._add_paragraph(paragraph, "p")

    def _add_heading(self, markup: str, tag_name: str) -> None:
        self.previous_type = BlockType.HEADING
        title = plain_text(markup)
        if PRINT_PAGE_HEADING.match(title) or self._is_running_header(title):
            return
        self._add_block(BlockType.HEADING, f"<{tag_name}>{markup}</{tag_name}>", len(title))

    def _is_running_header(self, title: str) -> bool:
        """A heading above a document's text that was already seen in that position.

        Typically the book title, repeated in every chapter file.
        """
        is_above_text = self.last_document_with_text != self.document
        if not is_above_text:
            return False
        is_repeated = title.casefold() in self.top_headings
        self.top_headings.add(title.casefold())
        return is_repeated

    def _add_paragraph(self, markup: str, tag_name: str) -> None:
        self.last_document_with_text = self.document
        for part in split_long_paragraph(markup):
            part_html = f"<{tag_name}>{part}</{tag_name}>"
            self._add_block(BlockType.PARAGRAPH, part_html, len(plain_text(part)))

    def _add_divider(self) -> None:
        if self.previous_type not in {None, BlockType.DIVIDER}:
            self._add_block(BlockType.DIVIDER, "<hr>")

    def _add_image(self, element: Tag) -> None:
        src = element.get("src") or element.get("xlink:href") or element.get("href")
        if not src or src.startswith("data:"):
            return
        path = resolve_href(self.document, src)
        if path in self.images or self._load_image(path):
            alt = element.get("alt", "").strip()
            self._add_block(BlockType.IMAGE, image_path=path, alt=alt)

    def _load_image(self, path: str) -> bool:
        extension = self.package.raster_extension(path)
        content = self.archive.read(path) if extension else None
        if content is None:
            return False
        self.images[path] = RasterImage(content, extension)
        return True

    def _add_block(
        self,
        block_type: BlockType,
        block_html: str = "",
        text_length: int = 0,
        *,
        image_path: str = "",
        alt: str = "",
    ) -> None:
        self.blocks.append(ParsedBlock(block_type, block_html, text_length, image_path, alt))
        self.previous_type = block_type

    def _remember_ids(self, *elements: Tag) -> None:
        for element in elements:
            if element_id := element.get("id"):
                self._remember_target(element_id)

    def _remember_target(self, element_id: str) -> None:
        self.link_targets.setdefault((self.document, element_id), len(self.blocks))


def _is_block(node: PageElement) -> bool:
    return isinstance(node, Tag) and node.name in BLOCK_TAGS


def _has_nested_blocks(node: PageElement) -> bool:
    return isinstance(node, Tag) and any(map(_is_block, node.descendants))


def _is_skipped(node: PageElement) -> bool:
    return isinstance(node, Tag) and node.name in SKIPPED_TAGS


def _is_page_break(tag: Tag) -> bool:
    """Marks where a printed page ended; may contain its number."""
    return "pagebreak" in tag.get("epub:type", "").split() or tag.get("role") == "doc-pagebreak"
