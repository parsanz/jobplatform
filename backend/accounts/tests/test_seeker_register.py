from django.test import TestCase
from rest_framework_simplejwt.tokens import AccessToken

from accounts.models import User, UserRole
from profiles.models import JobSeekerProfile


class SeekerRegisterTests(TestCase):
    def test_register_seeker_creates_user_profile_and_tokens(self):
        response = self.client.post(
            "/api/v1/auth/register/seeker/",
            {
                "email": "new-seeker@example.com",
                "password": "StrongPass123!",
                "password_confirm": "StrongPass123!",
                "full_name": "Jane Doe",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertIn("access", body)
        self.assertIn("refresh", body)
        self.assertEqual(body["user"]["email"], "new-seeker@example.com")
        self.assertEqual(body["user"]["role"], UserRole.JOB_SEEKER)
        self.assertEqual(body["profile"]["full_name"], "Jane Doe")

        user = User.objects.get(email="new-seeker@example.com")
        self.assertEqual(user.role_code, UserRole.JOB_SEEKER)
        profile = JobSeekerProfile.objects.get(user=user)
        self.assertEqual(profile.full_name, "Jane Doe")

        access = AccessToken(body["access"])
        self.assertEqual(access["email"], user.email)
        self.assertEqual(access["role"], UserRole.JOB_SEEKER)

    def test_register_seeker_rejects_duplicate_email(self):
        User.objects.create_user(
            email="taken@example.com",
            password="StrongPass123!",
            role=UserRole.JOB_SEEKER,
        )
        response = self.client.post(
            "/api/v1/auth/register/seeker/",
            {
                "email": "taken@example.com",
                "password": "StrongPass123!",
                "password_confirm": "StrongPass123!",
                "full_name": "Jane Doe",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertEqual(body["type"], "validation_error")
        email_errors = [err for err in body["errors"] if err["field"] == "email"]
        self.assertTrue(email_errors)
        self.assertIn("already registered", email_errors[0]["message"].lower())

    def test_register_seeker_rejects_weak_password(self):
        response = self.client.post(
            "/api/v1/auth/register/seeker/",
            {
                "email": "weak-pass@example.com",
                "password": "123",
                "password_confirm": "123",
                "full_name": "Jane Doe",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertEqual(body["type"], "validation_error")
        password_errors = [err for err in body["errors"] if err["field"] == "password"]
        self.assertTrue(password_errors)

    def test_register_seeker_rejects_common_password(self):
        response = self.client.post(
            "/api/v1/auth/register/seeker/",
            {
                "email": "common-pass@example.com",
                "password": "password123",
                "password_confirm": "password123",
                "full_name": "Jane Doe",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        password_errors = [err for err in body["errors"] if err["field"] == "password"]
        self.assertTrue(password_errors)

    def test_register_seeker_rejects_password_mismatch(self):
        response = self.client.post(
            "/api/v1/auth/register/seeker/",
            {
                "email": "mismatch@example.com",
                "password": "StrongPass123!",
                "password_confirm": "DifferentPass123!",
                "full_name": "Jane Doe",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        confirm_errors = [
            err for err in body["errors"] if err["field"] == "password_confirm"
        ]
        self.assertTrue(confirm_errors)
