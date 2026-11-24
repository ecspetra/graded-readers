"""Database tables: users and their sessions, books, parsed texts, vocabulary."""

from __future__ import annotations

import datetime
import uuid

from sqlalchemy import BigInteger
from sqlalchemy import Boolean
from sqlalchemy import CheckConstraint
from sqlalchemy import Date
from sqlalchemy import DateTime
from sqlalchemy import Float
from sqlalchemy import ForeignKey
from sqlalchemy import Index
from sqlalchemy import Integer
from sqlalchemy import SmallInteger
from sqlalchemy import String
from sqlalchemy import Text
from sqlalchemy import UniqueConstraint
from sqlalchemy import func
from sqlalchemy import text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.mutable import MutableDict
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

from .books.enums import ConversionStatus
from .config import settings
from .db import Base


def utcnow() -> datetime.datetime:
    return datetime.datetime.now(datetime.UTC)


class TimestampMixin:
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        onupdate=utcnow,
        server_default=func.now(),
    )


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    # argon2 hash; "" or "!..." means the account has no usable password
    password: Mapped[str] = mapped_column(String(255), default="")
    first_name: Mapped[str] = mapped_column(String(150), default="")
    last_name: Mapped[str] = mapped_column(String(150), default="")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_staff: Mapped[bool] = mapped_column(Boolean, default=False)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=False)
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    # Graded versions this user has requested. Never decreases (deleting a book
    # does not refund a conversion), so it can't be reset to get around the limit
    conversions_used: Mapped[int] = mapped_column(Integer, default=0)
    date_joined: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        server_default=func.now(),
    )
    last_login: Mapped[datetime.datetime | None] = mapped_column(DateTime(timezone=True))

    sessions: Mapped[list[UserSession]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    __table_args__ = (CheckConstraint("conversions_used >= 0", name="conversions_used_positive"),)

    def __str__(self) -> str:
        return self.email

    @property
    def conversions_limit(self) -> int:
        return settings.free_conversions_limit

    @property
    def conversions_left(self) -> int:
        return max(self.conversions_limit - self.conversions_used, 0)

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def has_usable_password(self) -> bool:
        return bool(self.password) and not self.password.startswith("!")


class UserSession(Base):
    """A signed-in browser: the cookie holds the key, the table its SHA-256."""

    __tablename__ = "user_sessions"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    key_hash: Mapped[str] = mapped_column(String(64), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    expires_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), index=True)

    user: Mapped[User] = relationship(back_populates="sessions", lazy="joined")


class Book(TimestampMixin, Base):
    __tablename__ = "books"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text, default="")
    language: Mapped[str] = mapped_column(String(7), index=True)
    # CEFR level of the original text, detected when the text is parsed
    # (see level_detection). Empty until then or if there is too little text
    level: Mapped[str] = mapped_column(String(2), default="")
    publisher: Mapped[str] = mapped_column(String(255), default="")
    publish_date: Mapped[datetime.date | None] = mapped_column(Date)
    copyright: Mapped[str] = mapped_column(String(255), default="")
    tags: Mapped[list[str]] = mapped_column(
        MutableList.as_mutable(ARRAY(String(30))),
        default=list,
        server_default="{}",
    )
    authors: Mapped[list[str]] = mapped_column(
        MutableList.as_mutable(ARRAY(String(255))),
        default=list,
        server_default="{}",
    )
    isbn: Mapped[str | None] = mapped_column(String(13))
    # Names in media storage
    original_file: Mapped[str] = mapped_column(String(255), default="")
    cover: Mapped[str] = mapped_column(String(255), default="")

    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )
    user: Mapped[User | None] = relationship()

    graded_versions: Mapped[list[GradedVersion]] = relationship(
        back_populates="book",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="(GradedVersion.language, GradedVersion.level)",
    )
    content: Mapped[BookContent | None] = relationship(
        back_populates="book",
        cascade="all, delete-orphan",
        passive_deletes=True,
        uselist=False,
    )

    __table_args__ = (
        # The same edition only once on a user's shelf and once in the catalog
        Index(
            "unique_book_isbn_per_user",
            "user_id",
            "isbn",
            unique=True,
            postgresql_where=text("isbn <> ''"),
        ),
        Index(
            "unique_public_book_isbn",
            "isbn",
            unique=True,
            postgresql_where=text("user_id IS NULL AND isbn <> ''"),
        ),
        CheckConstraint(r"isbn ~ '^(\d{9}[\dX]|\d{13})$'", name="isbn_format"),
        Index("ix_books_created_at", "created_at"),
    )

    def __str__(self) -> str:
        return self.title


class GradedVersion(TimestampMixin, Base):
    __tablename__ = "graded_versions"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    level: Mapped[str] = mapped_column(String(2), index=True)
    language: Mapped[str] = mapped_column(String(7), index=True)
    status: Mapped[str] = mapped_column(
        String(20),
        default=ConversionStatus.PENDING,
        index=True,
    )
    progress: Mapped[int] = mapped_column(SmallInteger, default=0)
    # Last time a conversion was requested (new or retried after a failure):
    # the server-wide daily limit counts these
    requested_at: Mapped[datetime.datetime | None] = mapped_column(
        DateTime(timezone=True),
        index=True,
    )
    file: Mapped[str] = mapped_column(String(255), default="")

    book_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("books.id", ondelete="CASCADE"),
        index=True,
    )
    book: Mapped[Book] = relationship(back_populates="graded_versions")
    content: Mapped[BookContent | None] = relationship(
        back_populates="graded_version",
        cascade="all, delete-orphan",
        passive_deletes=True,
        uselist=False,
    )

    __table_args__ = (
        UniqueConstraint("book_id", "language", "level", name="unique_graded_version"),
        CheckConstraint("progress BETWEEN 0 AND 100", name="progress_percent"),
    )

    def __str__(self) -> str:
        # Only own columns: the admin renders rows after their session is closed
        return f"{self.language} {self.level} ({self.status})"


class BookContent(TimestampMixin, Base):
    """Parsed, reader-ready text of one EPUB: the book's original or one graded version.

    The text itself lives in BookTextBlock rows (a flat, ordered stream of blocks),
    so it works the same for any EPUB structure; chapters are only an optional TOC
    pointing at block indexes. Pages are the same text cut into N words each.
    """

    __tablename__ = "book_contents"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    # Exactly one of these is set (see the check constraint below)
    book_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("books.id", ondelete="CASCADE"),
        unique=True,
    )
    graded_version_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("graded_versions.id", ondelete="CASCADE"),
        unique=True,
    )
    status: Mapped[str] = mapped_column(String(20), default=ConversionStatus.PENDING, index=True)
    error: Mapped[str] = mapped_column(Text, default="")
    source_hash: Mapped[str] = mapped_column(String(64), default="")
    total_blocks: Mapped[int] = mapped_column(Integer, default=0)
    total_length: Mapped[int] = mapped_column(BigInteger, default=0)
    total_pages: Mapped[int] = mapped_column(Integer, default=0)
    total_words: Mapped[int] = mapped_column(Integer, default=0)
    # settings.book_page_words at parse time: pages are rebuilt when it changes
    words_per_page: Mapped[int] = mapped_column(Integer, default=0)
    # [{"title": str, "level": int, "block_index": int, "page": int}, ...]
    toc: Mapped[list[dict]] = mapped_column(JSONB, default=list, server_default="[]")
    parsed_at: Mapped[datetime.datetime | None] = mapped_column(DateTime(timezone=True))

    book: Mapped[Book | None] = relationship(back_populates="content")
    graded_version: Mapped[GradedVersion | None] = relationship(back_populates="content")

    __table_args__ = (
        CheckConstraint(
            "(book_id IS NOT NULL AND graded_version_id IS NULL)"
            " OR (book_id IS NULL AND graded_version_id IS NOT NULL)",
            name="book_content_single_source",
        ),
    )

    def __str__(self) -> str:
        source = "graded version" if self.graded_version_id else "original"
        return f"Text of the {source} ({self.status})"

    @property
    def owner_book(self) -> Book:
        return self.book if self.book_id else self.graded_version.book

    @property
    def source_file(self) -> str:
        return self.book.original_file if self.book_id else self.graded_version.file


class BookTextBlock(Base):
    __tablename__ = "book_text_blocks"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    content_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("book_contents.id", ondelete="CASCADE"),
    )
    index: Mapped[int] = mapped_column(Integer)
    type: Mapped[str] = mapped_column(String(10))
    clean_html: Mapped[str] = mapped_column(Text)
    text_length: Mapped[int] = mapped_column(Integer, default=0)
    # Sum of text_length of all blocks before this one: reading progress in O(1)
    previous_text_length: Mapped[int] = mapped_column(BigInteger, default=0)

    __table_args__ = (UniqueConstraint("content_id", "index", name="unique_block_index"),)


class BookTextPage(Base):
    """A reader page: exactly BookContent.words_per_page words (the last may have fewer)."""

    __tablename__ = "book_text_pages"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    content_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("book_contents.id", ondelete="CASCADE"),
    )
    number: Mapped[int] = mapped_column(Integer)
    html: Mapped[str] = mapped_column(Text)
    word_count: Mapped[int] = mapped_column(Integer, default=0)

    __table_args__ = (UniqueConstraint("content_id", "number", name="unique_page_number"),)


class ReadingState(TimestampMixin, Base):
    """One user's relation to one book: favorite, finished, reading progress.

    "Currently reading" = has been opened (last_read_at) and is not finished.
    """

    __tablename__ = "reading_states"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    book_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("books.id", ondelete="CASCADE"),
        index=True,
    )
    is_favorite: Mapped[bool] = mapped_column(Boolean, default=False)
    # Share of the text read, 0..1
    progress: Mapped[float] = mapped_column(Float, default=0)
    # Progress of each text the user has opened: {"original" | version id: 0..1}.
    # `progress` above is the one of the text read last
    source_progress: Mapped[dict[str, float]] = mapped_column(
        MutableDict.as_mutable(JSONB),
        default=dict,
        server_default="{}",
    )
    last_read_at: Mapped[datetime.datetime | None] = mapped_column(DateTime(timezone=True))
    finished_at: Mapped[datetime.datetime | None] = mapped_column(DateTime(timezone=True))

    user: Mapped[User] = relationship()
    book: Mapped[Book] = relationship()

    __table_args__ = (
        UniqueConstraint("user_id", "book_id", name="unique_reading_state"),
        CheckConstraint("progress BETWEEN 0 AND 1", name="progress_share"),
    )


class VocabularyItem(Base):
    __tablename__ = "vocabulary_items"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    word: Mapped[str] = mapped_column(String(255))
    usage_example: Mapped[str] = mapped_column(Text, default="")
    language: Mapped[str] = mapped_column(String(7), index=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        server_default=func.now(),
    )
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    book_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("books.id", ondelete="SET NULL"),
        index=True,
    )

    user: Mapped[User] = relationship()
    book: Mapped[Book | None] = relationship()

    __table_args__ = (
        # Case-insensitive: "Casa" and "casa" are the same word
        Index(
            "unique_word_per_user",
            text("lower(word)"),
            "user_id",
            "language",
            unique=True,
        ),
    )

    def __str__(self) -> str:
        return self.word
