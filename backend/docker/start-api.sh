#!/bin/sh
set -e
alembic upgrade head
if [ "${RELOAD:-0}" = "1" ]; then
    exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
fi
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers \
    --forwarded-allow-ips='*' --workers "${WEB_CONCURRENCY:-2}"
