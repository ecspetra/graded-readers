"""Build small in-memory EPUBs with an arbitrary structure for tests."""

from __future__ import annotations

import io
import zipfile

# 1x1 transparent PNG
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d4948445200000001000000010806000000"
    "1f15c4890000000d49444154789c6360000002000001e221bc330000000049454e44ae426082",
)

CONTAINER_XML = """<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>"""


def xhtml(body: str, title: str = "Doc") -> str:
    return f"""<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>{title}</title><style>p {{ color: red; }}</style></head>
<body>{body}</body>
</html>"""


def make_epub(
    documents: list[tuple[str, str]],
    *,
    nav: str | None = None,
    ncx: str | None = None,
    images: dict[str, bytes] | None = None,
    non_linear: set[str] | None = None,
    extra_files: dict[str, str | bytes] | None = None,
    with_container: bool = True,
    metadata: str | None = None,
) -> bytes:
    """documents: [(file name inside OEBPS/, full XHTML)] in spine order.

    nav: XHTML of an EPUB 3 navigation document (added as nav.xhtml).
    ncx: XML of an EPUB 2 NCX table of contents (added as toc.ncx).
    images: {file name inside OEBPS/: bytes}.
    metadata: inner XML of <metadata> (default: identifier, title, language).
    """
    images = images or {}
    non_linear = non_linear or set()
    manifest = []
    spine = []
    for i, (name, _) in enumerate(documents):
        manifest.append(
            f'<item id="doc{i}" href="{name}" media-type="application/xhtml+xml"/>',
        )
        linear = ' linear="no"' if name in non_linear else ""
        spine.append(f'<itemref idref="doc{i}"{linear}/>')
    if nav is not None:
        manifest.append(
            '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
        )
    if ncx is not None:
        manifest.append(
            '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
        )
    for i, name in enumerate(images):
        media_type = "image/svg+xml" if name.endswith(".svg") else "image/png"
        manifest.append(f'<item id="img{i}" href="{name}" media-type="{media_type}"/>')

    spine_toc = ' toc="ncx"' if ncx is not None else ""
    metadata_xml = (
        metadata
        if metadata is not None
        else (
            '<dc:identifier id="id">test</dc:identifier>'
            "<dc:title>Test</dc:title><dc:language>en</dc:language>"
        )
    )
    opf = f"""<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">{metadata_xml}</metadata>
  <manifest>{"".join(manifest)}</manifest>
  <spine{spine_toc}>{"".join(spine)}</spine>
</package>"""

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr(
            "mimetype",
            "application/epub+zip",
            compress_type=zipfile.ZIP_STORED,
        )
        if with_container:
            archive.writestr("META-INF/container.xml", CONTAINER_XML)
        archive.writestr("OEBPS/content.opf", opf)
        for name, content in documents:
            archive.writestr(f"OEBPS/{name}", content)
        if nav is not None:
            archive.writestr("OEBPS/nav.xhtml", nav)
        if ncx is not None:
            archive.writestr("OEBPS/toc.ncx", ncx)
        for name, data in images.items():
            archive.writestr(f"OEBPS/{name}", data)
        for name, data in (extra_files or {}).items():
            archive.writestr(name, data)
    return buffer.getvalue()


def make_simple_epub() -> bytes:
    """Two chapters, an EPUB 3 nav, a cover image."""
    return make_epub(
        [
            (
                "cover.xhtml",
                xhtml('<div><img src="images/cover.png" alt="Cover"/></div>'),
            ),
            (
                "ch1.xhtml",
                xhtml("<h1>Chapter One</h1><p>First paragraph.</p><p>Second one.</p>"),
            ),
            ("ch2.xhtml", xhtml("<h1>Chapter Two</h1><p>Third paragraph.</p>")),
        ],
        nav=xhtml(
            '<nav epub:type="toc"><ol>'
            '<li><a href="ch1.xhtml">Chapter One</a></li>'
            '<li><a href="ch2.xhtml">Chapter Two</a></li>'
            "</ol></nav>",
        ),
        images={"images/cover.png": PNG_BYTES},
    )


def make_standard_ebooks_epub(
    identifier: str = "https://standardebooks.org/ebooks/h-g-wells/the-time-machine",
) -> bytes:
    """Laid out like a Standard Ebooks file: its own pages surround the story."""
    documents = [
        ("text/titlepage.xhtml", '<h1>The Time Machine</h1><img src="../images/titlepage.png"/>'),
        ("text/imprint.xhtml", "<h2>Imprint</h2><p>Produced by volunteers.</p>"),
        ("text/chapter-1.xhtml", "<h2>I</h2><p>The Time Traveller spoke.</p>"),
        ("text/endnotes.xhtml", "<h2>Endnotes</h2><p>A note.</p>"),
        ("text/colophon.xhtml", "<h2>Colophon</h2><p>Published in 1895.</p>"),
        ("text/uncopyright.xhtml", "<h2>Uncopyright</h2><p>May you do good.</p>"),
    ]
    links = "".join(
        f'<li><a href="{name}">{title}</a></li>'
        for (name, _), title in zip(
            documents,
            ["Titlepage", "Imprint", "I", "Endnotes", "Colophon", "Uncopyright"],
            strict=True,
        )
    )
    return make_epub(
        [(name, xhtml(body)) for name, body in documents],
        nav=xhtml(f'<nav epub:type="toc"><ol>{links}</ol></nav>'),
        images={"images/titlepage.png": PNG_BYTES},
        metadata=(
            f'<dc:identifier id="id">{identifier}</dc:identifier>'
            "<dc:title>The Time Machine</dc:title><dc:language>en-GB</dc:language>"
        ),
    )
