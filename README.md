# Graded Readers

Read books in a foreign language with the text adapted to your level, from CEFR A1 to C2.

Graded Readers lets you upload an EPUB, read it in the browser and generate "graded" versions
of the book rewritten for a chosen CEFR level with the OpenAI API. Words you look up can be
saved to a personal vocabulary list.

The backend is built with **FastAPI**, the frontend with **React**, and the whole app runs in
**Docker**.

## Features

- EPUB upload and parsing into paginated, readable text
- Automatic CEFR level detection
- Graded versions of a book generated with OpenAI, with free and daily conversion limits
- Cover lookup via Open Library and Google Books
- Personal vocabulary list
- Email/password accounts with email confirmation and password reset
- Admin panel for staff users

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Python 3.14, FastAPI, SQLAlchemy 2, Alembic, Pydantic Settings |
| Background jobs | Celery + Redis |
| Database | PostgreSQL 17 |
| Frontend | React 19, TypeScript, Vite, served by nginx |
| Admin | sqladmin |
| Local email | Mailpit |
| Tooling | uv, pytest, ruff, Docker Compose |

## Getting started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose v2
- An [OpenAI API key](https://platform.openai.com/api-keys), required for graded versions

### Installation

```bash
git clone https://github.com/ecspetra/graded-readers.git
cd graded-readers
cp .env.example .env    # then fill in OPENAI_API_KEY and the other values
docker compose up --build
```

Once the containers are up:

| URL | Description |
|---|---|
| http://localhost:8080 | The web app (nginx proxies `/api`, `/admin` and `/media` to the API) |
| http://localhost:8000/api/docs/ | Interactive API documentation (Swagger UI) |
| http://localhost:8000/admin | Admin panel (staff users only) |
| http://localhost:8025 | Mailpit inbox for confirmation and password reset emails |

### First admin user and catalog books

```bash
docker compose exec api python -m app.cli create-superuser --email you@example.com
docker compose exec api python -m app.cli import-book /path/in/container/book.epub --levels A2 B1
docker compose exec api python -m app.cli convert-book "Book title" --levels A2 B1 B2
```

Without `--levels`, `import-book` adds only the original text. Running it again is safe: a book
that is already in the catalog is not added twice, and only missing or failed levels are queued.
`convert-book` does the same for a book that is already there, by its title. Both skip levels that
are not easier than the original. Levels use OpenAI credit.

## Configuration

All settings are read from environment variables. `docker compose` loads them from `.env`.
See [`.env.example`](.env.example) for the full list and
[`backend/app/config.py`](backend/app/config.py) for defaults.

| Variable | Description | Default |
|---|---|---|
| `SECRET_KEY` | Signs sessions and email links. Use a long random value in production: with `COOKIE_SECURE=true` the app refuses to start with a placeholder or a key shorter than 32 characters | `change-me-in-production` |
| `COOKIE_SECURE` | Set to `true` when the site is served over HTTPS | `false` |
| `FRONTEND_URL` | Public site address used in email links, canonical URLs and the sitemap | `http://localhost:8080` |
| `OPENAI_API_KEY` | OpenAI API key for graded versions | |
| `OPENAI_MODEL` | Model used for text adaptation | `gpt-5-nano` |
| `GOOGLE_BOOKS_API_KEY` | Optional, improves cover lookup | |
| `FREE_CONVERSIONS_LIMIT` | Graded versions a user can create for free | `2` |
| `DAILY_CONVERSIONS_LIMIT` | Graded versions a user can create per day | `10` |
| `BOOK_PAGE_WORDS` | Words per reader page | `500` |
| `API_PORT`, `FRONTEND_PORT`, `MAILPIT_PORT` | Host ports | `8000`, `8080`, `8025` |

If the default ports are taken, override them, for example:
`API_PORT=8001 MAILPIT_PORT=8026 docker compose up --build`.

## Development

```bash
# API with auto-reload; the worker uses the mounted source code
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Frontend with hot reload on the host (proxies /api, /media and /admin to localhost:8000)
cd frontend
npm install
npm run dev    # http://localhost:5173
```

### Tests and linting

Tests run against a real PostgreSQL database, which the test suite creates automatically.

```bash
docker compose run --rm api pytest
docker compose run --rm api ruff check app tests
```

### Running without Docker

```bash
cd backend
uv sync
```

Then set `DATABASE_URL` and `TEST_DATABASE_URL` (see `backend/app/config.py`), and make
sure PostgreSQL and Redis are available.

## Architecture

Services defined in `docker-compose.yml`:

- **api**: FastAPI app served by uvicorn. Applies Alembic migrations on startup.
- **worker**: Celery worker. Parses EPUBs into reader text, runs OpenAI conversions,
  looks up covers and sends emails.
- **frontend**: production React build served by nginx.
- **postgres**, **redis**, **mailpit**: supporting services.

nginx sends the public pages (`/`, `/about`, `/books...`) to the API, which adds their metadata and
content to the built `index.html`, so crawlers don't need JavaScript. React then takes over. The
Vite dev server skips this step.

Uploaded files are stored in the `media` volume, shared by `api` and `worker`.

### Project structure

```
backend/
  app/
    main.py              app setup, routers, /media
    config.py            settings from environment variables
    models.py            SQLAlchemy models
    db.py                sessions and after-commit hooks
    auth/                cookie sessions + CSRF, sign-up, login, passwords
    users/router.py      /api/users/me/
    books/
      router.py          /api/books/, /api/graded-versions/
      catalog.py         public catalog: duplicates, titles, levels to make
      library.py         library sections and filters
      reading_state.py   favorite, finished, reading progress
      content_router.py  reader content (pages, blocks, ETag)
      services.py        upload, conversion limits, deletion with files
      content.py         EPUB -> blocks and pages
      book_level.py      CEFR level of the original text
      conversion/        text adaptation with OpenAI
      tasks.py           Celery tasks
      epub/              the parts of the EPUB parser
      epub_parser.py, paginator.py, level_detection.py, cover_lookup.py
    vocabulary/router.py /api/vocabulary/
    seo/                 HTML of public pages for crawlers, robots.txt, sitemap.xml, llms.txt
    admin.py             sqladmin views
    cli.py               create-superuser, import-book, convert-book, parse-texts
  alembic/               database migrations
  tests/
frontend/                React + Vite app
```

## Contributing

Contributions are welcome. Please open an issue to discuss larger changes first, and make
sure `pytest` and `ruff check` pass before submitting a pull request.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
Book cover credits are listed in [COVER_CREDITS.md](COVER_CREDITS.md).
