from django.test import TestCase

from accounts.models import User, UserRole


class RolePermissionTests(TestCase):
    def setUp(self):
        self.password = "test-pass-123"
        self.seeker = User.objects.create_user(
            email="perm-seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.employer = User.objects.create_user(
            email="perm-employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )

    def _access_token_for(self, user):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": user.email, "password": self.password},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        return response.json()["access"]

    def test_seeker_only_endpoint_blocks_employer(self):
        token = self._access_token_for(self.employer)
        response = self.client.get(
            "/api/v1/auth/probe-seeker/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_seeker_only_endpoint_allows_seeker(self):
        token = self._access_token_for(self.seeker)
        response = self.client.get(
            "/api/v1/auth/probe-seeker/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)

    def test_employer_only_endpoint_blocks_seeker(self):
        token = self._access_token_for(self.seeker)
        response = self.client.get(
            "/api/v1/auth/probe-employer/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_employer_only_endpoint_allows_employer(self):
        token = self._access_token_for(self.employer)
        response = self.client.get(
            "/api/v1/auth/probe-employer/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)

    def test_probe_endpoints_require_authentication(self):
        for endpoint in ("/api/v1/auth/probe-seeker/", "/api/v1/auth/probe-employer/"):
            response = self.client.get(endpoint)
            self.assertEqual(response.status_code, 401)
            body = response.json()
            self.assertEqual(body["type"], "not_authenticated")
            self.assertTrue(body["errors"])

    def test_probe_endpoints_invalid_token_return_401_unified_shape(self):
        for endpoint in ("/api/v1/auth/probe-seeker/", "/api/v1/auth/probe-employer/"):
            response = self.client.get(
                endpoint,
                HTTP_AUTHORIZATION="Bearer invalid-token",
            )
            self.assertEqual(response.status_code, 401)
            body = response.json()
            self.assertEqual(body["type"], "authentication_failed")
            self.assertTrue(body["errors"])
