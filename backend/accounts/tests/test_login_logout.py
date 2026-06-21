from django.core.cache import cache
from django.test import TestCase, override_settings

from accounts.models import User, UserRole


@override_settings(
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    }
)
class LoginLogoutTests(TestCase):
    def setUp(self):
        cache.clear()
        self.password = "StrongPass123!"
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )

    def test_login_returns_tokens_user_and_role_claim(self):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.seeker.email, "password": self.password},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIn("access", body)
        self.assertIn("refresh", body)
        self.assertEqual(body["user"]["email"], self.seeker.email)
        self.assertEqual(body["user"]["role"], UserRole.JOB_SEEKER)
        self.assertEqual(body["user"]["id"], str(self.seeker.id))

    def test_login_invalid_credentials_returns_generic_error(self):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": "unknown@example.com", "password": "wrong-password"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)
        body = response.json()
        self.assertEqual(body["type"], "authentication_failed")
        messages = [err["message"] for err in body["errors"]]
        self.assertTrue(any("invalid email or password" in msg.lower() for msg in messages))
        self.assertFalse(any("no active account" in msg.lower() for msg in messages))

    def test_login_wrong_password_same_message_as_unknown_email(self):
        unknown = self.client.post(
            "/api/v1/auth/login/",
            {"email": "unknown@example.com", "password": "wrong-password"},
            content_type="application/json",
        )
        wrong_password = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.seeker.email, "password": "wrong-password"},
            content_type="application/json",
        )
        self.assertEqual(unknown.status_code, 401)
        self.assertEqual(wrong_password.status_code, 401)
        unknown_messages = [err["message"] for err in unknown.json()["errors"]]
        wrong_messages = [err["message"] for err in wrong_password.json()["errors"]]
        self.assertEqual(unknown_messages, wrong_messages)

    def test_logout_requires_authentication(self):
        response = self.client.post("/api/v1/auth/logout/")
        self.assertEqual(response.status_code, 401)

    def test_logout_returns_204_with_valid_token(self):
        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.employer.email, "password": self.password},
            content_type="application/json",
        )
        access = login.json()["access"]
        response = self.client.post(
            "/api/v1/auth/logout/",
            HTTP_AUTHORIZATION=f"Bearer {access}",
        )
        self.assertEqual(response.status_code, 204)

    def test_login_rate_limited_after_ten_requests_per_minute(self):
        payload = {"email": "unknown@example.com", "password": "wrong-password"}
        for _ in range(10):
            response = self.client.post(
                "/api/v1/auth/login/",
                payload,
                content_type="application/json",
            )
            self.assertEqual(response.status_code, 401)

        response = self.client.post(
            "/api/v1/auth/login/",
            payload,
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 429)
        body = response.json()
        self.assertEqual(body["type"], "throttled")
