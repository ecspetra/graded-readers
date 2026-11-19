# ruff: noqa: PLR2004 - expected values in assertions
import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from graded_readers.books.models import Book
from graded_readers.users.tests.factories import UserFactory
from graded_readers.vocabulary.models import VocabularyItem

pytestmark = pytest.mark.django_db

URL = "/api/vocabulary/"


def make_book(user=None, language="es", title="Libro") -> Book:
    return Book.objects.create(
        title=title,
        language=language,
        user=user,
        original_file=SimpleUploadedFile("book.epub", b"epub"),
    )


@pytest.fixture
def client(user) -> APIClient:
    api_client = APIClient()
    api_client.force_authenticate(user)
    return api_client


class TestCreate:
    def test_language_is_taken_from_book(self, client, user):
        book = make_book(user)

        response = client.post(
            URL,
            {"word": " casa ", "usage_example": "Mi casa.", "book": book.id},
        )

        assert response.status_code == 201
        assert response.data["word"] == "casa"
        assert response.data["language"] == "es"
        assert response.data["book_title"] == "Libro"

    def test_duplicate_is_case_insensitive(self, client, user):
        book = make_book(user)
        client.post(URL, {"word": "casa", "book": book.id})

        response = client.post(URL, {"word": "Casa", "book": book.id})

        assert response.status_code == 400
        assert "word" in response.data

    def test_same_word_in_another_language_is_allowed(self, client):
        client.post(URL, {"word": "pain", "language": "en"})

        response = client.post(URL, {"word": "pain", "language": "fr"})

        assert response.status_code == 201

    def test_other_users_private_book_is_rejected(self, client):
        foreign_book = make_book(UserFactory.create())

        response = client.post(URL, {"word": "casa", "book": foreign_book.id})

        assert response.status_code == 400
        assert "book" in response.data

    def test_public_book_is_allowed(self, client):
        response = client.post(URL, {"word": "casa", "book": make_book(user=None).id})

        assert response.status_code == 201

    def test_language_must_match_book(self, client, user):
        response = client.post(
            URL,
            {"word": "casa", "language": "en", "book": make_book(user).id},
        )

        assert response.status_code == 400
        assert "language" in response.data

    def test_language_required_without_book(self, client):
        response = client.post(URL, {"word": "casa"})

        assert response.status_code == 400
        assert "language" in response.data


class TestListAndDelete:
    def test_lists_only_own_words_with_filters(self, client, user):
        book = make_book(user)
        VocabularyItem.objects.create(user=user, word="casa", language="es", book=book)
        VocabularyItem.objects.create(user=user, word="cosa", language="es")
        VocabularyItem.objects.create(user=user, word="house", language="en")
        VocabularyItem.objects.create(
            user=UserFactory.create(),
            word="casa",
            language="es",
        )

        assert client.get(URL).data["count"] == 3
        assert client.get(URL, {"language": "es"}).data["count"] == 2
        assert client.get(URL, {"book": str(book.id)}).data["count"] == 1
        assert client.get(URL, {"book": "not-a-uuid"}).data["count"] == 0

    def test_cannot_delete_other_users_word(self, client):
        item = VocabularyItem.objects.create(
            user=UserFactory.create(),
            word="casa",
            language="es",
        )

        response = client.delete(f"{URL}{item.id}/")

        assert response.status_code == 404
        assert VocabularyItem.objects.filter(id=item.id).exists()

    def test_stats(self, client, user):
        book = make_book(user)
        VocabularyItem.objects.create(user=user, word="casa", language="es", book=book)
        VocabularyItem.objects.create(user=user, word="cosa", language="es", book=book)
        VocabularyItem.objects.create(user=user, word="house", language="en")

        response = client.get(f"{URL}stats/")

        assert response.data == {
            "total_words": 3,
            "books": [{"id": str(book.id), "title": "Libro"}],
            "languages": ["en", "es"],
        }

    def test_requires_auth(self):
        assert APIClient().get(URL).status_code == 403
