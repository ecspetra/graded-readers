"""Media storage on the local file system (a Docker volume in production).

Files are referenced in the database by their name relative to MEDIA_ROOT,
like Django's FileField, and served under MEDIA_URL.
"""

from __future__ import annotations

import posixpath
import secrets
import shutil
from pathlib import Path
from typing import IO

from .config import settings


def _path(name: str) -> Path:
    root = settings.media_root.resolve()
    path = (root / name).resolve()
    if root != path and root not in path.parents:
        msg = f"{name!r} is outside of the media root"
        raise ValueError(msg)
    return path


def path(name: str) -> Path:
    return _path(name)


def exists(name: str) -> bool:
    return bool(name) and _path(name).exists()


def _available_name(name: str) -> str:
    """Like Django: a name that is taken gets a random suffix."""
    if not _path(name).exists():
        return name
    directory, filename = posixpath.split(name)
    stem, extension = posixpath.splitext(filename)
    while True:
        candidate = posixpath.join(directory, f"{stem}_{secrets.token_hex(4)}{extension}")
        if not _path(candidate).exists():
            return candidate


def save(name: str, content: bytes | IO[bytes]) -> str:
    """Store content under name (or a free variant of it); return the stored name."""
    name = _available_name(name)
    target = _path(name)
    target.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(content, bytes):
        target.write_bytes(content)
    else:
        with target.open("wb") as file:
            shutil.copyfileobj(content, file)
    return name


def open_file(name: str) -> IO[bytes]:
    return _path(name).open("rb")


def read(name: str) -> bytes:
    return _path(name).read_bytes()


def delete(name: str) -> None:
    if name:
        _path(name).unlink(missing_ok=True)


def delete_dir(directory: str) -> None:
    """Delete a directory of the storage with everything inside it."""
    shutil.rmtree(_path(directory), ignore_errors=True)


def list_files(directory: str) -> list[str]:
    target = _path(directory)
    if not target.is_dir():
        return []
    return [item.name for item in target.iterdir() if item.is_file()]


def url(name: str | None) -> str | None:
    if not name:
        return None
    return f"{settings.media_url.rstrip('/')}/{name}"
