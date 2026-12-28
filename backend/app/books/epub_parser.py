"""Turn any EPUB into a flat, ordered list of reader-ready blocks.

EPUBs split text over files arbitrarily: a file per chapter, the whole book in
one file, a chapter over several files. So the parser doesn't rely on chapters:
the book is one list of blocks, and the table of contents only points into it.

Free of the database so it can be tested on its own.
"""

from __future__ import annotations

import zipfile
from typing import IO
from urllib.parse import unquote

from .epub.archive import EpubArchive
from .epub.archive import open_archive
from .epub.blocks import BlockBuilder
from .epub.metadata import read_metadata
from .epub.models import EpubMetadata
from .epub.models import EpubParseError
from .epub.models import ParsedBook
from .epub.package import read_package
from .epub.toc import build_toc


def parse_epub(file: IO[bytes] | str) -> ParsedBook:
    with open_archive(file) as zip_file:
        archive = EpubArchive(zip_file)
        package = read_package(archive)
        builder = BlockBuilder(archive, package)
        for path in package.spine():
            builder.add_document(path)
        builder.drop_trailing_dividers()

        if not builder.has_text():
            msg = "No readable text was found in the EPUB."
            raise EpubParseError(msg)
        toc = build_toc(archive, package, builder)
        return ParsedBook(builder.blocks, toc, builder.images)


def read_epub_metadata(file: IO[bytes] | str) -> EpubMetadata:
    """Read only the package metadata (fast: the text is not parsed)."""
    with open_archive(file) as zip_file:
        archive = EpubArchive(zip_file)
        return read_metadata(archive, read_package(archive))


def spine_documents(zip_file: zipfile.ZipFile) -> list[str]:
    """Archive paths of the book's (X)HTML documents in reading order."""
    names = {name.lower(): name for name in zip_file.namelist()}
    spine = read_package(EpubArchive(zip_file)).spine()
    # Some EPUBs reference files with different percent-encoding or case
    found = (names.get(path.lower()) or names.get(unquote(path).lower()) for path in spine)
    return [name for name in found if name]
