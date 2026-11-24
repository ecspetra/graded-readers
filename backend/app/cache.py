"""A small JSON cache in Redis. Never fails the caller: without Redis nothing is cached."""

from __future__ import annotations

import json
import logging
from functools import cache
from typing import Any

import redis

from .config import settings

logger = logging.getLogger(__name__)


@cache
def _client() -> redis.Redis:
    return redis.Redis.from_url(settings.redis_url, socket_timeout=2, socket_connect_timeout=2)


def get(key: str) -> Any | None:
    try:
        raw = _client().get(key)
    except redis.RedisError:
        logger.warning("Cache read failed", exc_info=True)
        return None
    return None if raw is None else json.loads(raw)


def set(key: str, value: Any, timeout: int) -> None:
    try:
        _client().set(key, json.dumps(value), ex=timeout)
    except redis.RedisError:
        logger.warning("Cache write failed", exc_info=True)
