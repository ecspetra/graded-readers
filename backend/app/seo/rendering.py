from __future__ import annotations

from pathlib import Path
from typing import Any

from jinja2 import Environment
from jinja2 import FileSystemLoader
from jinja2 import StrictUndefined

from app import storage
from app.books.enums import Language
from app.books.enums import Level
from app.books.enums import Tag
from app.config import settings

from . import urls

_templates = Environment(
    loader=FileSystemLoader(Path(__file__).parent / "templates"),
    autoescape=lambda name: not name.endswith(".txt"),
    undefined=StrictUndefined,
    trim_blocks=True,
    lstrip_blocks=True,
)
_templates.globals.update(
    urls=urls,
    media_url=storage.url,
    site_name=settings.project_name,
    language_names={language.value: language.label for language in Language},
    level_names={level.value: level.label for level in Level},
    tag_names={tag.value: tag.label for tag in Tag},
)


def render(template: str, **context: Any) -> str:
    return _templates.get_template(template).render(context)
