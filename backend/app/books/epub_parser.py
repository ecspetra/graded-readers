"""Turn any EPUB into a flat, ordered stream of reader-ready blocks.

The only structure EPUB guarantees is the spine: an ordered list of XHTML
documents. How text is split across them is arbitrary (one file per chapter,
the whole book in one file, a chapter split over several files, ...), so this
parser does not rely on chapters at all:

* every spine document is walked and normalised into blocks (paragraph,
  heading, image, divider) with a book-wide sequential index;
* the table of contents, when present, is only an optional list of
  (title, block index) pointers on top of that stream.

Deliberately free of Django so it can be tested and reused on its own.
"""

from __future__ import annotations

import html
import posixpath
import re
import zipfile
from dataclasses import dataclass
from dataclasses import field
from typing import IO
from urllib.parse import unquote
from urllib.parse import urldefrag

import nh3
from bs4 import BeautifulSoup
from bs4 import NavigableString
from bs4 import Tag
from lxml import etree

# Paragraphs longer than this are split on sentence boundaries, so a single
# block never takes several screens on the reader page.
MAX_BLOCK_LENGTH = 1800

PARAGRAPH = "paragraph"
HEADING = "heading"
IMAGE = "image"
DIVIDER = "divider"

HEADING_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
BLOCK_TAGS = HEADING_TAGS | {
    "address",
    "article",
    "aside",
    "blockquote",
    "body",
    "caption",
    "center",
    "dd",
    "details",
    "div",
    "dl",
    "dt",
    "figcaption",
    "figure",
    "footer",
    "header",
    "hgroup",
    "hr",
    "li",
    "main",
    "ol",
    "p",
    "pre",
    "section",
    "summary",
    "table",
    "tbody",
    "td",
    "tfoot",
    "th",
    "thead",
    "tr",
    "ul",
}
SKIPPED_TAGS = {
    "head",
    "script",
    "style",
    "template",
    "noscript",
    "nav",
    "title",
    "math",
}

# Inline markup kept inside a block; everything else is unwrapped (text kept).
ALLOWED_INLINE_TAGS = {
    "a",
    "abbr",
    "b",
    "br",
    "cite",
    "code",
    "em",
    "i",
    "q",
    "s",
    "small",
    "strong",
    "sub",
    "sup",
    "u",
}
ALLOWED_ATTRIBUTES = {"a": {"href"}, "abbr": {"title"}}
EXTERNAL_LINK = re.compile(r"^(https?:|mailto:)", re.IGNORECASE)

RASTER_IMAGE_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
}
DOCUMENT_TYPES = {"application/xhtml+xml", "text/html", "application/xml", "text/xml"}

# Print page numbers set as headings ("Page 12", "p. 12", "Страница 12"): the
# reader has its own pages, so these are noise
PRINT_PAGE_HEADING = re.compile(
    r"^(?:page|pg\.?|p\.|pages?|página|pagina|seite|страница|стр\.?)\s*[\divxlcdm]+\.?$",
    re.IGNORECASE,
)
# Standard Ebooks adds the same pages about itself to every book. They are CC0, so
# they may be dropped; copyright pages of other publishers are always kept.
STANDARD_EBOOKS_ID = "standardebooks.org/ebooks/"
STANDARD_EBOOKS_PAGES = {
    "titlepage.xhtml",
    "imprint.xhtml",
    "colophon.xhtml",
    "uncopyright.xhtml",
}
DOUBLE_BREAK = re.compile(r"(?:<br\s*/?>\s*){2,}", re.IGNORECASE)
WHITESPACE = re.compile(r"\s+")
SENTENCE = re.compile(r"[^.!?…]+(?:[.!?…]+[\"'”’»)\]]*|$)\s*")  # noqa: RUF001


class EpubParseError(Exception):
    """The file is not a readable EPUB (or contains no text at all)."""


@dataclass
class ParsedBlock:
    type: str
    html: str = ""
    text_length: int = 0
    # IMAGE only: path of the image inside the EPUB archive + alt text
    image_path: str = ""
    alt: str = ""


@dataclass
class TocEntry:
    title: str
    level: int
    block_index: int


@dataclass
class ParsedBook:
    blocks: list[ParsedBlock] = field(default_factory=list)
    toc: list[TocEntry] = field(default_factory=list)
    # Raster images referenced by IMAGE blocks: archive path -> (bytes, extension)
    images: dict[str, tuple[bytes, str]] = field(default_factory=dict)

    @property
    def total_length(self) -> int:
        return sum(block.text_length for block in self.blocks)


@dataclass
class _ManifestItem:
    path: str
    media_type: str
    properties: set[str]


@dataclass
class EpubMetadata:
    """Bibliographic data from the package document; every field may be empty."""

    title: str = ""
    authors: list[str] = field(default_factory=list)
    # Primary language subtag, lower-case ("en" for "en-GB")
    language: str = ""
    description: str = ""
    publisher: str = ""
    # As written in the EPUB: "1925", "1925-04-10", "1925-04-10T00:00:00Z", ...
    date: str = ""
    isbn: str = ""
    rights: str = ""
    # Raster cover image: (bytes, extension) or None
    cover: tuple[bytes, str] | None = None


def _open_archive(file: IO[bytes] | str) -> zipfile.ZipFile:
    try:
        return zipfile.ZipFile(file)
    except (zipfile.BadZipFile, OSError) as error:
        msg = "The file is not a valid EPUB (ZIP) archive."
        raise EpubParseError(msg) from error


def parse_epub(file: IO[bytes] | str) -> ParsedBook:
    with _open_archive(file) as archive:
        return _EpubReader(archive).parse()


def read_epub_metadata(file: IO[bytes] | str) -> EpubMetadata:
    """Read only the package metadata (fast: the text is not parsed)."""
    with _open_archive(file) as archive:
        return _EpubReader(archive).read_metadata()


def spine_documents(archive: zipfile.ZipFile) -> list[str]:
    """Archive paths of the book's (X)HTML documents in reading order."""
    spine, _, _ = _EpubReader(archive)._read_package()
    names = {name.lower(): name for name in archive.namelist()}
    paths = []
    for path in spine:
        # Same lenient lookup as _EpubReader._read: percent-encoding and case
        name = names.get(path.lower()) or names.get(unquote(path).lower())
        if name is not None:
            paths.append(name)
    return paths


# ── Text helpers ─────────────────────────────────────────────────────────────


# Python's html.parser, not lxml: lxml's HTML mode doesn't understand XHTML
# self-closing tags (<a id="x"/> would swallow the text after it) and its XML
# mode drops HTML entities such as &mdash; that EPUBs use without a DTD.
HTML_PARSER = "html.parser"


def _plain_text(markup: str) -> str:
    text = BeautifulSoup(markup, HTML_PARSER).get_text()
    return WHITESPACE.sub(" ", text).strip()


def _sanitize_inline(markup: str) -> str:
    soup = BeautifulSoup(markup, HTML_PARSER)
    # Links inside the book point at other XHTML files that don't exist on the
    # reader page: keep their text, drop the link. External links stay.
    for link in soup.find_all("a"):
        href = link.get("href", "")
        if not isinstance(href, str) or not EXTERNAL_LINK.match(href):
            link.unwrap()
    cleaned = nh3.clean(
        soup.decode_contents(),
        tags=ALLOWED_INLINE_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        url_schemes={"http", "https", "mailto"},
        link_rel="noopener noreferrer",
    )
    cleaned = WHITESPACE.sub(" ", cleaned).strip()
    # Leading/trailing <br> are layout leftovers
    return re.sub(r"^(?:<br\s*/?>\s*)+|(?:\s*<br\s*/?>)+$", "", cleaned)


def _split_long_text(text: str) -> list[str]:
    """Group sentences into chunks of at most MAX_BLOCK_LENGTH characters."""
    sentences = [s.strip() for s in SENTENCE.findall(text) if s.strip()] or [text]
    chunks: list[str] = []
    current = ""
    for raw_sentence in sentences:
        sentence = raw_sentence
        # A single sentence longer than the limit is split on word boundaries
        while len(sentence) > MAX_BLOCK_LENGTH:
            cut = sentence.rfind(" ", 0, MAX_BLOCK_LENGTH)
            cut = cut if cut > 0 else MAX_BLOCK_LENGTH
            if current:
                chunks.append(current)
                current = ""
            chunks.append(sentence[:cut].strip())
            sentence = sentence[cut:].strip()
        candidate = f"{current} {sentence}".strip()
        if len(candidate) > MAX_BLOCK_LENGTH and current:
            chunks.append(current)
            current = sentence
        else:
            current = candidate
    if current:
        chunks.append(current)
    return chunks


def _is_page_break(tag: Tag) -> bool:
    epub_type = str(tag.get("epub:type", "")).split()
    return "pagebreak" in epub_type or tag.get("role") == "doc-pagebreak"


ISBN = re.compile(r"(97[89]\d{10}|\d{9}[\dX])")


def _isbn(identifier: str) -> str:
    """ISBN-10/13 from an identifier like "urn:isbn:978-0-14-..." or ""."""
    match = ISBN.search(re.sub(r"[\s-]", "", identifier).upper())
    return match.group(1) if match else ""


def _local_name(element: etree._Element) -> str:
    tag = element.tag
    return etree.QName(tag).localname if isinstance(tag, str) else ""


def _is_standard_ebooks(package: etree._Element) -> bool:
    return any(
        _local_name(element) == "identifier" and STANDARD_EBOOKS_ID in "".join(element.itertext())
        for element in package.iter()
    )


# ── Reader ───────────────────────────────────────────────────────────────────


class _EpubReader:
    def __init__(self, archive: zipfile.ZipFile) -> None:
        self.archive = archive
        self.names = set(archive.namelist())
        self.blocks: list[ParsedBlock] = []
        self.images: dict[str, tuple[bytes, str]] = {}
        # Where each spine document starts and where each element id lands,
        # so TOC links (file or file#anchor) can be mapped to block indexes.
        self.document_starts: dict[str, int] = {}
        self.anchors: dict[tuple[str, str], int] = {}
        self.manifest: dict[str, _ManifestItem] = {}
        self.current_document = ""
        # Spine document of each block (parallel to self.blocks)
        self.block_documents: list[str] = []

    # Archive access

    def _read(self, path: str) -> bytes | None:
        if path not in self.names:
            # Some EPUBs reference files with different percent-encoding/case
            decoded = unquote(path)
            matches = [n for n in self.names if n == decoded or n.lower() == decoded.lower()]
            if not matches:
                return None
            path = matches[0]
        return self.archive.read(path)

    @staticmethod
    def _resolve(base_path: str, href: str) -> str:
        href = unquote(href.split("#", 1)[0])
        return posixpath.normpath(posixpath.join(posixpath.dirname(base_path), href))

    def _xml(self, path: str) -> etree._Element | None:
        data = self._read(path)
        if data is None:
            return None
        parser = etree.XMLParser(recover=True, resolve_entities=False, no_network=True)
        try:
            return etree.fromstring(data, parser)
        except etree.XMLSyntaxError:
            return None

    # Package document

    def _find_opf_path(self) -> str:
        container = self._xml("META-INF/container.xml")
        if container is not None:
            for element in container.iter():
                if _local_name(element) == "rootfile" and element.get("full-path"):
                    return element.get("full-path")
        candidates = sorted(name for name in self.names if name.lower().endswith(".opf"))
        if not candidates:
            msg = "The EPUB has no package document (.opf)."
            raise EpubParseError(msg)
        return candidates[0]

    def _read_package(self) -> tuple[list[str], str | None, str | None]:
        """Return (spine document paths in reading order, nav path, ncx path)."""
        opf_path = self._find_opf_path()
        package = self._xml(opf_path)
        if package is None:
            msg = "The EPUB package document could not be read."
            raise EpubParseError(msg)

        for element in package.iter():
            if _local_name(element) == "item" and element.get("href") and element.get("id"):
                self.manifest[element.get("id")] = _ManifestItem(
                    path=self._resolve(opf_path, element.get("href")),
                    media_type=(element.get("media-type") or "").lower(),
                    properties=set((element.get("properties") or "").split()),
                )

        linear: list[str] = []
        non_linear: list[str] = []
        ncx_id = None
        for element in package.iter():
            name = _local_name(element)
            if name == "spine":
                ncx_id = element.get("toc")
            elif name == "itemref":
                item = self.manifest.get(element.get("idref", ""))
                if item is None or item.media_type not in DOCUMENT_TYPES:
                    continue
                target = non_linear if element.get("linear") == "no" else linear
                if item.path not in linear and item.path not in non_linear:
                    target.append(item.path)

        # Non-linear documents (footnotes, appendices) go after the main text
        spine = linear + non_linear
        if not spine:
            # Broken spine: fall back to every XHTML document in manifest order
            spine = [
                item.path
                for item in self.manifest.values()
                if item.media_type in DOCUMENT_TYPES and "nav" not in item.properties
            ]
        if _is_standard_ebooks(package):
            spine = [p for p in spine if posixpath.basename(p) not in STANDARD_EBOOKS_PAGES]

        nav_path = next(
            (item.path for item in self.manifest.values() if "nav" in item.properties),
            None,
        )
        ncx_item = self.manifest.get(ncx_id or "") or next(
            (i for i in self.manifest.values() if i.media_type == "application/x-dtbncx+xml"),
            None,
        )
        return spine, nav_path, ncx_item.path if ncx_item else None

    # Metadata

    def read_metadata(self) -> EpubMetadata:
        opf_path = self._find_opf_path()
        package = self._xml(opf_path)
        if package is None:
            msg = "The EPUB package document could not be read."
            raise EpubParseError(msg)
        self._read_package()

        metadata = EpubMetadata()
        cover_id = None
        for element in package.iter():
            name = _local_name(element)
            text = WHITESPACE.sub(" ", "".join(element.itertext())).strip()
            if name == "title" and not metadata.title:
                metadata.title = text
            elif name == "creator" and text:
                metadata.authors.append(text)
            elif name == "language" and not metadata.language:
                metadata.language = text.split("-")[0].split("_")[0].lower()
            elif name == "description" and not metadata.description:
                metadata.description = _plain_text(html.unescape(text))
            elif name == "publisher" and not metadata.publisher:
                metadata.publisher = text
            elif name == "date" and not metadata.date:
                metadata.date = text
            elif name == "rights" and not metadata.rights:
                metadata.rights = text
            elif name == "identifier" and not metadata.isbn:
                metadata.isbn = _isbn(text)
            elif name == "meta" and element.get("name") == "cover":
                cover_id = element.get("content")

        metadata.cover = self._read_cover(cover_id)
        return metadata

    def _read_cover(self, cover_id: str | None) -> tuple[bytes, str] | None:
        # EPUB 3: properties="cover-image"; EPUB 2: <meta name="cover" content="id">
        item = next(
            (i for i in self.manifest.values() if "cover-image" in i.properties),
            None,
        ) or self.manifest.get(cover_id or "")
        if item is None:
            return None
        extension = self._image_extension(item.path)
        data = self._read(item.path)
        if extension is None or not data:
            return None
        return data, extension

    # Blocks

    def _remember_anchor(self, element: Tag) -> None:
        element_id = element.get("id")
        if isinstance(element_id, str):
            self.anchors.setdefault(
                (self.current_document, element_id),
                len(self.blocks),
            )

    def _add_text_block(self, inner_html: str, tag_name: str) -> None:
        # Text separated by blank lines (<br><br>) is several paragraphs
        for part in DOUBLE_BREAK.split(inner_html):
            cleaned = _sanitize_inline(part)
            text = _plain_text(cleaned)
            if not text:
                continue

            if tag_name in HEADING_TAGS:
                self.blocks.append(
                    ParsedBlock(
                        HEADING,
                        f"<{tag_name}>{cleaned}</{tag_name}>",
                        len(text),
                    ),
                )
                continue

            wrapper = "blockquote" if tag_name == "blockquote" else "p"
            if len(text) <= MAX_BLOCK_LENGTH:
                self.blocks.append(
                    ParsedBlock(
                        PARAGRAPH,
                        f"<{wrapper}>{cleaned}</{wrapper}>",
                        len(text),
                    ),
                )
                continue

            # Oversized paragraph: split on sentences. Inline formatting of
            # such paragraphs is dropped, since it can't be split safely.
            for chunk in _split_long_text(text):
                self.blocks.append(
                    ParsedBlock(
                        PARAGRAPH,
                        f"<{wrapper}>{html.escape(chunk, quote=False)}</{wrapper}>",
                        len(chunk),
                    ),
                )

    def _add_image(self, element: Tag) -> None:
        src = element.get("src") or element.get("xlink:href") or element.get("href")
        if not isinstance(src, str) or src.startswith("data:"):
            return
        path = self._resolve(self.current_document, src)
        extension = self._image_extension(path)
        if extension is None:
            return
        if path not in self.images:
            data = self._read(path)
            if data is None:
                return
            self.images[path] = (data, extension)
        alt = element.get("alt")
        self.blocks.append(
            ParsedBlock(
                IMAGE,
                image_path=path,
                alt=alt.strip() if isinstance(alt, str) else "",
            ),
        )

    def _image_extension(self, path: str) -> str | None:
        """Only raster images: SVG can carry scripts."""
        media_type = next(
            (item.media_type for item in self.manifest.values() if item.path == path),
            "",
        )
        if media_type in RASTER_IMAGE_TYPES:
            return RASTER_IMAGE_TYPES[media_type]
        extension = posixpath.splitext(path)[1].lower().lstrip(".")
        if extension == "jpeg":
            return "jpg"
        return extension if extension in {"jpg", "png", "gif", "webp"} else None

    @staticmethod
    def _is_block(node: object) -> bool:
        return isinstance(node, Tag) and (
            node.name in BLOCK_TAGS or node.name in {"img", "image", "svg"}
        )

    def _has_block_descendant(self, element: Tag) -> bool:
        return any(self._is_block(d) for d in element.descendants)

    def _walk(self, element: Tag) -> None:
        name = element.name
        if name in SKIPPED_TAGS:
            return
        self._remember_anchor(element)

        if name == "hr":
            # Scene break; never two in a row or at the very start
            if self.blocks and self.blocks[-1].type != DIVIDER:
                self.blocks.append(ParsedBlock(DIVIDER, "<hr>"))
            return
        if name in {"img", "image"}:
            self._add_image(element)
            return
        if name == "svg":
            # Typically a cover page wrapping a single <image>
            for image in element.find_all("image"):
                self._add_image(image)
            return

        if not self._has_block_descendant(element):
            for descendant in element.find_all(id=True):
                self._remember_anchor(descendant)
            self._add_text_block(element.decode_contents(), name)
            return

        # Mixed content: runs of inline nodes between block children become
        # their own paragraphs, block children are walked recursively.
        inline_run: list[str] = []

        def flush() -> None:
            if inline_run:
                self._add_text_block("".join(inline_run), "p")
                inline_run.clear()

        for child in element.children:
            if self._is_block(child):
                flush()
                self._walk(child)
            elif isinstance(child, Tag):
                if child.name in SKIPPED_TAGS:
                    continue
                if self._has_block_descendant(child):
                    # Inline wrapper (e.g. <span>) around blocks: walk through it
                    flush()
                    self._walk(child)
                else:
                    for descendant in [child, *child.find_all(id=True)]:
                        self._remember_anchor(descendant)
                    inline_run.append(str(child))
            elif isinstance(child, NavigableString) and type(child) is NavigableString:
                inline_run.append(html.escape(str(child), quote=False))
        flush()

    def _parse_document(self, path: str) -> None:
        data = self._read(path)
        self.current_document = path
        self.document_starts.setdefault(path, len(self.blocks))
        if data is None:
            return
        soup = BeautifulSoup(data, HTML_PARSER)
        # Print page-break markers sometimes carry the page number as text
        # right inside a paragraph
        for marker in soup.find_all(_is_page_break):
            marker.decompose()
        root = soup.body or soup.find("html") or soup
        if isinstance(root, Tag):
            self._walk(root)
        self.block_documents.extend(
            [path] * (len(self.blocks) - len(self.block_documents)),
        )

    def _drop_running_headings(self) -> None:
        """Remove print leftovers: page-number headings and running headers.

        A running header is a heading repeated at the top of several spine
        documents (e.g. the book title before every chapter file); only its
        first occurrence is kept.
        """
        keep = [True] * len(self.blocks)
        seen_leading: set[str] = set()
        previous_document = None
        in_leading_run = False
        for index, block in enumerate(self.blocks):
            document = self.block_documents[index]
            if document != previous_document:
                previous_document = document
                in_leading_run = True
            if block.type != HEADING:
                if block.type == PARAGRAPH:
                    in_leading_run = False
                continue

            text = _plain_text(block.html)
            if PRINT_PAGE_HEADING.match(text):
                keep[index] = False
            elif in_leading_run:
                key = text.casefold()
                if key in seen_leading:
                    keep[index] = False
                seen_leading.add(key)

        if all(keep):
            return

        # Map old block indexes to new ones; a removed block's anchors and
        # document starts point at the next kept block
        new_index = [0] * (len(self.blocks) + 1)
        count = 0
        for index, kept in enumerate(keep):
            new_index[index] = count
            count += kept
        new_index[len(self.blocks)] = count

        self.blocks = [block for block, kept in zip(self.blocks, keep, strict=True) if kept]
        self.block_documents = [
            doc for doc, kept in zip(self.block_documents, keep, strict=True) if kept
        ]
        self.document_starts = {
            path: new_index[index] for path, index in self.document_starts.items()
        }
        self.anchors = {key: new_index[index] for key, index in self.anchors.items()}

    # Table of contents

    def _toc_target(self, base_path: str, href: str) -> int | None:
        target, fragment = urldefrag(href)
        path = self._resolve(base_path, target) if target else base_path
        index = self.anchors.get((path, unquote(fragment))) if fragment else None
        if index is None:
            index = self.document_starts.get(path)
        if index is None or index >= len(self.blocks):
            return None
        return index

    def _toc_from_nav(self, nav_path: str) -> list[TocEntry]:
        data = self._read(nav_path)
        if data is None:
            return []
        soup = BeautifulSoup(data, HTML_PARSER)
        navs = soup.find_all("nav")
        nav = next(
            (n for n in navs if "toc" in str(n.get("epub:type", "")).split()),
            navs[0] if navs else None,
        )
        if nav is None:
            return []
        entries: list[TocEntry] = []
        for link in nav.find_all("a", href=True):
            level = 0
            for parent in link.parents:
                if parent is nav:
                    break
                if parent.name == "li":
                    level += 1
            title = WHITESPACE.sub(" ", link.get_text(" ")).strip()
            index = self._toc_target(nav_path, link["href"])
            if title and index is not None:
                entries.append(TocEntry(title, max(level, 1), index))
        return entries

    def _toc_from_ncx(self, ncx_path: str) -> list[TocEntry]:
        root = self._xml(ncx_path)
        if root is None:
            return []
        entries: list[TocEntry] = []

        def visit(nav_point: etree._Element, level: int) -> None:
            title = ""
            src = None
            for child in nav_point:
                child_name = _local_name(child)
                if child_name == "navLabel":
                    title = WHITESPACE.sub(" ", "".join(child.itertext())).strip()
                elif child_name == "content":
                    src = child.get("src")
            index = self._toc_target(ncx_path, src) if src else None
            if title and index is not None:
                entries.append(TocEntry(title, level, index))
            for child in nav_point:
                if _local_name(child) == "navPoint":
                    visit(child, level + 1)

        for element in root.iter():
            if _local_name(element) == "navMap":
                for child in element:
                    if _local_name(child) == "navPoint":
                        visit(child, 1)
                break
        return entries

    def _toc_from_headings(self) -> list[TocEntry]:
        entries = []
        for index, block in enumerate(self.blocks):
            if block.type == HEADING:
                level = int(block.html[2]) if block.html[:2] == "<h" else 1
                entries.append(TocEntry(_plain_text(block.html), level, index))
        return entries

    def _build_toc(self, nav_path: str | None, ncx_path: str | None) -> list[TocEntry]:
        entries: list[TocEntry] = []
        if nav_path:
            entries = self._toc_from_nav(nav_path)
        if not entries and ncx_path:
            entries = self._toc_from_ncx(ncx_path)
        if not entries:
            entries = self._toc_from_headings()

        # Drop duplicates (same title pointing at the same block)
        seen: set[tuple[str, int]] = set()
        unique = []
        for entry in entries:
            key = (entry.title, entry.block_index)
            if key not in seen:
                seen.add(key)
                unique.append(entry)
        return unique

    def parse(self) -> ParsedBook:
        spine, nav_path, ncx_path = self._read_package()
        for path in spine:
            self._parse_document(path)
        self._drop_running_headings()

        # A trailing divider carries no meaning
        while self.blocks and self.blocks[-1].type == DIVIDER:
            self.blocks.pop()

        if not any(block.type in {PARAGRAPH, HEADING} for block in self.blocks):
            msg = "No readable text was found in the EPUB."
            raise EpubParseError(msg)

        toc = self._build_toc(nav_path, ncx_path)
        used_images = {block.image_path for block in self.blocks if block.type == IMAGE}
        images = {path: value for path, value in self.images.items() if path in used_images}
        return ParsedBook(blocks=self.blocks, toc=toc, images=images)
