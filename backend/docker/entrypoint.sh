#!/bin/sh
# Wait until PostgreSQL accepts connections, then run the command.
set -e

python - <<'PY'
import sys
import time

import psycopg

from app.config import settings

url = settings.sqlalchemy_url.replace("postgresql+psycopg://", "postgresql://", 1)
for attempt in range(60):
    try:
        psycopg.connect(url, connect_timeout=2).close()
        break
    except psycopg.OperationalError:
        if attempt == 0:
            print("Waiting for PostgreSQL...", file=sys.stderr)
        time.sleep(1)
else:
    sys.exit("PostgreSQL is not available")
PY

exec "$@"
