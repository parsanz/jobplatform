from datetime import timedelta

from django.test import TestCase
from rest_framework_simplejwt.tokens import AccessToken

from accounts.models import User, UserRole


class JwtAuthTests(TestCase):
    def setUp(self):
        self.password = "test-pass-123"
        self.user = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )

    def test_login_returns_tokens_with_role_claim(self):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.user.email, "password": self.password},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIn("access", body)
        self.assertIn("refresh", body)

        access = AccessToken(body["access"])
        self.assertEqual(str(access["user_id"]), str(self.user.id))
        self.assertEqual(access["email"], self.user.email)
        self.assertEqual(access["role"], UserRole.JOB_SEEKER)

    def test_refresh_returns_new_access_token(self):
        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.user.email, "password": self.password},
            content_type="application/json",
        )
        refresh = login.json()["refresh"]
        response = self.client.post(
            "/api/v1/auth/token/refresh/",
            {"refresh": refresh},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.json())

    def test_me_requires_authentication(self):
        response = self.client.get("/api/v1/auth/me/")
        self.assertEqual(response.status_code, 401)
        body = response.json()
        self.assertIn("type", body)
        self.assertIn("errors", body)

    def test_me_returns_user_with_valid_bearer(self):
        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.user.email, "password": self.password},
            content_type="application/json",
        )
        access = login.json()["access"]
        response = self.client.get(
            "/api/v1/auth/me/",
            HTTP_AUTHORIZATION=f"Bearer {access}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["email"], self.user.email)
        self.assertEqual(body["role"], UserRole.JOB_SEEKER)
        self.assertEqual(body["id"], str(self.user.id))

    def test_invalid_token_returns_401_unified_shape(self):
        response = self.client.get(
            "/api/v1/auth/me/",
            HTTP_AUTHORIZATION="Bearer not-a-valid-jwt",
        )
        self.assertEqual(response.status_code, 401)
        body = response.json()
        self.assertEqual(body["type"], "authentication_failed")
        self.assertTrue(body["errors"])

    def test_expired_token_returns_401(self):
        access = AccessToken.for_user(self.user)
        access.set_exp(lifetime=timedelta(seconds=-10))
        response = self.client.get(
            "/api/v1/auth/me/",
            HTTP_AUTHORIZATION=f"Bearer {access}",
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["type"], "authentication_failed")

    def test_skills_remain_public_without_auth(self):
        response = self.client.get("/api/v1/skills/")
        self.assertEqual(response.status_code, 200)
