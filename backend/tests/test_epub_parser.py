# ruff: noqa: E501 - expected values and EPUB markup fixtures
import io

import pytest

from app.books.epub_parser import DIVIDER
from app.books.epub_parser import HEADING
from app.books.epub_parser import IMAGE
from app.books.epub_parser import MAX_BLOCK_LENGTH
from app.books.epub_parser import PARAGRAPH
from app.books.epub_parser import EpubParseError
from app.books.epub_parser import parse_epub

from .epub_factory import PNG_BYTES
from .epub_factory import make_epub
from .epub_factory import make_simple_epub
from .epub_factory import make_standard_ebooks_epub
from .epub_factory import xhtml


def parse(data: bytes):
    return parse_epub(io.BytesIO(data))


def texts(book) -> list[str]:
    return [block.html for block in book.blocks]


def toc(book) -> list[tuple[str, int, int]]:
    return [(entry.title, entry.level, entry.block_index) for entry in book.toc]


class TestStructures:
    def test_chapters_with_nav(self):
        book = parse(make_simple_epub())

        assert [block.type for block in book.blocks] == [
            IMAGE,
            HEADING,
            PARAGRAPH,
            PARAGRAPH,
            HEADING,
            PARAGRAPH,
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

        assert [block.type for block in book.blocks] == [PARAGRAPH, DIVIDER, PARAGRAPH]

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

        assert [b.type for b in book.blocks].count(HEADING) == 3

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

        assert [block.type for block in book.blocks] == [PARAGRAPH, IMAGE]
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

        assert [block.type for block in book.blocks] == [IMAGE, PARAGRAPH]

    def test_missing_image_file_is_ignored(self):
        body = '<p>Text.</p><img src="nowhere.png"/>'
        book = parse(make_epub([("a.xhtml", xhtml(body))]))

        assert [block.type for block in book.blocks] == [PARAGRAPH]


class TestStandardEbooks:
    @pytest.mark.parametrize("prefix", ["", "url:"])
    def test_its_own_pages_are_skipped(self, prefix):
        book = parse(
            make_standard_ebooks_epub(f"{prefix}https://standardebooks.org/ebooks/a/b"),
        )

        assert texts(book) == [
            "<h2>I</h2>",
            "<p>The Time Traveller spoke.</p>",
            "<h2>Endnotes</h2>",
            "<p>A note.</p>",
        ]
        assert toc(book) == [("I", 1, 0), ("Endnotes", 1, 2)]
        assert book.images == {}

    def test_same_pages_of_other_publishers_are_kept(self):
        book = parse(make_standard_ebooks_epub("urn:uuid:another-publisher"))

        assert "<p>Produced by volunteers.</p>" in texts(book)
        assert "<p>May you do good.</p>" in texts(book)
        assert [entry.title for entry in book.toc] == [
            "Titlepage",
            "Imprint",
            "I",
            "Endnotes",
            "Colophon",
            "Uncopyright",
        ]


class TestErrors:
    def test_not_a_zip(self):
        with pytest.raises(EpubParseError, match="not a valid EPUB"):
            parse(b"not an epub")

    def test_no_text(self):
        with pytest.raises(EpubParseError, match="No readable text"):
            parse(make_epub([("a.xhtml", xhtml("<p>   </p>"))]))

    def test_no_package_document(self):
        import zipfile

        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as archive:
            archive.writestr("mimetype", "application/epub+zip")
        with pytest.raises(EpubParseError, match="package document"):
            parse(buffer.getvalue())
