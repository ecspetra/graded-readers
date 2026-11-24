from app.models import VocabularyItem

from .conftest import create
from .conftest import make_book
from .conftest import make_user
from .conftest import reload

URL = "/api/vocabulary/"


def book(user=None, language="es", title="Libro"):
    return make_book(user, language=language, title=title)


def word(user, **kwargs) -> VocabularyItem:
    book_ = kwargs.pop("book", None)
    return create(VocabularyItem(user_id=user.id, book_id=book_.id if book_ else None, **kwargs))


class TestCreate:
    def test_language_is_taken_from_book(self, client, user):
        own = book(user)

        response = client.post(
            URL,
            json={"word": " casa ", "usage_example": "Mi casa.", "book": str(own.id)},
        )

        assert response.status_code == 201
        data = response.json()
        assert data["word"] == "casa"
        assert data["language"] == "es"
        assert data["book_title"] == "Libro"
        assert client.get("/api/users/me/").json()["words_saved"] == 1

    def test_duplicate_is_case_insensitive(self, client, user):
        own = book(user)
        client.post(URL, json={"word": "casa", "book": str(own.id)})

        response = client.post(URL, json={"word": "Casa", "book": str(own.id)})

        assert response.status_code == 400
        assert response.json() == {"word": ["This word is already in your vocabulary."]}

    def test_same_word_in_another_language_is_allowed(self, client):
        client.post(URL, json={"word": "pain", "language": "en"})

        response = client.post(URL, json={"word": "pain", "language": "fr"})

        assert response.status_code == 201

    def test_other_users_private_book_is_rejected(self, client):
        foreign = book(make_user())

        response = client.post(URL, json={"word": "casa", "book": str(foreign.id)})

        assert response.status_code == 400
        assert "book" in response.json()

    def test_public_book_is_allowed(self, client):
        response = client.post(URL, json={"word": "casa", "book": str(book().id)})

        assert response.status_code == 201

    def test_language_must_match_book(self, client, user):
        response = client.post(
            URL,
            json={"word": "casa", "language": "en", "book": str(book(user).id)},
        )

        assert response.status_code == 400
        assert "language" in response.json()

    def test_language_required_without_book(self, client):
        response = client.post(URL, json={"word": "casa"})

        assert response.status_code == 400
        assert "language" in response.json()

    def test_empty_word_is_rejected(self, client):
        response = client.post(URL, json={"word": "  ", "language": "es"})

        assert response.status_code == 400
        assert response.json() == {"word": ["Word cannot be empty."]}


class TestListAndDelete:
    def test_lists_only_own_words_with_filters(self, client, user):
        own = book(user)
        word(user, word="casa", language="es", book=own)
        word(user, word="cosa", language="es")
        word(user, word="house", language="en")
        word(make_user(), word="casa", language="es")

        assert client.get(URL).json()["count"] == 3
        assert client.get(URL, params={"language": "es"}).json()["count"] == 2
        assert client.get(URL, params={"book": str(own.id)}).json()["count"] == 1
        assert client.get(URL, params={"book": "not-a-uuid"}).json()["count"] == 0

    def test_delete_own_word(self, client, user):
        item = word(user, word="casa", language="es")

        assert client.delete(f"{URL}{item.id}/").status_code == 204
        assert reload(VocabularyItem, item.id) is None

    def test_cannot_delete_other_users_word(self, client):
        item = word(make_user(), word="casa", language="es")

        assert client.delete(f"{URL}{item.id}/").status_code == 404
        assert reload(VocabularyItem, item.id) is not None

    def test_deleting_book_keeps_words(self, client, user):
        own = book(user)
        item = word(user, word="casa", language="es", book=own)

        client.delete(f"/api/books/{own.id}/")

        assert reload(VocabularyItem, item.id).book_id is None

    def test_stats(self, client, user):
        own = book(user)
        word(user, word="casa", language="es", book=own)
        word(user, word="cosa", language="es", book=own)
        word(user, word="house", language="en")

        response = client.get(f"{URL}stats/")

        assert response.json() == {
            "total_words": 3,
            "books": [{"id": str(own.id), "title": "Libro"}],
            "languages": ["en", "es"],
        }

    def test_requires_auth(self, guest):
        assert guest.get(URL).status_code == 403
