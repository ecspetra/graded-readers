FROM ghcr.io/astral-sh/uv:python3.14-bookworm-slim

# DEV=1 also installs pytest and ruff (docker compose sets it for local use)
ARG DEV=0

ENV PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=0 \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH" \
    MEDIA_ROOT=/app/media \
    TIKTOKEN_CACHE_DIR=/opt/tiktoken

WORKDIR /app

# Dependencies first: cached until pyproject.toml / uv.lock change
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    if [ "$DEV" = "1" ]; then uv sync --frozen; else uv sync --frozen --no-dev; fi

# The tokenizer of the OpenAI models is downloaded once, at build time
RUN python -c "import tiktoken; tiktoken.get_encoding('o200k_base')"

COPY . .

RUN useradd --create-home --uid 1000 app \
    && mkdir -p /app/media \
    && chown -R app:app /app/media /opt/tiktoken \
    && chmod +x docker/entrypoint.sh docker/start-api.sh docker/start-worker.sh

USER app

EXPOSE 8000
ENTRYPOINT ["/app/docker/entrypoint.sh"]
CMD ["/app/docker/start-api.sh"]
