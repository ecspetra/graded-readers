"""Celery: book parsing, conversions with OpenAI, cover lookups and emails run here.

Start a worker with:  celery -A app.celery_app worker -l info
"""

from __future__ import annotations

import ssl

from celery import Celery

from .config import settings

celery = Celery(
    "graded_readers",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=["app.books.tasks", "app.emails"],
)

_ssl = {"ssl_cert_reqs": ssl.CERT_NONE} if settings.redis_url.startswith("rediss://") else None

celery.conf.update(
    broker_use_ssl=_ssl,
    redis_backend_use_ssl=_ssl,
    accept_content=["json"],
    task_serializer="json",
    result_serializer="json",
    result_extended=True,
    result_backend_always_retry=True,
    result_backend_max_retries=10,
    task_time_limit=settings.celery_task_time_limit,
    task_soft_time_limit=settings.celery_task_soft_time_limit,
    task_always_eager=settings.celery_task_always_eager,
    task_eager_propagates=True,
    worker_send_task_events=True,
    task_send_sent_event=True,
    worker_hijack_root_logger=False,
    broker_connection_retry_on_startup=True,
)
