# ruff: noqa: PLR2004 - expected values in assertions
import pytest
from bs4 import BeautifulSoup

from graded_readers.books.paginator import PageBlock
from graded_readers.books.paginator import count_words
from graded_readers.books.paginator import paginate
from graded_readers.books.paginator import split_block_html


def paragraph(words: list[str]) -> PageBlock:
    return PageBlock("paragraph", f"<p>{' '.join(words)}</p>")


def words(start: int, count: int) -> list[str]:
    return [f"w{i}" for i in range(start, start + count)]


def page_words(html: str) -> int:
    return count_words(BeautifulSoup(html, "html.parser").get_text(" "))


class TestCountWords:
    @pytest.mark.parametrize(
        ("text", "expected"),
        [
            ("Hello, world!", 2),
            ("Wait — what…", 2),
            ("It's a well-known fact.", 4),
            ("  ", 0),
            ("1999 was 25 years ago", 5),
            ("Привет, мир", 2),
        ],
    )
    def test_counts_tokens_with_letters_or_digits(self, text, expected):
        assert count_words(text) == expected


class TestSplitBlock:
    def test_cut_inside_inline_markup_reopens_it(self):
        left, right = split_block_html(
            '<p>One two <em>three four five</em> six <a href="https://x">seven</a>.</p>',
            4,
        )

        assert left == "<p>One two <em>three four</em></p>"
        assert right == (
            '<p data-continued=""><em>five</em> six <a href="https://x">seven</a>.</p>'
        )

    def test_trailing_punctuation_stays_with_last_word(self):
        left, right = split_block_html("<p>Wait — what… next word</p>", 2)

        assert left == "<p>Wait — what…</p>"
        assert right == '<p data-continued="">next word</p>'

    def test_line_breaks_are_kept(self):
        left, right = split_block_html("<p>a b<br>c d</p>", 3)

        assert left == "<p>a b<br>c</p>"
        assert right == '<p data-continued="">d</p>'

    def test_blockquote_wrapper_is_kept_on_both_sides(self):
        left, right = split_block_html("<blockquote>a b c</blockquote>", 1)

        assert left == "<blockquote>a</blockquote>"
        assert right == '<blockquote data-continued="">b c</blockquote>'


class TestPaginate:
    def test_every_page_but_last_has_exactly_n_words(self):
        blocks = [
            paragraph(words(0, 7)),
            paragraph(words(7, 11)),
            paragraph(words(18, 5)),
        ]

        result = paginate(blocks, 10)

        assert [page.word_count for page in result.pages] == [10, 10, 3]
        assert [page_words(page.html) for page in result.pages] == [10, 10, 3]
        assert result.total_words == 23

    def test_paragraph_continues_on_next_page_mid_sentence(self):
        result = paginate([paragraph(["The", "cat", "sat", "on", "the", "mat."])], 4)

        assert result.pages[0].html == "<p>The cat sat on</p>"
        assert result.pages[1].html == '<p data-continued="">the mat.</p>'

    def test_long_paragraph_spans_several_pages(self):
        result = paginate([paragraph(words(0, 25))], 10)

        assert [page.word_count for page in result.pages] == [10, 10, 5]
        assert result.block_pages == [1]

    def test_heading_after_full_page_opens_next_page(self):
        blocks = [
            paragraph(words(0, 4)),
            PageBlock("heading", "<h2>Chapter Two</h2>"),
            paragraph(words(4, 2)),
        ]

        result = paginate(blocks, 4)

        assert result.pages[0].html == "<p>w0 w1 w2 w3</p>"
        assert result.pages[1].html == "<h2>Chapter Two</h2><p>w4 w5</p>"
        assert result.block_pages == [1, 2, 2]

    def test_heading_mid_page_stays_and_is_not_counted(self):
        blocks = [
            paragraph(words(0, 2)),
            PageBlock("heading", "<h2>A Very Long Chapter Title</h2>"),
            paragraph(words(2, 2)),
        ]

        result = paginate(blocks, 4)

        assert len(result.pages) == 1
        assert result.pages[0].word_count == 4
        assert result.total_words == 4

    def test_images_and_dividers_carry_no_words(self):
        blocks = [
            PageBlock("image", '<img src="x.png" alt="">'),
            paragraph(words(0, 3)),
            PageBlock("divider", "<hr>"),
            paragraph(words(3, 3)),
        ]

        result = paginate(blocks, 6)

        assert len(result.pages) == 1
        assert result.pages[0].html.startswith('<img src="x.png"')

    def test_text_ending_on_page_boundary_leaves_no_empty_page(self):
        result = paginate([paragraph(words(0, 10))], 5)

        assert [page.word_count for page in result.pages] == [5, 5]

    def test_book_without_words_is_one_page(self):
        result = paginate([PageBlock("image", '<img src="x.png" alt="">')], 5)

        assert len(result.pages) == 1
        assert result.total_words == 0

    def test_invalid_page_size(self):
        with pytest.raises(ValueError, match="positive"):
            paginate([], 0)
