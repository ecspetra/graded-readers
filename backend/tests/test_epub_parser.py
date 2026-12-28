# ruff: noqa: E501 - expected values and EPUB markup fixtures
import io
import zipfile

import pytest

from app.books.enums import BlockType
from app.books.epub.markup import MAX_BLOCK_LENGTH
from app.books.epub_parser import EpubParseError
from app.books.epub_parser import parse_epub
from app.books.epub_parser import read_epub_metadata
from app.books.epub_parser import spine_documents

from .epub_factory import PNG_BYTES
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import xhtml


def parse(data: bytes):
    return parse_epub(io.BytesIO(data))


def make_archive(files: dict[str, str | bytes]) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return buffer.getvalue()


def package(manifest: str, spine: str = "", metadata: str = "") -> str:
    return (
        '<package xmlns="http://www.idpf.org/2007/opf">'
        f"<metadata>{metadata}</metadata><manifest>{manifest}</manifest><spine>{spine}</spine>"
        "</package>"
    )


def document_item(item_id: str, href: str, properties: str = "") -> str:
    return (
        f'<item id="{item_id}" href="{href}" media-type="application/xhtml+xml" '
        f'properties="{properties}"/>'
    )


def texts(book) -> list[str]:
    return [block.html for block in book.blocks]


def toc(book) -> list[tuple[str, int, int]]:
    return [(entry.title, entry.level, entry.block_index) for entry in book.toc]


class TestStructures:
    def test_chapters_with_nav(self):
        book = parse(make_simple_epub())

        assert [block.type for block in book.blocks] == [
            BlockType.IMAGE,
            BlockType.HEADING,
            BlockType.PARAGRAPH,
            BlockType.PARAGRAPH,
            BlockType.HEADING,
            BlockType.PARAGRAPH,
        ]
        assert toc(book) == [("Chapter One", 1, 1), ("Chapter Two", 1, 4)]
        assert list(book.images) == ["OEBPS/images/cover.png"]
        assert book.blocks[0].alt == "Cover"

    def test_whole_book_in_one_file_without_toc_uses_headings(self):
        body = "<h1>Part I</h1><p>One.</p><h2>Scene</h2><p>Two.</p><h1>Part II</h1><p>Three.</p>"
        book = parse(make_epub([("book.xhtml", xhtml(body))]))

        assert len(book.blocks) == 6
        assert toc(book) == [("Part I", 1, 0), ("Scene", 2, 2), ("Part II", 1, 4)]

    def test_chapter_split_over_several_files_stays_continuous(self):
        book = parse(
            make_epub(
                [
                    ("ch1a.xhtml", xhtml("<h1>Chapter</h1><p>Start.</p>")),
                    ("ch1b.xhtml", xhtml("<p>Middle.</p>")),
                    ("ch1c.xhtml", xhtml("<p>End.</p>")),
                ],
            ),
        )

        assert texts(book) == [
            "<h1>Chapter</h1>",
            "<p>Start.</p>",
            "<p>Middle.</p>",
            "<p>End.</p>",
        ]

    def test_no_toc_and_no_headings_still_readable(self):
        book = parse(
            make_epub([("a.xhtml", xhtml("<p>Just text.</p><p>More text.</p>"))]),
        )

        assert texts(book) == ["<p>Just text.</p>", "<p>More text.</p>"]
        assert book.toc == []

    def test_ncx_toc_with_anchors_and_nesting(self):
        ncx = """<?xml version="1.0"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><navMap>
  <navPoint id="n1"><navLabel><text>Book</text></navLabel><content src="all.xhtml"/>
    <navPoint id="n2"><navLabel><text>Second</text></navLabel><content src="all.xhtml#two"/></navPoint>
  </navPoint>
</navMap></ncx>"""
        body = '<p>Intro.</p><div id="two"><p>Second part.</p></div>'
        book = parse(make_epub([("all.xhtml", xhtml(body))], ncx=ncx))

        assert toc(book) == [("Book", 1, 0), ("Second", 2, 1)]

    def test_nav_with_self_closing_anchor_and_nesting(self):
        nav = xhtml(
            '<nav epub:type="toc"><ol><li><a href="a.xhtml">Part</a>'
            '<ol><li><a href="a.xhtml#ch2">Chapter 2</a></li></ol></li></ol></nav>',
        )
        # <a id="..."/> anchors must not swallow the text that follows them
        body = '<p>One.</p><p><a id="ch2"/>Two.</p><p>Three.</p>'
        book = parse(make_epub([("a.xhtml", xhtml(body))], nav=nav))

        assert texts(book) == ["<p>One.</p>", "<p>Two.</p>", "<p>Three.</p>"]
        assert toc(book) == [("Part", 1, 0), ("Chapter 2", 2, 1)]

    def test_non_linear_documents_go_last(self):
        book = parse(
            make_epub(
                [
                    ("notes.xhtml", xhtml("<p>Notes.</p>")),
                    ("main.xhtml", xhtml("<p>Main.</p>")),
                ],
                non_linear={"notes.xhtml"},
            ),
        )

        assert texts(book) == ["<p>Main.</p>", "<p>Notes.</p>"]

    def test_container_xml_missing_falls_back_to_opf_search(self):
        book = parse(
            make_epub([("a.xhtml", xhtml("<p>Hi.</p>"))], with_container=False),
        )

        assert texts(book) == ["<p>Hi.</p>"]


class TestNormalisation:
    def test_text_separated_by_double_br_becomes_paragraphs(self):
        body = "<p>First line<br/>same para<br/><br/>Second para</p>"
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == ["<p>First line<br>same para</p>", "<p>Second para</p>"]

    def test_div_based_text_and_mixed_content(self):
        body = "<div>Loose <b>bold</b><p>Inner.</p>tail</div><div><div>Nested div text</div></div>"
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == [
            "<p>Loose <b>bold</b></p>",
            "<p>Inner.</p>",
            "<p>tail</p>",
            "<p>Nested div text</p>",
        ]

    def test_text_directly_in_body(self):
        book = parse(make_epub([("a.xhtml", xhtml("Plain body text."))]))

        assert texts(book) == ["<p>Plain body text.</p>"]

    def test_huge_paragraph_is_split_on_sentences(self):
        sentence = "This is a fairly ordinary sentence of the book. "
        body = f"<p>{sentence * 100}</p>"
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert len(book.blocks) > 1
        assert all(block.text_length <= MAX_BLOCK_LENGTH for block in book.blocks)
        assert all(block.html.endswith("book.</p>") for block in book.blocks)
        assert book.total_length >= len(sentence.strip()) * 100

    def test_empty_blocks_and_duplicate_dividers_are_dropped(self):
        body = "<hr/><p> </p><p>&#160;</p><p>Text.</p><hr/><hr/><p>More.</p><hr/>"
        book = parse(make_epub([("a.xhtml", xhtml(body)), ("empty.xhtml", xhtml(""))]))

        assert [block.type for block in book.blocks] == [
            BlockType.PARAGRAPH,
            BlockType.DIVIDER,
            BlockType.PARAGRAPH,
        ]

    def test_html_entities_are_kept(self):
        book = parse(make_epub([("a.xhtml", xhtml("<p>Wait &mdash; what&#8230;</p>"))]))

        assert texts(book) == ["<p>Wait — what…</p>"]


class TestPrintLeftovers:
    def test_running_book_title_and_page_headings_are_removed(self):
        def page(number: int, text: str) -> str:
            return xhtml(f"<h1>The Book</h1><h2>Page {number}</h2><p>{text}</p>")

        nav = xhtml(
            '<nav epub:type="toc"><ol><li><a href="p1.xhtml">Page 1</a></li>'
            '<li><a href="p2.xhtml">Page 2</a></li></ol></nav>',
        )
        book = parse(
            make_epub(
                [("p1.xhtml", page(1, "First.")), ("p2.xhtml", page(2, "Second."))],
                nav=nav,
            ),
        )

        assert texts(book) == ["<h1>The Book</h1>", "<p>First.</p>", "<p>Second.</p>"]
        # TOC entries still point at the start of each file
        assert toc(book) == [("Page 1", 1, 0), ("Page 2", 1, 2)]

    @pytest.mark.parametrize(
        "heading",
        ["Page 12", "p. 7", "PAGE XIV", "Страница 3", "Página 5"],
    )
    def test_print_page_number_headings_are_removed(self, heading):
        body = f"<h2>{heading}</h2><p>Text.</p>"
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == ["<p>Text.</p>"]

    def test_chapter_headings_are_kept(self):
        book = parse(
            make_epub(
                [
                    ("c1.xhtml", xhtml("<h2>Chapter 1</h2><p>One.</p>")),
                    ("c2.xhtml", xhtml("<h2>Chapter 2</h2><p>Two.</p>")),
                    ("c3.xhtml", xhtml("<h2>12</h2><p>Three.</p>")),
                ],
            ),
        )

        assert [b.type for b in book.blocks].count(BlockType.HEADING) == 3

    def test_repeated_heading_inside_the_text_is_kept(self):
        body = "<p>Intro.</p><h3>Notes</h3><p>Note.</p>"
        book = parse(
            make_epub([("a.xhtml", xhtml(body)), ("b.xhtml", xhtml(body))]),
        )

        assert [b.html for b in book.blocks].count("<h3>Notes</h3>") == 2

    def test_page_break_markers_are_removed(self):
        body = (
            '<p>Before <span epub:type="pagebreak" id="p5" title="5">5</span>after.</p>'
            '<div role="doc-pagebreak">6</div><p>Next.</p>'
        )
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == ["<p>Before after.</p>", "<p>Next.</p>"]


class TestSanitising:
    def test_scripts_styles_and_attributes_are_removed(self):
        body = (
            '<p class="x" style="color:red" onclick="evil()">Hi <span class="s">there</span>'
            "<script>alert(1)</script></p><script>alert(2)</script>"
        )
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == ["<p>Hi there</p>"]

    def test_internal_links_unwrapped_external_kept(self):
        body = (
            '<p><a href="ch2.xhtml#x">inside</a> and <a href="https://example.com">outside</a></p>'
        )
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == [
            '<p>inside and <a href="https://example.com" rel="noopener noreferrer">outside</a></p>',
        ]

    def test_javascript_links_removed(self):
        body = '<p><a href="javascript:alert(1)">click</a></p>'
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == ["<p>click</p>"]

    def test_svg_images_are_skipped(self):
        body = '<p>Text.</p><img src="pic.svg"/><img src="pic.png" alt="ok"/>'
        book = parse(
            make_epub(
                [("a.xhtml", xhtml(body))],
                images={
                    "pic.svg": b"<svg><script>alert(1)</script></svg>",
                    "pic.png": PNG_BYTES,
                },
            ),
        )

        assert [block.type for block in book.blocks] == [BlockType.PARAGRAPH, BlockType.IMAGE]
        assert list(book.images) == ["OEBPS/pic.png"]

    def test_svg_cover_wrapper_uses_inner_raster_image(self):
        body = (
            '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">'
            '<image xlink:href="cover.png"/></svg>'
        )
        book = parse(
            make_epub(
                [("cover.xhtml", xhtml(body)), ("a.xhtml", xhtml("<p>Text.</p>"))],
                images={"cover.png": PNG_BYTES},
            ),
        )

        assert [block.type for block in book.blocks] == [BlockType.IMAGE, BlockType.PARAGRAPH]

    def test_missing_image_file_is_ignored(self):
        body = '<p>Text.</p><img src="nowhere.png"/>'
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert [block.type for block in book.blocks] == [BlockType.PARAGRAPH]


class TestErrors:
    def test_not_a_zip(self):
        with pytest.raises(EpubParseError, match="not a valid EPUB"):
            parse(b"not an epub")

    def test_no_text(self):
        with pytest.raises(EpubParseError, match="No readable text"):
            parse(make_epub([("a.xhtml", xhtml("<p>   </p>"))]))

    def test_no_package_document(self):
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as archive:
            archive.writestr("mimetype", "application/epub+zip")
        with pytest.raises(EpubParseError, match="package document"):
            parse(buffer.getvalue())

    @pytest.mark.parametrize("read", [parse_epub, read_epub_metadata])
    def test_unreadable_package_document(self, read):
        with pytest.raises(EpubParseError, match="package document could not be read"):
            read(io.BytesIO(make_archive({"content.opf": ""})))


class TestPackage:
    def test_files_are_found_despite_different_case_and_percent_encoding(self):
        data = make_archive(
            {
                "content.opf": package(
                    document_item("a", "Text/One%20A.xhtml") + document_item("b", "two.XHTML"),
                    '<itemref idref="a"/><itemref idref="b"/>',
                ),
                "text/one a.xhtml": xhtml("<p>One.</p>"),
                "two.xhtml": xhtml("<p>Two.</p>"),
            },
        )

        assert texts(parse(data)) == ["<p>One.</p>", "<p>Two.</p>"]
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            assert spine_documents(archive) == ["text/one a.xhtml", "two.xhtml"]

    def test_missing_spine_documents_are_skipped(self):
        data = make_archive(
            {
                "content.opf": package(
                    document_item("gone", "gone.xhtml") + document_item("a", "a.xhtml"),
                    '<itemref idref="gone"/><itemref idref="unknown"/><itemref idref="a"/>',
                ),
                "a.xhtml": xhtml("<p>Text.</p>"),
            },
        )

        assert texts(parse(data)) == ["<p>Text.</p>"]
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            assert spine_documents(archive) == ["a.xhtml"]

    def test_empty_spine_falls_back_to_manifest_documents(self):
        data = make_archive(
            {
                "content.opf": package(
                    document_item("b", "b.xhtml")
                    + document_item("nav", "nav.xhtml", "nav")
                    + document_item("a", "a.xhtml"),
                ),
                "a.xhtml": xhtml("<p>A.</p>"),
                "b.xhtml": xhtml("<p>B.</p>"),
                "nav.xhtml": xhtml("<p>Contents.</p>"),
            },
        )

        assert texts(parse(data)) == ["<p>B.</p>", "<p>A.</p>"]

    def test_repeated_spine_document_is_read_once(self):
        data = make_archive(
            {
                "content.opf": package(
                    document_item("a", "a.xhtml"),
                    '<itemref idref="a"/><itemref idref="a" linear="no"/>',
                ),
                "a.xhtml": xhtml("<p>A.</p>"),
            },
        )

        assert texts(parse(data)) == ["<p>A.</p>"]


class TestToc:
    def test_nav_without_usable_links_falls_back_to_ncx(self):
        nav = xhtml('<nav epub:type="toc"><a href="gone.xhtml">Gone</a></nav>')
        ncx = (
            "<ncx><navMap><navPoint><navLabel><text>From  NCX</text></navLabel>"
            '<content src="a.xhtml"/></navPoint></navMap></ncx>'
        )
        document = ("a.xhtml", xhtml("<h1>Heading</h1><p>Text.</p>"))

        assert toc(parse(make_epub([document], nav=nav, ncx=ncx))) == [("From NCX", 1, 0)]

    @pytest.mark.parametrize("contents", [{"nav": xhtml("<p>No nav</p>")}, {"ncx": ""}])
    def test_unusable_toc_documents_fall_back_to_headings(self, contents):
        document = ("a.xhtml", xhtml("<p>Text.</p><h3>Heading</h3>"))

        assert toc(parse(make_epub([document], **contents))) == [("Heading", 3, 1)]

    def test_toc_documents_missing_from_the_archive_fall_back_to_headings(self):
        ncx = '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>'
        data = make_archive(
            {
                "content.opf": package(
                    document_item("nav", "nav.xhtml", "nav") + document_item("a", "a.xhtml") + ncx,
                    '<itemref idref="a"/>',
                ),
                "a.xhtml": xhtml("<h2>Heading</h2><p>Text.</p>"),
            },
        )

        assert toc(parse(data)) == [("Heading", 2, 0)]

    def test_toc_nav_is_preferred_and_duplicates_are_dropped(self):
        nav = xhtml(
            '<nav epub:type="landmarks"><a href="a.xhtml">Start</a></nav>'
            '<nav epub:type="toc"><a href="a.xhtml">One</a><a href="a.xhtml">One</a>'
            '<a href="a.xhtml#unknown">Two</a></nav>',
        )
        book = parse(make_epub([("a.xhtml", xhtml("<p>Text.</p>"))], nav=nav))

        assert toc(book) == [("One", 1, 0), ("Two", 1, 0)]


class TestBlockDetails:
    def test_sentence_longer_than_a_block_is_split_between_words(self):
        body = f"<blockquote>Short. {'word ' * 500}<b>end &lt;</b>.</blockquote>"
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert [block.text_length for block in book.blocks] == [6, 1799, 706]
        assert book.blocks[0].html == "<blockquote>Short.</blockquote>"
        assert book.blocks[2].html.endswith("word end &lt;.</blockquote>")

    def test_text_without_spaces_is_cut_at_the_limit(self):
        book = parse(make_epub([("a.xhtml", xhtml(f"<p>{'x' * 2000}</p>"))]))

        assert [block.text_length for block in book.blocks] == [MAX_BLOCK_LENGTH, 200]

    def test_blocks_inside_an_inline_wrapper(self):
        body = "Before<span>inside<p>Block.</p></span><!-- comment -->after &amp; more"
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert texts(book) == [
            "<p>Before</p>",
            "<p>inside</p>",
            "<p>Block.</p>",
            "<p>after &amp; more</p>",
        ]

    def test_image_type_comes_from_the_extension_when_not_in_the_manifest(self):
        body = '<p>Text.</p><img src="a.JPEG"/><img src="b.bmp"/><img src="data:image/png,x"/>'
        book = parse(
            make_epub(
                [("a.xhtml", xhtml(body))],
                extra_files={"OEBPS/a.JPEG": b"jpeg", "OEBPS/b.bmp": b"bmp"},
            ),
        )

        assert book.images == {"OEBPS/a.JPEG": (b"jpeg", "jpg")}


class TestMetadata:
    def test_all_fields(self):
        metadata = read_epub_metadata(
            io.BytesIO(
                make_epub(
                    [("a.xhtml", xhtml("<p>Text.</p>"))],
                    metadata=(
                        "<dc:title> The\n Book </dc:title><dc:title>Subtitle</dc:title>"
                        "<dc:creator>First Author</dc:creator><dc:creator/>"
                        "<dc:creator>Second Author</dc:creator>"
                        "<dc:language>PT_br</dc:language>"
                        "<dc:identifier>uuid</dc:identifier>"
                        "<dc:identifier>ISBN 0-8044-2957-x</dc:identifier>"
                        "<dc:description>&lt;p&gt;A &amp;amp; B&lt;/p&gt;</dc:description>"
                        "<dc:publisher>Publisher</dc:publisher><dc:date>1925</dc:date>"
                        "<dc:rights>Public domain</dc:rights>"
                        "<dc:subject>Dogs--Fiction</dc:subject><dc:subject>Love</dc:subject>"
                    ),
                ),
            ),
        )

        assert metadata.title == "The Book"
        assert metadata.authors == ["First Author", "Second Author"]
        assert metadata.language == "pt"
        assert metadata.isbn == "080442957X"
        assert metadata.description == "A & B"
        assert metadata.publisher == "Publisher"
        assert metadata.date == "1925"
        assert metadata.rights == "Public domain"
        assert metadata.subjects == ["Dogs--Fiction", "Love"]
        assert metadata.cover is None

    def test_comments_in_the_package_document_are_ignored(self):
        data = make_archive(
            {"content.opf": package("", metadata="<!-- Made by hand --><title>Book</title><?x?>")},
        )

        assert read_epub_metadata(io.BytesIO(data)).title == "Book"

    @pytest.mark.parametrize(
        ("href", "media_type", "expected"),
        [
            ("cover.png", "image/png", (PNG_BYTES, "png")),
            ("cover.svg", "image/svg+xml", None),
            ("gone.png", "image/png", None),
        ],
    )
    def test_epub3_cover(self, href, media_type, expected):
        cover = f'<item id="c" href="{href}" media-type="{media_type}" properties="cover-image"/>'
        data = make_archive(
            {"content.opf": package(cover), "cover.png": PNG_BYTES, "cover.svg": b"<svg/>"},
        )

        assert read_epub_metadata(io.BytesIO(data)).cover == expected
