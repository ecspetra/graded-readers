# ruff: noqa: PLR2004 - expected values in assertions
from __future__ import annotations

from typing import TYPE_CHECKING

import pytest
from rest_framework.test import APIClient

from graded_readers.books.models import Book
from graded_readers.books.models import ReadingState
from graded_readers.users.models import User
from graded_readers.vocabulary.models import VocabularyItem

if TYPE_CHECKING:
    from graded_readers.users.models import User as UserType

pytestmark = pytest.mark.django_db

URL = "/api/users/me/"


@pytest.fixture
def client(user: UserType) -> APIClient:
    api_client = APIClient()
    api_client.force_authenticate(user)
    return api_client


def test_me_returns_profile_conversions_and_stats(client, user, settings):
    settings.FREE_CONVERSIONS_LIMIT = 2
    user.conversions_used = 1
    user.save()
    book = Book.objects.create(
        title="B", language="en", user=user, original_file="x.epub",
    )
    ReadingState.objects.create(
        user=user, book=book, finished_at="2026-01-01T00:00:00Z",
    )
    VocabularyItem.objects.create(user=user, word="cat", language="en")

    data = client.get(URL).data

    assert data["email"] == user.email
    assert data["conversions_limit"] == 2
    assert data["conversions_used"] == 1
    assert data["conversions_left"] == 1
    assert data["books_finished"] == 1
    assert data["words_saved"] == 1


def test_patch_changes_names_only(client, user):
    response = client.patch(
        URL,
        {"first_name": "Ann", "email": "other@example.com", "conversions_used": 0},
        format="json",
    )

    user.refresh_from_db()
    assert response.status_code == 200
    assert user.first_name == "Ann"
    assert user.email != "other@example.com"


def test_conversions_used_cannot_be_reset(client, user):
    user.conversions_used = 2
    user.save()

    client.patch(URL, {"conversions_used": 0}, format="json")

    user.refresh_from_db()
    assert user.conversions_used == 2


def test_delete_removes_account(client, user):
    response = client.delete(URL)

    assert response.status_code == 204
    assert not User.objects.filter(pk=user.pk).exists()


def test_requires_auth():
    assert APIClient().get(URL).status_code == 403
