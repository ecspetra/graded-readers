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


def error(message: str, code: str, param: str | None = None) -> dict:
    return {"message": message, "code": code, **({"param": param} if param else {})}


class TestErrorResponses:
    @pytest.mark.parametrize("path", ["auth/login", "auth/signup"])
    def test_already_signed_in(self, client, path):
        response = client.post(f"{AUTH}/{path}", json={})

        assert response.status_code == 409
        assert response.json() == {
            "status": 409,
            "errors": [error("You are already signed in.", "conflict")],
        }

    def test_signup_closed(self, guest, monkeypatch):
        monkeypatch.setattr(settings, "allow_registration", False)

        response = guest.post(f"{AUTH}/auth/signup", json={})

        assert response.status_code == 403
        assert response.json() == {
            "status": 403,
            "errors": [error("Sign up is closed.", "signup_closed")],
        }

    @pytest.mark.parametrize(
        ("path", "missing"),
        [
            ("auth/login", ["email", "password"]),
            ("auth/signup", ["email", "password"]),
            ("auth/email/verify", ["key"]),
            ("auth/password/request", ["email"]),
            ("auth/password/reset", ["key", "password"]),
        ],
    )
    def test_missing_fields(self, guest, path, missing):
        response = guest.post(f"{AUTH}/{path}", json={})

        assert response.status_code == 400
        assert response.json() == {
            "status": 400,
            "errors": [error("This field is required.", "invalid", field) for field in missing],
        }

    def test_invalid_fields(self, guest):
        response = guest.post(f"{AUTH}/auth/login", json={"email": "nope", "password": 1})

        assert response.json()["errors"] == [
            error("Enter a valid email address.", "invalid", "email"),
            error("Input should be a valid string", "invalid", "password"),
        ]

    @pytest.mark.parametrize(
        ("path", "body", "expected"),
        [
            (
                "auth/login",
                {"email": "a@example.com", "password": "x"},
                error(
                    "The email address and/or password you specified are not correct.",
                    "email_password_mismatch",
                    "password",
                ),
            ),
            (
                "auth/email/verify",
                {"key": "nope"},
                error("Invalid or expired key.", "invalid", "key"),
            ),
            (
                "auth/password/reset",
                {"key": "nope", "password": PASSWORD},
                error("The password reset token was invalid.", "invalid_password_reset", "key"),
            ),
        ],
    )
    def test_messages_and_codes(self, guest, path, body, expected):
        response = guest.post(f"{AUTH}/{path}", json=body)

        assert response.status_code == 400
        assert response.json()["errors"] == [expected]

    def test_email_taken(self, guest, user):
        response = guest.post(
            f"{AUTH}/auth/signup",
            json={"email": user.email, "password": PASSWORD},
        )

        assert response.json()["errors"] == [
            error("A user is already registered with this email address.", "email_taken", "email"),
        ]

    def test_every_problem_of_a_weak_password_is_reported(self, guest, user):
        signup = {"email": "a@example.com", "password": "123"}
        reset = {"key": make_password_reset_key(user), "password": "123"}

        for path, body in (("auth/signup", signup), ("auth/password/reset", reset)):
            response = guest.post(f"{AUTH}/{path}", json=body)
            assert response.json()["errors"] == [
                error(
                    "This password is too short. It must contain at least 8 characters.",
                    "invalid",
                    "password",
                ),
                error("This password is entirely numeric.", "invalid", "password"),
            ]


class TestAccountRules:
    def test_unverified_login_sends_the_email_again(self, guest, emailing):
        user = make_user(email_verified=False)

        response = guest.post(
            f"{AUTH}/auth/login",
            json={"email": user.email, "password": PASSWORD},
        )

        assert response.status_code == 401
        assert response.json()["data"]["flows"] == [
            {"id": "login"},
            {"id": "signup"},
            {"id": "verify_email", "is_pending": True},
        ]
        assert [email["to"] for email in emailing] == [user.email]
        cookie = response.headers["set-cookie"]
        assert cookie.startswith("pending_login=")
        assert "HttpOnly" in cookie and "SameSite=lax" in cookie

    def test_inactive_user_cannot_login_or_reset(self, guest, emailing):
        user = make_user(is_active=False)

        login = guest.post(
            f"{AUTH}/auth/login",
            json={"email": user.email, "password": PASSWORD},
        )
        guest.post(f"{AUTH}/auth/password/request", json={"email": user.email})

        assert login.json()["errors"][0]["code"] == "email_password_mismatch"
        assert "do not have any record" in emailing[0]["body"]

    def test_login_sets_a_private_cookie_and_forgets_the_pending_login(self, guest, user):
        response = guest.post(
            f"{AUTH}/auth/login",
            json={"email": user.email, "password": PASSWORD},
        )

        session, pending = [
            cookie
            for cookie in response.headers.get_list("set-cookie")
            if not cookie.startswith(settings.csrf_cookie_name)
        ]
        assert session.startswith(f"{settings.session_cookie_name}=")
        assert "HttpOnly" in session and f"Max-Age={settings.session_max_age_seconds}" in session
        assert pending.startswith('pending_login=""')

    def test_guest_cannot_change_password(self, guest):
        response = guest.post(f"{AUTH}/account/password/change", json={})

        assert response.status_code == 401
        assert response.json()["meta"] == {"is_authenticated": False}

    def test_change_password_errors(self, client):
        def change(**body: str) -> list[dict]:
            response = client.post(f"{AUTH}/account/password/change", json=body)
            assert response.status_code == 400
            return response.json()["errors"]

        assert change(new_password="brand-New-pass-7") == [
            error(
                "Please type your current password.", "enter_current_password", "current_password"
            ),
        ]
        assert change(current_password=PASSWORD, new_password="password") == [
            error("This password is too common.", "invalid", "new_password"),
        ]

    def test_password_change_signs_out_other_browsers(self, client, user):
        other_browser = ApiClient(user)

        client.post(
            f"{AUTH}/account/password/change",
            json={"current_password": PASSWORD, "new_password": "brand-New-pass-7"},
        )

        assert other_browser.get("/api/users/me/").status_code == 403

    def test_reset_confirms_the_email(self, guest):
        user = make_user(email_verified=False)

        guest.post(
            f"{AUTH}/auth/password/reset",
            json={"key": make_password_reset_key(user), "password": "brand-New-pass-7"},
        )

        assert reload(User, user.id).email_verified
