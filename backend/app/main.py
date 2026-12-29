"""The FastAPI application.

uvicorn app.main:app --reload
"""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import errors
from .admin import setup_admin
from .auth.deps import CSRFMiddleware
from .auth.router import router as auth_router
from .books.content_router import router as content_router
from .books.router import router as books_router
from .config import settings
from .seo.router import router as seo_router
from .users.router import router as users_router
from .vocabulary.router import router as vocabulary_router

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(asctime)s %(name)s %(message)s",
)


def create_app() -> FastAPI:
    app = FastAPI(
        title="Graded Readers API",
        description="Documentation of API endpoints of Graded Readers",
        version="2.0.0",
        docs_url="/api/docs/",
        redoc_url=None,
        openapi_url="/api/schema/",
        # The frontend uses URLs with a trailing slash, as DRF did
        redirect_slashes=True,
    )
    errors.install(app)

    app.add_middleware(CSRFMiddleware)
    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    app.include_router(auth_router)
    app.include_router(users_router)
    # The reader endpoints first: /api/books/{id}/content/... is more specific
    app.include_router(content_router)
    app.include_router(books_router)
    app.include_router(vocabulary_router)
    app.include_router(seo_router)

    @app.get("/api/health/", include_in_schema=False)
    def health() -> dict[str, str]:
        return {"status": "ok"}

    settings.media_root.mkdir(parents=True, exist_ok=True)
    app.mount(
        settings.media_url.rstrip("/"),
        StaticFiles(directory=settings.media_root),
        name="media",
    )
    setup_admin(app)
    return app


app = create_app()
