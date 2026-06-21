from datetime import timedelta

from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.utils import timezone

from accounts.models import PasswordResetToken, User, UserRole
from accounts.services.password_reset import PASSWORD_RESET_SUCCESS_MESSAGE


@override_settings(
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    },
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    FRONTEND_URL="http://localhost:3000",
)
class PasswordResetTests(TestCase):
    def setUp(self):
        cache.clear()
        mail.outbox.clear()
        self.password = "StrongPass123!"
        self.user = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )

    def test_request_reset_known_email_sends_email_and_returns_success(self):
        response = self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": self.user.email},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["message"], PASSWORD_RESET_SUCCESS_MESSAGE)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(self.user.email, mail.outbox[0].to)
        self.assertIn("/reset-password/confirm?token=", mail.outbox[0].body)
        self.assertEqual(PasswordResetToken.objects.filter(user=self.user).count(), 1)

    def test_request_reset_unknown_email_returns_same_success_without_email(self):
        response = self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": "unknown@example.com"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["message"], PASSWORD_RESET_SUCCESS_MESSAGE)
        self.assertEqual(len(mail.outbox), 0)

    def test_confirm_reset_updates_password_and_marks_token_used(self):
        self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": self.user.email},
            content_type="application/json",
        )
        token = PasswordResetToken.objects.get(user=self.user)
        new_password = "NewStrongPass456!"

        response = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {
                "token": token.token,
                "password": new_password,
                "password_confirm": new_password,
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["message"], "Password updated successfully.")

        token.refresh_from_db()
        self.assertIsNotNone(token.used_at)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(new_password))

        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.user.email, "password": new_password},
            content_type="application/json",
        )
        self.assertEqual(login.status_code, 200)

    def test_confirm_reset_rejects_reused_token(self):
        self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": self.user.email},
            content_type="application/json",
        )
        token = PasswordResetToken.objects.get(user=self.user)
        payload = {
            "token": token.token,
            "password": "NewStrongPass456!",
            "password_confirm": "NewStrongPass456!",
        }
        first = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            payload,
            content_type="application/json",
        )
        self.assertEqual(first.status_code, 200)

        second = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            payload,
            content_type="application/json",
        )
        self.assertEqual(second.status_code, 400)
        body = second.json()
        self.assertEqual(body["type"], "validation_error")
        token_errors = [err for err in body["errors"] if err["field"] == "token"]
        self.assertTrue(token_errors)

    def test_confirm_reset_rejects_expired_token(self):
        token = PasswordResetToken.objects.create(
            user=self.user,
            token="expired-token-value",
            expires_at=timezone.now() - timedelta(hours=1),
        )
        response = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {
                "token": token.token,
                "password": "NewStrongPass456!",
                "password_confirm": "NewStrongPass456!",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        token_errors = [err for err in response.json()["errors"] if err["field"] == "token"]
        self.assertTrue(token_errors)

    def test_password_reset_rate_limited_after_ten_requests_per_minute(self):
        payload = {"email": "unknown@example.com"}
        for _ in range(10):
            response = self.client.post(
                "/api/v1/auth/password-reset/",
                payload,
                content_type="application/json",
            )
            self.assertEqual(response.status_code, 200)

        response = self.client.post(
            "/api/v1/auth/password-reset/",
            payload,
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.json()["type"], "throttled")
