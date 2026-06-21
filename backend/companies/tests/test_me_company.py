from django.test import TestCase

from accounts.models import User, UserRole
from companies.models import Company


class MeCompanyTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )
        self.company = Company.objects.create(
            owner=self.employer,
            name="Acme Corp",
            description="Original description",
            website="https://acme.example.com",
            location="Tehran",
        )
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )

    def _token_for(self, user):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": user.email, "password": self.password},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        return response.json()["access"]

    def test_get_company_returns_profile_for_owner(self):
        token = self._token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/company/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["name"], "Acme Corp")
        self.assertEqual(body["description"], "Original description")
        self.assertEqual(body["website"], "https://acme.example.com")
        self.assertEqual(body["location"], "Tehran")

    def test_patch_company_updates_fields(self):
        token = self._token_for(self.employer)
        response = self.client.patch(
            "/api/v1/me/company/",
            {
                "name": "Acme International",
                "description": "Updated description",
                "website": "https://new.acme.example.com",
                "location": "Isfahan",
            },
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["name"], "Acme International")
        self.assertEqual(body["description"], "Updated description")
        self.assertEqual(body["website"], "https://new.acme.example.com")
        self.assertEqual(body["location"], "Isfahan")

        self.company.refresh_from_db()
        self.assertEqual(self.company.name, "Acme International")

    def test_patch_rejects_empty_company_name(self):
        token = self._token_for(self.employer)
        response = self.client.patch(
            "/api/v1/me/company/",
            {"name": "   "},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)
        name_errors = [err for err in response.json()["errors"] if err["field"] == "name"]
        self.assertTrue(name_errors)

    def test_seeker_cannot_access_company_profile(self):
        token = self._token_for(self.seeker)
        response = self.client.get(
            "/api/v1/me/company/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_request_returns_401(self):
        response = self.client.get("/api/v1/me/company/")
        self.assertEqual(response.status_code, 401)

    def test_employer_without_company_returns_404(self):
        orphan = User.objects.create_user(
            email="orphan@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )
        token = self._token_for(orphan)
        response = self.client.get(
            "/api/v1/me/company/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 404)
