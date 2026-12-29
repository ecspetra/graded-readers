"""Application settings, read from environment variables (and an optional .env file)."""

from __future__ import annotations

from functools import cached_property
from pathlib import Path

from pydantic import model_validator
from pydantic_settings import BaseSettings
from pydantic_settings import SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent

# Values of SECRET_KEY published in this repository: anyone could sign with them
PLACEHOLDER_SECRET_KEYS = {"", "change-me", "change-me-in-production"}
MIN_SECRET_KEY_LENGTH = 32


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # General
    debug: bool = False
    secret_key: str = "change-me-in-production"
    project_name: str = "Graded Readers"

    # Database: DATABASE_URL, or the POSTGRES_* variables of the postgres image
    database_url: str = ""
    postgres_host: str = "postgres"
    postgres_port: int = 5432
    postgres_db: str = "graded_readers"
    postgres_user: str = "graded_readers"
    postgres_password: str = "graded_readers"

    redis_url: str = "redis://redis:6379/0"

    # Uploaded files (books, covers, images of parsed texts)
    media_root: Path = BASE_DIR / "media"
    media_url: str = "/media/"

    # Sessions and CSRF (the frontend runs on the same origin through a proxy)
    session_cookie_name: str = "sessionid"
    session_max_age_seconds: int = 14 * 24 * 60 * 60
    csrf_cookie_name: str = "csrftoken"
    csrf_header_name: str = "X-CSRFToken"
    cookie_secure: bool = False
    cors_origins: list[str] = []

    # Accounts
    frontend_url: str = "http://localhost:5173"
    # Where the API gets the built index.html it fills in for public pages (see app.seo)
    frontend_internal_url: str = "http://frontend"
    allow_registration: bool = True
    email_verification_max_age_seconds: int = 3 * 24 * 60 * 60
    password_reset_max_age_seconds: int = 3 * 24 * 60 * 60

    # Email
    email_host: str = "mailpit"
    email_port: int = 1025
    email_host_user: str = ""
    email_host_password: str = ""
    email_use_tls: bool = False
    email_timeout: int = 5
    default_from_email: str = "Graded Readers <noreply@graded-readers.local>"
    # False: emails are only logged (tests, local runs without a mail server)
    email_enabled: bool = True

    # Celery
    celery_task_always_eager: bool = False
    celery_task_time_limit: int = 5 * 60
    celery_task_soft_time_limit: int = 60

    # Reader: words of body text on every page (the last page may have fewer).
    # Changing it takes effect after re-parsing: python -m app.cli parse-texts --force
    book_page_words: int = 500

    # Graded versions: rewriting books with OpenAI (see books.conversion)
    openai_api_key: str = ""
    # Only for accounts in several organizations: which one the requests are billed to
    openai_organization: str = ""
    openai_model: str = "gpt-5-nano"
    openai_reasoning_effort: str = "minimal"
    openai_max_completion_tokens: int = 6000
    # Seconds without data from the API before a request is given up (and retried)
    openai_request_timeout: float = 120
    # A whole book is converted in one task: far longer than celery_task_time_limit
    graded_version_time_limit: int = 2 * 60 * 60

    # Covers of books without one in the EPUB: Open Library needs no key,
    # Google Books is asked only when the key is set
    google_books_api_key: str = ""
    # Graded versions a user can request for free (there is no payment yet)
    free_conversions_limit: int = 2
    # Conversions the whole server starts in any 24 hours: caps the OpenAI spending
    daily_conversions_limit: int = 10

    @model_validator(mode="after")
    def _require_real_secret_key_over_https(self) -> Settings:
        # COOKIE_SECURE=true means the site is public over HTTPS: a known or short
        # key would let anyone forge sessions and email links
        key = self.secret_key
        weak = key in PLACEHOLDER_SECRET_KEYS or len(key) < MIN_SECRET_KEY_LENGTH
        if self.cookie_secure and weak:
            raise ValueError(
                f"SECRET_KEY must be a random value of at least {MIN_SECRET_KEY_LENGTH} characters "
                "when COOKIE_SECURE=true, for example: "
                'python -c "import secrets; print(secrets.token_urlsafe(50))"'
            )
        return self

    @cached_property
    def sqlalchemy_url(self) -> str:
        url = self.database_url
        if not url:
            return (
                f"postgresql+psycopg://{self.postgres_user}:{self.postgres_password}"
                f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
            )
        for prefix in ("postgres://", "postgresql://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url.removeprefix(prefix)
        return url


settings = Settings()
