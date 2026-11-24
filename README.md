# Graded Readers (FastAPI + Docker)

Чтение книг на иностранном языке с адаптацией текста под уровень CEFR (A1–C2).
Это переписанная версия проекта `graded_readers` (Django) на **FastAPI**, которая целиком
запускается в **Docker**. Фронтенд (React + Vite) тот же. Изменился только адрес
API авторизации: `/api/auth` вместо `/_allauth/browser/v1`.

## Быстрый старт

```bash
cp .env.example .env          # заполнить OPENAI_API_KEY и т.д.
docker compose up --build
```

| Адрес | Что там |
|---|---|
| http://localhost:8080 | сайт (React, раздаётся nginx, который проксирует `/api`, `/admin`, `/media`) |
| http://localhost:8000/api/docs/ | Swagger-документация API |
| http://localhost:8000/admin | админка (только для staff) |
| http://localhost:8025 | Mailpit: письма подтверждения email и сброса пароля |

Порты меняются в `.env` (`API_PORT`, `FRONTEND_PORT`, `MAILPIT_PORT`). Например, если
старый Django-проект ещё запущен и занимает 8000 и 8025:
`API_PORT=8001 MAILPIT_PORT=8026 docker compose up --build`.

Первый администратор и книги каталога:

```bash
docker compose exec api python -m app.cli create-superuser --email you@example.com
docker compose exec api python -m app.cli import-book /path/in/container/book.epub
```

## Перенос книг из Django-версии

Команда копирует книги, версии, разобранные тексты и файлы из базы старого проекта.
ID сохраняются, поэтому повторный запуск пропускает уже перенесённое. Владельцы книг
переносятся вместе с аккаунтами (их старые пароли продолжают работать).

```bash
docker compose run --rm --no-deps \
  -e SOURCE_DATABASE_URL=postgresql://USER:PASSWORD@host.docker.internal:5432/graded_readers \
  -v /path/to/graded_readers/graded_readers/media:/import/media:ro \
  api python -m app.cli import-django --source-media /import/media [--dry-run]
```

## Разработка

```bash
# API перезапускается при изменении кода, воркер видит смонтированный код
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Фронтенд с hot reload на хосте (проксирует /api, /media, /admin на localhost:8000)
cd frontend && npm install && npm run dev      # http://localhost:5173

# Тесты (212 штук, настоящий PostgreSQL)
docker compose run --rm api pytest
docker compose run --rm api ruff check app tests
```

Без Docker: `cd backend && uv sync` и задать `DATABASE_URL`/`TEST_DATABASE_URL`
(переменные описаны в `backend/app/config.py`).

## Сервисы `docker-compose.yml`

- **api**: FastAPI (uvicorn). При старте применяет миграции Alembic.
- **worker**: Celery. Разбирает EPUB в текст для читалки, конвертирует книги через
  OpenAI, ищет обложки (Open Library / Google Books), отправляет письма.
- **frontend**: собранный React и nginx.
- **postgres**, **redis**, **mailpit**.

Загруженные файлы лежат в томе `media`, общем для api и worker.

## Структура бэкенда

```
backend/
  app/
    main.py            приложение, роутеры, раздача /media
    config.py          настройки из переменных окружения
    models.py          таблицы SQLAlchemy
    db.py              сессии и after_commit (аналог transaction.on_commit)
    auth/              сессии в cookie + CSRF, регистрация, вход, пароли
    users/router.py    /api/users/me/
    books/
      router.py        /api/books/, /api/graded-versions/
      content_router.py  тексты для читалки (страницы, блоки, ETag)
      services.py      загрузка книги, лимиты конвертаций, удаление с файлами
      content.py       EPUB -> блоки и страницы
      conversion/      адаптация текста через OpenAI
      tasks.py         задачи Celery
      epub_parser.py, paginator.py, level_detection.py, cover_lookup.py
    vocabulary/router.py  /api/vocabulary/
    admin.py           sqladmin
    cli.py             create-superuser, import-book, parse-texts
  alembic/             миграции
  tests/
```

## Что поменялось по сравнению с Django-версией

| Было (Django) | Стало |
|---|---|
| Django ORM + миграции | SQLAlchemy 2 + Alembic |
| DRF ViewSets/serializers | роутеры FastAPI. Ответы и ошибки в прежнем формате DRF, фронтенд их понимает без изменений |
| django-allauth headless | свой модуль `app/auth`: тот же формат ответов, сессия в HttpOnly-cookie, CSRF по схеме double-submit (`csrftoken` + `X-CSRFToken`), подписанные ключи в письмах |
| Django admin | sqladmin на `/admin`. Каталожные книги добавляются через `python -m app.cli import-book` |
| `manage.py parse_book_texts` | `python -m app.cli parse-texts [--force] [--sync]` |
| сигналы post_delete для файлов | файлы удаляются явно после коммита (`services.delete_*`) |
| Django cache (locmem) для ответов OpenAI | Redis (`app/cache.py`) |

Хэши паролей Django (`argon2$...`) принимаются при входе и сразу перехешируются.
Поэтому пользователей из старой базы можно перенести вместе с паролями (сам перенос
данных в этот проект не входит).
