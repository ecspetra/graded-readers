import pytest

from app.auth.security import hash_password
from app.auth.security import make_password_reset_key
from app.auth.security import verify_password
from app.config import settings
from app.models import User

from .conftest import ApiClient
from .conftest import make_user
from .conftest import reload

AUTH = "/api/auth"
PASSWORD = "a-Secret-pass-42"


@pytest.fixture
def emailing(monkeypatch):
    """Emails are queued as Celery tasks after commit: record what would be sent."""
    sent = []

    def capture(to, subject, body):
        sent.append({"to": to, "subject": subject, "body": body})

    monkeypatch.setattr("app.emails.send_email.delay", capture)
    return sent


def link_key(email: dict) -> str:
    return email["body"].split("/")[-1].split()[0].rstrip(".")


class TestSession:
    def test_guest_session_is_401_with_flows(self, guest):
        response = guest.get(f"{AUTH}/auth/session")

        assert response.status_code == 401
        assert response.json()["meta"] == {"is_authenticated": False}
        # The CSRF cookie is handed out with any response
        assert settings.csrf_cookie_name in response.cookies or guest.cookies.get(
            settings.csrf_cookie_name,
        )

    def test_signed_in_session(self, client, user):
        response = client.get(f"{AUTH}/auth/session")

        assert response.status_code == 200
        data = response.json()
        assert data["meta"]["is_authenticated"] is True
        assert data["data"]["user"]["email"] == user.email
        assert data["data"]["user"]["has_usable_password"] is True

    def test_logout(self, client):
        response = client.delete(f"{AUTH}/auth/session")

        assert response.status_code == 401
        assert client.get(f"{AUTH}/auth/session").status_code == 401
        assert client.get("/api/users/me/").status_code == 403


class TestSignupAndVerification:
    def test_signup_requires_verification_then_signs_in(self, guest, emailing):
        response = guest.post(
            f"{AUTH}/auth/signup",
            json={
                "email": "New@Example.com",
                "password": PASSWORD,
                "first_name": "Ann",
                "last_name": "Lee",
            },
        )

        assert response.status_code == 401
        flows = response.json()["data"]["flows"]
        assert {"id": "verify_email", "is_pending": True} in flows
        assert [email["to"] for email in emailing] == ["new@example.com"]
        assert "/account/verify-email/" in emailing[0]["body"]

        # The account can't sign in before the email is confirmed
        login = guest.post(
            f"{AUTH}/auth/login", json={"email": "new@example.com", "password": PASSWORD}
        )
        assert login.status_code == 401

        verified = guest.post(f"{AUTH}/auth/email/verify", json={"key": link_key(emailing[0])})
        assert verified.status_code == 200
        assert verified.json()["data"]["user"]["display"] == "Ann Lee"
        assert guest.get("/api/users/me/").json()["first_name"] == "Ann"

    def test_verification_in_another_browser_does_not_sign_in(self, guest, emailing):
        guest.post(f"{AUTH}/auth/signup", json={"email": "x@example.com", "password": PASSWORD})

        other_browser = ApiClient()
        response = other_browser.post(
            f"{AUTH}/auth/email/verify",
            json={"key": link_key(emailing[0])},
        )

        assert response.status_code == 401
        login = other_browser.post(
            f"{AUTH}/auth/login",
            json={"email": "x@example.com", "password": PASSWORD},
        )
        assert login.status_code == 200

    def test_duplicate_email_and_weak_password(self, guest, user):
        taken = guest.post(f"{AUTH}/auth/signup", json={"email": user.email, "password": PASSWORD})
        weak = guest.post(f"{AUTH}/auth/signup", json={"email": "y@example.com", "password": "123"})

        assert taken.status_code == 400
        assert taken.json()["errors"][0]["param"] == "email"
        assert weak.status_code == 400
        assert {e["param"] for e in weak.json()["errors"]} == {"password"}

    def test_invalid_key(self, guest):
        response = guest.post(f"{AUTH}/auth/email/verify", json={"key": "nope"})

        assert response.status_code == 400


class TestLogin:
    def test_wrong_password(self, guest, user):
        response = guest.post(f"{AUTH}/auth/login", json={"email": user.email, "password": "x"})

        assert response.status_code == 400
        assert response.json()["errors"][0]["code"] == "email_password_mismatch"

    def test_success_sets_session(self, guest, user):
        response = guest.post(
            f"{AUTH}/auth/login",
            json={"email": user.email.upper(), "password": PASSWORD},
        )

        assert response.status_code == 200
        assert guest.get("/api/users/me/").json()["email"] == user.email

    def test_django_argon2_hash_is_accepted_and_upgraded(self, guest):
        django_hash = "argon2" + hash_password(PASSWORD)
        user = make_user(password=django_hash)

        response = guest.post(
            f"{AUTH}/auth/login", json={"email": user.email, "password": PASSWORD}
        )

        assert response.status_code == 200
        assert not reload(User, user.id).password.startswith("argon2$")

    def test_csrf_is_required_for_login(self, user):
        client = ApiClient()
        del client.headers[settings.csrf_header_name]

        response = client.post(
            f"{AUTH}/auth/login", json={"email": user.email, "password": PASSWORD}
        )

        assert response.status_code == 403


class TestPasswords:
    def test_reset_flow(self, guest, user, emailing):
        assert guest.post(f"{AUTH}/auth/password/request", json={"email": user.email}).json() == {
            "status": 200,
        }
        key = link_key(emailing[0])

        response = guest.post(
            f"{AUTH}/auth/password/reset",
            json={"key": key, "password": "brand-New-pass-7"},
        )

        assert response.status_code == 401
        assert verify_password("brand-New-pass-7", reload(User, user.id).password)
        # The key works only once
        again = guest.post(
            f"{AUTH}/auth/password/reset", json={"key": key, "password": "another-Pass-8"}
        )
        assert again.status_code == 400

    def test_reset_request_for_unknown_email_looks_the_same(self, guest, emailing):
        response = guest.post(f"{AUTH}/auth/password/request", json={"email": "no@example.com"})

        assert response.json() == {"status": 200}
        assert "do not have any record" in emailing[0]["body"]

    def test_reset_signs_out_everywhere(self, client, user):
        key = make_password_reset_key(reload(User, user.id))

        ApiClient().post(
            f"{AUTH}/auth/password/reset", json={"key": key, "password": "brand-New-pass-7"}
        )

        assert client.get("/api/users/me/").status_code == 403

    def test_change_password(self, client, user):
        wrong = client.post(
            f"{AUTH}/account/password/change",
            json={"current_password": "nope", "new_password": "brand-New-pass-7"},
        )
        assert wrong.status_code == 400

        response = client.post(
            f"{AUTH}/account/password/change",
            json={"current_password": PASSWORD, "new_password": "brand-New-pass-7"},
        )

        assert response.status_code == 200
        assert verify_password("brand-New-pass-7", reload(User, user.id).password)
        # This browser stays signed in
        assert client.get("/api/users/me/").status_code == 200


class TestMe:
    def test_profile_and_counters(self, client, user):
        data = client.get("/api/users/me/").json()

        assert data == {
            "id": user.id,
            "email": user.email,
            "first_name": "",
            "last_name": "",
            "conversions_limit": settings.free_conversions_limit,
            "conversions_used": 0,
            "conversions_left": settings.free_conversions_limit,
            "books_finished": 0,
            "words_saved": 0,
        }

    def test_update_names_only(self, client, user):
        response = client.patch(
            "/api/users/me/",
            json={"first_name": "Ann", "email": "hack@example.com", "conversions_used": -5},
        )

        assert response.status_code == 200
        saved = reload(User, user.id)
        assert saved.first_name == "Ann"
        assert saved.email == user.email
        assert saved.conversions_used == 0


def test_password_similarity_like_django():
    from app.auth.security import password_errors

    similar = "The password is too similar to your personal information."
    # A name inside a longer password is fine; the password being the name is not
    assert similar not in password_errors("smoke-Test-pass-91", ["a@example.com", "Smoke", "Test"])
    assert similar in password_errors("annalee1", ["annalee@example.com"])
