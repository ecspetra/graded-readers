"""Database engine, sessions and the "run after commit" hook.

`after_commit(session, callback)` plays the role of Django's
transaction.on_commit: Celery tasks are queued only once the rows they read
are committed, and files of deleted rows are removed only if the delete wasn't
rolled back.
"""

from __future__ import annotations

import logging
from collections.abc import Callable
from collections.abc import Iterator

from sqlalchemy import MetaData
from sqlalchemy import create_engine
from sqlalchemy import event
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Session
from sqlalchemy.orm import sessionmaker

from .config import settings

logger = logging.getLogger(__name__)

NAMING_CONVENTION = {
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


engine = create_engine(settings.sqlalchemy_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)

_CALLBACKS_KEY = "after_commit_callbacks"


def after_commit(session: Session, callback: Callable[[], object]) -> None:
    """Run callback once the session's current transaction commits (dropped on rollback)."""
    session.info.setdefault(_CALLBACKS_KEY, []).append(callback)


@event.listens_for(Session, "after_commit")
def _run_after_commit(session: Session) -> None:
    callbacks = session.info.pop(_CALLBACKS_KEY, [])
    for callback in callbacks:
        try:
            callback()
        except Exception:
            logger.exception("after_commit callback failed")


@event.listens_for(Session, "after_rollback")
def _drop_after_rollback(session: Session) -> None:
    session.info.pop(_CALLBACKS_KEY, None)


def get_db() -> Iterator[Session]:
    """FastAPI dependency: one session per request, committed by the endpoints."""
    with SessionLocal() as session:
        yield session
