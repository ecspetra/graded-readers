"""Reading files from the EPUB's ZIP archive."""

from __future__ import annotations

import posixpath
import zipfile
from typing import IO
from urllib.parse import unquote

from lxml import etree

from .models import EpubParseError


def open_archive(file: IO[bytes] | str) -> zipfile.ZipFile:
    try:
        return zipfile.ZipFile(file)
    except (zipfile.BadZipFile, OSError) as error:
        msg = "The file is not a valid EPUB (ZIP) archive."
        raise EpubParseError(msg) from error


def resolve_href(base_path: str, href: str) -> str:
    """Archive path of a link found in the file at base_path."""
    path = unquote(href.split("#", 1)[0])
    return posixpath.normpath(posixpath.join(posixpath.dirname(base_path), path))


class EpubArchive:
    def __init__(self, archive: zipfile.ZipFile) -> None:
        self.archive = archive
        self.names = set(archive.namelist())

    def read(self, path: str) -> bytes | None:
        name = path if path in self.names else self._find_similar_name(path)
        return self.archive.read(name) if name else None

    def _find_similar_name(self, path: str) -> str | None:
        """Some EPUBs reference files with different percent-encoding or case."""
        wanted = unquote(path).lower()
        return next((name for name in self.names if name.lower() == wanted), None)

    def read_xml(self, path: str) -> etree._Element | None:
        content = self.read(path)
        if content is None:
            return None
        parser = etree.XMLParser(recover=True, resolve_entities=False, no_network=True)
        try:
            return etree.fromstring(content, parser)
        except etree.XMLSyntaxError:
            return None
