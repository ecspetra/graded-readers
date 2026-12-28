"""Cleaning the markup inside a block and splitting blocks that are too long."""

from __future__ import annotations

import html
import re

import nh3
from bs4 import BeautifulSoup

# Paragraphs longer than this are split, so a single block never takes several
# screens on the reader page
MAX_BLOCK_LENGTH = 1800

# Markup kept inside a block; other tags are unwrapped (their text is kept)
INLINE_TAGS = {"a", "abbr", "br", "cite", "code", "q", "small", "sub", "sup"}
INLINE_TAGS |= {"b", "em", "i", "s", "strong", "u"}
INLINE_ATTRIBUTES = {"a": {"href"}, "abbr": {"title"}}
EXTERNAL_LINK = re.compile(r"(https?|mailto):", re.IGNORECASE)

BLANK_LINE = re.compile(r"(?:<br\s*/?>\s*){2,}", re.IGNORECASE)
OUTER_BREAKS = re.compile(r"^(?:<br\s*/?>\s*)+|(?:\s*<br\s*/?>)+$")
WHITESPACE = re.compile(r"\s+")
SENTENCE = re.compile(r"[^.!?…]+(?:[.!?…]+[\"'”’»)\]]*|$)\s*")  # noqa: RUF001


def parse_html(markup: str | bytes) -> BeautifulSoup:
    # Not lxml: its HTML mode lets a self-closing <a id="x"/> swallow the text after
    # it, and its XML mode drops entities such as &mdash; that EPUBs use without a DTD
    return BeautifulSoup(markup, "html.parser")


def collapse_whitespace(text: str) -> str:
    return WHITESPACE.sub(" ", text).strip()


def plain_text(markup: str) -> str:
    return collapse_whitespace(parse_html(markup).get_text())


def clean_paragraphs(markup: str) -> list[str]:
    """Sanitized paragraphs with text; many EPUBs separate them with <br><br>."""
    paragraphs = map(_sanitize, filter(str.strip, BLANK_LINE.split(markup)))
    return [paragraph for paragraph in paragraphs if plain_text(paragraph)]


def _sanitize(markup: str) -> str:
    soup = parse_html(markup)
    # Internal links point at EPUB files that don't exist on the reader page
    for link in soup.find_all("a"):
        if not EXTERNAL_LINK.match(link.get("href", "")):
            link.unwrap()
    sanitized = nh3.clean(
        soup.decode_contents(),
        tags=INLINE_TAGS,
        attributes=INLINE_ATTRIBUTES,
        url_schemes={"http", "https", "mailto"},
        link_rel="noopener noreferrer",
    )
    return OUTER_BREAKS.sub("", collapse_whitespace(sanitized))


def split_long_paragraph(markup: str) -> list[str]:
    text = plain_text(markup)
    if len(text) <= MAX_BLOCK_LENGTH:
        return [markup]
    # Inline formatting is dropped: it can't be split safely
    return [html.escape(chunk, quote=False) for chunk in _group_sentences(text)]


def _group_sentences(text: str) -> list[str]:
    """Chunks of whole sentences, each at most MAX_BLOCK_LENGTH characters."""
    chunks: list[str] = []
    current = ""
    for sentence in _split_sentences(text):
        if current and len(f"{current} {sentence}") > MAX_BLOCK_LENGTH:
            chunks.append(current)
            current = ""
        *full_chunks, rest = _split_between_words(sentence)
        chunks.extend(full_chunks)
        current = f"{current} {rest}".strip()
    return [*chunks, current] if current else chunks


def _split_sentences(text: str) -> list[str]:
    sentences = map(str.strip, SENTENCE.findall(text))
    return list(filter(None, sentences)) or [text]


def _split_between_words(sentence: str) -> list[str]:
    pieces: list[str] = []
    while len(sentence) > MAX_BLOCK_LENGTH:
        last_space = sentence.rfind(" ", 0, MAX_BLOCK_LENGTH)
        cut = last_space if last_space > 0 else MAX_BLOCK_LENGTH
        pieces.append(sentence[:cut].strip())
        sentence = sentence[cut:].strip()
    return [*pieces, sentence]
