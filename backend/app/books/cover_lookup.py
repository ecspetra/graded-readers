"""Finding a cover for a book whose EPUB has none, in public book catalogs.

Providers are asked in order: Open Library (no key needed), then Google Books
(only when GOOGLE_BOOKS_API_KEY is set). Each looks the book up by ISBN first,
then by title and author.

Free of the database so it can be tested on its own.
"""

from __future__ import annotations

import io
import logging
import re
from dataclasses import dataclass
from dataclasses import field

import requests
from PIL import Image

from app.config import settings

logger = logging.getLogger(__name__)

REQUEST_TIMEOUT_SECONDS = 10
MAX_COVER_BYTES = 5 * 1024 * 1024
# Placeholder or broken images are tiny: a real cover is larger in both sides
MIN_COVER_SIDE_PX = 50
IMAGE_EXTENSIONS = {"JPEG": "jpg", "PNG": "png", "GIF": "gif", "WEBP": "webp"}

OPEN_LIBRARY_COVER_BY_ISBN = "https://covers.openlibrary.org/b/isbn/{isbn}-L.jpg"
OPEN_LIBRARY_COVER_BY_ID = "https://covers.openlibrary.org/b/id/{cover_id}-L.jpg"
OPEN_LIBRARY_SEARCH = "https://openlibrary.org/search.json"

GOOGLE_BOOKS_SEARCH = "https://www.googleapis.com/books/v1/volumes"
# Largest first
GOOGLE_IMAGE_SIZES = (
    "extraLarge",
    "large",
    "medium",
    "small",
    "thumbnail",
    "smallThumbnail",
)
# Google's cover links take a zoom param independent of the size key: the
# default thumbnails use a tiny one, 3 gives a cover-sized image (~575x884)
GOOGLE_PREFERRED_ZOOM = 3
ZOOM_PARAM = re.compile(r"([?&])zoom=\d+")


@dataclass
class CoverQuery:
    title: str
    authors: list[str] = field(default_factory=list)
    isbn: str | None = None

    @property
    def first_author(self) -> str | None:
        return self.authors[0] if self.authors else None


@dataclass
class Cover:
    data: bytes
    extension: str


def _get(url: str, params: dict | None = None) -> requests.Response | None:
    response = requests.get(url, params=params, timeout=REQUEST_TIMEOUT_SECONDS)
    return response if response.ok else None


def _download_image(url: str, params: dict | None = None) -> Cover | None:
    """Download and check the image: catalogs answer with HTML or placeholders too."""
    response = _get(url, params)
    if response is None or len(response.content) > MAX_COVER_BYTES:
        return None
    try:
        with Image.open(io.BytesIO(response.content)) as image:
            image_format = image.format or ""
            width, height = image.size
    except OSError:
        # Not an image (UnidentifiedImageError is an OSError)
        return None
    extension = IMAGE_EXTENSIONS.get(image_format)
    if extension is None or min(width, height) < MIN_COVER_SIDE_PX:
        return None
    return Cover(data=response.content, extension=extension)


def _open_library(query: CoverQuery) -> Cover | None:
    if query.isbn:
        # default=false: 404 instead of a blank placeholder when there's no cover
        cover = _download_image(
            OPEN_LIBRARY_COVER_BY_ISBN.format(isbn=query.isbn),
            {"default": "false"},
        )
        if cover:
            return cover

    params = {"title": query.title, "limit": 1, "fields": "cover_i"}
    if query.first_author:
        params["author"] = query.first_author
    response = _get(OPEN_LIBRARY_SEARCH, params)
    docs = response.json().get("docs", []) if response else []
    cover_id = docs[0].get("cover_i") if docs else None
    if not cover_id:
        return None
    return _download_image(OPEN_LIBRARY_COVER_BY_ID.format(cover_id=cover_id))


def _with_preferred_zoom(url: str) -> str:
    if ZOOM_PARAM.search(url):
        return ZOOM_PARAM.sub(rf"\g<1>zoom={GOOGLE_PREFERRED_ZOOM}", url)
    separator = "&" if "?" in url else "?"
    return f"{url}{separator}zoom={GOOGLE_PREFERRED_ZOOM}"


def _google_books_search(search: str) -> Cover | None:
    response = _get(
        GOOGLE_BOOKS_SEARCH,
        {"q": search, "key": settings.google_books_api_key, "maxResults": 1},
    )
    items = response.json().get("items", []) if response else []
    links = items[0].get("volumeInfo", {}).get("imageLinks", {}) if items else {}
    url = next((links[size] for size in GOOGLE_IMAGE_SIZES if links.get(size)), None)
    if not url:
        return None
    # Google returns http:// links; the same URLs work over https
    return _download_image(_with_preferred_zoom(url.replace("http://", "https://", 1)))


def _google_books(query: CoverQuery) -> Cover | None:
    if not settings.google_books_api_key:
        return None
    if query.isbn:
        cover = _google_books_search(f"isbn:{query.isbn}")
        if cover:
            return cover
    search = f"intitle:{query.title}"
    if query.first_author:
        search += f"+inauthor:{query.first_author}"
    return _google_books_search(search)


PROVIDERS = (_open_library, _google_books)


def find_cover(query: CoverQuery) -> Cover | None:
    """Return the first cover a provider finds; a failing provider is skipped."""
    if not query.title and not query.isbn:
        return None
    for provider in PROVIDERS:
        try:
            cover = provider(query)
        except requests.RequestException, ValueError:
            # Network error or a malformed JSON answer
            logger.warning(
                "Cover lookup via %s failed",
                provider.__name__,
                exc_info=True,
            )
            continue
        if cover:
            return cover
    return None
