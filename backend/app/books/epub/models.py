"""What the EPUB parser returns."""

from __future__ import annotations

from dataclasses import dataclass
from dataclasses import field
from typing import NamedTuple

from app.books.enums import BlockType


class EpubParseError(Exception):
    """The file is not a readable EPUB (or contains no text at all)."""


class RasterImage(NamedTuple):
    content: bytes
    extension: str


@dataclass
class ParsedBlock:
    type: BlockType
    html: str = ""
    text_length: int = 0
    image_path: str = ""
    alt: str = ""


@dataclass
class TocEntry:
    title: str
    level: int
    block_index: int


@dataclass
class ParsedBook:
    blocks: list[ParsedBlock]
    toc: list[TocEntry]
    images: dict[str, RasterImage]

    @property
    def total_length(self) -> int:
        return sum(block.text_length for block in self.blocks)


@dataclass
class EpubMetadata:
    """Bibliographic data as written in the EPUB; every field may be empty."""

    title: str = ""
    authors: list[str] = field(default_factory=list)
    language: str = ""
    description: str = ""
    publisher: str = ""
    date: str = ""
    isbn: str = ""
    rights: str = ""
    subjects: list[str] = field(default_factory=list)
    cover: RasterImage | None = None
