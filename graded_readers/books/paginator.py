"""Split a book's block stream into pages of exactly N words, like a printed book.

* Every page holds exactly ``words_per_page`` words of body text, except the last.
* A paragraph that doesn't fit is cut at a word boundary (even mid-sentence) and
  continues on the next page; inline markup open at the cut (``<em>``, ``<a>``,
  ...) is closed on the first page and reopened on the next one. The continued
  part's top element gets a ``data-continued`` attribute.
* Headings, images and dividers carry no words and are never cut. A page is
  closed as soon as it reaches N words, so a heading that follows always opens
  the next page instead of hanging at the bottom of the previous one.

Deliberately free of Django so it can be tested on its own.
"""

from __future__ import annotations

import html
import re
from dataclasses import dataclass
from dataclasses import field

from bs4 import BeautifulSoup
from bs4 import NavigableString
from bs4 import Tag

TOKEN = re.compile(r"\S+")
WORD_CHAR = re.compile(r"\w")
CONTINUED_ATTRIBUTE = "data-continued"


@dataclass
class PageBlock:
    type: str
    html: str


@dataclass
class Page:
    number: int
    word_count: int = 0
    parts: list[str] = field(default_factory=list)

    @property
    def html(self) -> str:
        return "".join(self.parts)


@dataclass
class Pagination:
    pages: list[Page]
    # Page number on which each block starts (same order as the input blocks)
    block_pages: list[int]
    total_words: int


def _is_word(token: str) -> bool:
    """A token counts as a word if it has a letter or a digit ("—" doesn't)."""
    return bool(WORD_CHAR.search(token))


def count_words(text: str) -> int:
    return sum(1 for token in TOKEN.findall(text) if _is_word(token))


def _word_cut_position(text: str, words: int) -> int:
    """Index in text right after the given number of words.

    Punctuation-only tokens that follow the last word ("…", "—") stay with it.
    """
    seen = 0
    end = 0
    for match in TOKEN.finditer(text):
        token = match.group()
        if seen >= words:
            if _is_word(token):
                break
            end = match.end()
            continue
        if _is_word(token):
            seen += 1
        end = match.end()
    return end


def _escape(text: str) -> str:
    return html.escape(text, quote=False)


def _open_tag(tag: Tag, *, continued: bool = False) -> str:
    attributes = dict(tag.attrs)
    if continued:
        attributes[CONTINUED_ATTRIBUTE] = ""
    rendered = "".join(
        f" {name}" if value == "" else f' {name}="{html.escape(str(value))}"'
        for name, value in attributes.items()
    )
    return f"<{tag.name}{rendered}>"


def _split_node(node, words: int) -> tuple[str, str, int]:
    """Split a node after `words` words: (left HTML, right HTML, words taken)."""
    if isinstance(node, NavigableString):
        text = str(node)
        available = count_words(text)
        if available <= words:
            return _escape(text), "", available
        cut = _word_cut_position(text, words)
        return _escape(text[:cut]), _escape(text[cut:].lstrip()), words

    if not isinstance(node, Tag):
        return "", "", 0

    if node.name == "br":
        return "<br>", "", 0

    left_parts: list[str] = []
    right_parts: list[str] = []
    taken = 0
    is_cut = False
    for child in node.children:
        if is_cut:
            right_parts.append(_render(child))
            continue
        left, right, child_words = _split_node(child, words - taken)
        taken += child_words
        left_parts.append(left)
        if right:
            right_parts.append(right)
            is_cut = True
        elif taken >= words:
            is_cut = True

    left_inner = "".join(left_parts)
    right_inner = "".join(right_parts)
    closing = f"</{node.name}>"
    left_html = f"{_open_tag(node)}{left_inner}{closing}" if left_inner.strip() else ""
    right_html = (
        f"{_open_tag(node)}{right_inner}{closing}" if right_inner.strip() else ""
    )
    return left_html, right_html, taken


def _render(node) -> str:
    if isinstance(node, NavigableString):
        return _escape(str(node))
    return str(node)


def split_block_html(block_html: str, words: int) -> tuple[str, str]:
    """Cut a block (e.g. "<p>…</p>") after `words` words.

    The right part's top-level element is marked as a continuation.
    """
    root = BeautifulSoup(block_html, "html.parser")
    element = next((child for child in root.children if isinstance(child, Tag)), None)
    if element is None:
        left, right, _ = _split_node(root, words)
        return left, right

    left, right, _ = _split_node(element, words)
    if right:
        right_root = BeautifulSoup(right, "html.parser")
        top = next(child for child in right_root.children if isinstance(child, Tag))
        top[CONTINUED_ATTRIBUTE] = ""
        right = str(right_root)
    return left, right


def _block_words(block: PageBlock) -> int:
    if block.type in {"image", "divider", "heading"}:
        return 0
    return count_words(BeautifulSoup(block.html, "html.parser").get_text(" "))


def paginate(blocks: list[PageBlock], words_per_page: int) -> Pagination:
    if words_per_page < 1:
        msg = "words_per_page must be positive"
        raise ValueError(msg)

    pages = [Page(number=1)]
    block_pages: list[int] = []
    total_words = 0

    def current() -> Page:
        # A full page is closed lazily: only when something else must go on a page
        if pages[-1].word_count >= words_per_page:
            pages.append(Page(number=len(pages) + 1))
        return pages[-1]

    for block in blocks:
        words = _block_words(block)
        total_words += words
        page = current()
        block_pages.append(page.number)

        remaining_html = block.html
        remaining_words = words
        while (
            remaining_words > 0 and page.word_count + remaining_words > words_per_page
        ):
            room = words_per_page - page.word_count
            left, remaining_html = split_block_html(remaining_html, room)
            page.parts.append(left)
            page.word_count += room
            remaining_words -= room
            page = current()

        if remaining_html:
            page.parts.append(remaining_html)
            page.word_count += remaining_words

    # The text ended exactly on a page boundary: don't leave an empty last page
    if len(pages) > 1 and not pages[-1].parts:
        pages.pop()

    return Pagination(pages=pages, block_pages=block_pages, total_words=total_words)
