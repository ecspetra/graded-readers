"""The built index.html of the frontend, filled in with the metadata and content of a page."""

from __future__ import annotations

import re

import requests

from app.config import settings

TITLE = re.compile(r"<title>.*?</title>", re.DOTALL)
EMPTY_ROOT = '<div id="root"></div>'
TIMEOUT_SECONDS = 3


def load_shell() -> str:
    # Never cached: it names hashed assets, which change with every frontend deploy
    response = requests.get(
        f"{settings.frontend_internal_url}/index.html",
        timeout=TIMEOUT_SECONDS,
    )
    response.raise_for_status()
    response.encoding = "utf-8"
    return response.text


def fill_shell(shell: str, *, head: str, content: str) -> str:
    if not TITLE.search(shell) or EMPTY_ROOT not in shell:
        raise ValueError("index.html of the frontend has no <title> or empty #root")
    with_head = TITLE.sub(lambda _: head, shell, count=1)
    return with_head.replace(EMPTY_ROOT, f'<div id="root">{content}</div>', 1)
