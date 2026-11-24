#!/bin/sh
set -e
exec celery -A app.celery_app worker --loglevel=INFO --concurrency="${CELERY_CONCURRENCY:-2}"
