"""Grading an EPUB in place: every paragraph is rewritten, the rest is kept as is.

The text of each content element (paragraph, list item, heading, ...) is sent
to the language model with its inline markup, and the answer replaces the
element's children. Styles, images, the package document and the TOC are
copied unchanged, so the result is the same book with simpler text.

Free of Django models so it can be tested on its own.
"""

from __future__ import annotations

import html
import io
import re
import zipfile
from collections.abc import Callable
from dataclasses import dataclass
from html.entities import name2codepoint
from typing import IO
from typing import TYPE_CHECKING

from lxml import etree
from lxml import html as lxml_html

from graded_readers.books.epub_parser import EpubParseError
from graded_readers.books.epub_parser import spine_documents

from .text_adapter import TextAdaptationError
from .token_batcher import batch_by_tokens
from .token_batcher import count_tokens

if TYPE_CHECKING:
    from .text_adapter import TextAdapter

CONTENT_TAGS = {"p", "li", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6"}
XHTML_NAMESPACE = "http://www.w3.org/1999/xhtml"
MAX_TOKENS_IN_BATCH = 3500
# A batch whose answer can't be used (wrong paragraph count) is asked again
ATTEMPTS_PER_BATCH = 2

NAMED_ENTITY = re.compile(r"&([A-Za-z][A-Za-z0-9]*);")
XML_ENTITIES = {"amp", "lt", "gt", "quot", "apos"}
NAMESPACE_DECLARATION = re.compile(r'\s+xmlns(?::[\w.-]+)?="[^"]*"')

ProgressCallback = Callable[[int, int], None]


@dataclass
class _Unit:
    element: etree._Element
    text: str


def _numeric_entities(markup: str) -> str:
    """Turn HTML named entities into numeric ones.

    EPUB documents are XML without a DTD, so &nbsp; or &mdash; are unknown to
    an XML parser and would be silently dropped.
    """

    def replace(match: re.Match[str]) -> str:
        name = match.group(1)
        if name in XML_ENTITIES or name not in name2codepoint:
            return match.group(0)
        return f"&#{name2codepoint[name]};"

    return NAMED_ENTITY.sub(replace, markup)


def _parse_document(data: bytes) -> etree._Element | None:
    text = data.decode("utf-8", errors="replace")
    # The declaration names the original encoding: it no longer applies to str
    text = re.sub(r"^\s*<\?xml[^>]*\?>", "", text, count=1)
    parser = etree.XMLParser(
        recover=True,
        resolve_entities=False,
        no_network=True,
        load_dtd=False,
    )
    try:
        root = etree.fromstring(_numeric_entities(text), parser)
    except etree.XMLSyntaxError:
        return None
    return root


def _local_name(element: etree._Element) -> str:
    tag = element.tag
    return etree.QName(tag).localname.lower() if isinstance(tag, str) else ""


def _is_content_element(element: etree._Element) -> bool:
    if _local_name(element) not in CONTENT_TAGS:
        return False
    namespace = etree.QName(element).namespace
    return namespace in (None, XHTML_NAMESPACE)


def _inner_markup(element: etree._Element) -> str:
    parts = [html.escape(element.text or "", quote=False)]
    parts.extend(
        etree.tostring(child, encoding="unicode", with_tail=True) for child in element
    )
    # Every serialized child repeats the document's namespaces: noise for the model
    return NAMESPACE_DECLARATION.sub("", "".join(parts))


def _collect_units(root: etree._Element) -> list[_Unit]:
    units = []
    for element in root.iter():
        if not _is_content_element(element):
            continue
        # <blockquote><p>…</p></blockquote>: only the innermost elements are
        # adapted, otherwise the same text would be sent (and replaced) twice
        if any(_is_content_element(child) for child in element.iterdescendants()):
            continue
        if not "".join(element.itertext()).strip():
            continue
        units.append(_Unit(element=element, text=_inner_markup(element)))
    return units


def _wrapper_start(nsmap: dict[str | None, str]) -> str:
    declarations = "".join(
        f' xmlns="{uri}"' if prefix is None else f' xmlns:{prefix}="{uri}"'
        for prefix, uri in nsmap.items()
    )
    return f"<wrapper{declarations}>"


def _parse_fragment(markup: str, nsmap: dict[str | None, str]) -> etree._Element:
    """Parse the model's answer into a wrapper element in the document's namespace."""
    parser = etree.XMLParser(resolve_entities=False, no_network=True)
    start = _wrapper_start(nsmap)
    try:
        return etree.fromstring(
            f"{start}{_numeric_entities(markup)}</wrapper>",
            parser,
        )
    except etree.XMLSyntaxError:
        pass
    # Not well-formed XML (unclosed <br>, stray &, ...): let the HTML parser
    # repair it, then read the repaired markup as XML
    try:
        fragment = lxml_html.fragment_fromstring(markup, create_parent="div")
        repaired = _inner_markup(etree.fromstring(etree.tostring(fragment)))
        return etree.fromstring(f"{start}{repaired}</wrapper>", parser)
    except etree.ParserError, etree.XMLSyntaxError, ValueError:
        pass
    # Give up on the markup, keep the text
    wrapper = etree.fromstring(f"{start}</wrapper>", parser)
    wrapper.text = re.sub(r"<[^>]*>", "", html.unescape(markup))
    return wrapper


def _replace_inner(element: etree._Element, markup: str) -> None:
    for child in list(element):
        element.remove(child)
    element.text = None
    if not markup.strip():
        return
    wrapper = _parse_fragment(markup, element.nsmap)
    element.text = wrapper.text
    for child in list(wrapper):
        element.append(child)


def _serialize(root: etree._Element) -> bytes:
    return etree.tostring(root.getroottree(), xml_declaration=True, encoding="utf-8")


def _repack(archive: zipfile.ZipFile, replaced: dict[str, bytes]) -> bytes:
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as new_archive:
        # Must be the first entry and stored uncompressed: that's how readers
        # recognize the zip as an EPUB
        new_archive.writestr(
            "mimetype",
            "application/epub+zip",
            compress_type=zipfile.ZIP_STORED,
        )
        for info in archive.infolist():
            if info.filename == "mimetype" or info.is_dir():
                continue
            data = replaced.get(info.filename)
            if data is None:
                data = archive.read(info)
            new_archive.writestr(info.filename, data)
    return output.getvalue()


class EpubConverter:
    def __init__(
        self,
        adapter: TextAdapter,
        *,
        max_tokens_in_batch: int = MAX_TOKENS_IN_BATCH,
        count: Callable[[str], int] = count_tokens,
    ) -> None:
        self.adapter = adapter
        self.max_tokens_in_batch = max_tokens_in_batch
        self.count = count

    def convert(
        self,
        source: IO[bytes] | str,
        level: str,
        target_language: str | None = None,
        on_progress: ProgressCallback | None = None,
    ) -> bytes:
        """Return the bytes of a new EPUB with every paragraph adapted.

        on_progress(completed, total) is called with paragraph counts.
        """
        try:
            archive = zipfile.ZipFile(source)
        except (zipfile.BadZipFile, OSError) as error:
            msg = "The file is not a valid EPUB (ZIP) archive."
            raise EpubParseError(msg) from error

        with archive:
            documents: dict[str, etree._Element] = {}
            units: list[_Unit] = []
            for path in spine_documents(archive):
                root = _parse_document(archive.read(path))
                if root is None:
                    continue
                documents[path] = root
                units.extend(_collect_units(root))

            self._adapt(units, level, target_language, on_progress)
            replaced = {path: _serialize(root) for path, root in documents.items()}
            return _repack(archive, replaced)

    def _adapt(
        self,
        units: list[_Unit],
        level: str,
        target_language: str | None,
        on_progress: ProgressCallback | None,
    ) -> None:
        total = len(units)
        if not total:
            return

        def report(completed: int) -> None:
            if on_progress:
                on_progress(completed, total)

        report(0)
        completed = 0
        batches = batch_by_tokens(
            units,
            lambda unit: unit.text,
            self.max_tokens_in_batch,
            self.count,
        )
        for batch in batches:

            def report_batch(in_batch: int, done_before: int = completed) -> None:
                report(done_before + in_batch)

            adapted = self._adapt_batch(
                [unit.text for unit in batch],
                level,
                target_language,
                report_batch,
            )
            for unit, text in zip(batch, adapted, strict=True):
                _replace_inner(unit.element, text)
            completed += len(batch)
            report(completed)

    def _adapt_batch(
        self,
        texts: list[str],
        level: str,
        target_language: str | None,
        on_progress: Callable[[int], None],
    ) -> list[str]:
        for attempt in range(1, ATTEMPTS_PER_BATCH + 1):
            try:
                return self.adapter.adapt(texts, level, target_language, on_progress)
            except TextAdaptationError:
                if attempt == ATTEMPTS_PER_BATCH:
                    raise
        raise AssertionError  # unreachable
