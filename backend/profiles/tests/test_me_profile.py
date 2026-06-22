from django.test import TestCase

from accounts.models import User, UserRole
from profiles.models import JobSeekerProfile
from profiles.tests.helpers import access_token_for


class MeProfileTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.profile = JobSeekerProfile.objects.create(
            user=self.seeker,
            full_name="Jane Doe",
            headline="Backend developer",
            location="Tehran",
            bio="Building APIs.",
        )
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )

    def test_get_profile_returns_seeker_fields(self):
        token = access_token_for(self.seeker)
        response = self.client.get(
            "/api/v1/me/profile/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["full_name"], "Jane Doe")
        self.assertEqual(body["headline"], "Backend developer")
        self.assertEqual(body["location"], "Tehran")
        self.assertEqual(body["bio"], "Building APIs.")
        self.assertEqual(body["skills"], [])
        self.assertIsNone(body["resume"])

    def test_patch_profile_updates_fields(self):
        token = access_token_for(self.seeker)
        response = self.client.patch(
            "/api/v1/me/profile/",
            {
                "headline": "Senior backend developer",
                "location": "Isfahan",
                "bio": "Updated bio.",
            },
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["headline"], "Senior backend developer")
        self.assertEqual(body["location"], "Isfahan")
        self.assertEqual(body["bio"], "Updated bio.")

    def test_employer_cannot_access_profile(self):
        token = access_token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/profile/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_profile_request_is_rejected(self):
        response = self.client.get("/api/v1/me/profile/")
        self.assertEqual(response.status_code, 401)

    def test_get_profile_creates_missing_profile_for_legacy_seeker(self):
        legacy_seeker = User.objects.create_user(
            email="legacy@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        token = access_token_for(legacy_seeker)
        response = self.client.get(
            "/api/v1/me/profile/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["full_name"], "legacy")
        self.assertTrue(JobSeekerProfile.objects.filter(user=legacy_seeker).exists())
