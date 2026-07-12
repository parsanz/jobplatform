from django.test import TestCase
from rest_framework_simplejwt.tokens import AccessToken

from accounts.models import User, UserRole
from companies.models import Company


class EmployerRegisterTests(TestCase):
    def test_register_employer_creates_user_company_and_tokens(self):
        response = self.client.post(
            "/api/v1/auth/register/employer/",
            {
                "email": "new-employer@example.com",
                "password": "StrongPass123!",
                "password_confirm": "StrongPass123!",
                "company_name": "Acme Corp",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertIn("access", body)
        self.assertIn("refresh", body)
        self.assertEqual(body["user"]["email"], "new-employer@example.com")
        self.assertEqual(body["user"]["role"], UserRole.EMPLOYER)
        self.assertEqual(body["company"]["name"], "Acme Corp")

        user = User.objects.get(email="new-employer@example.com")
        self.assertEqual(user.role_code, UserRole.EMPLOYER)
        company = Company.objects.get(owner=user)
        self.assertEqual(company.name, "Acme Corp")

        access = AccessToken(body["access"])
        self.assertEqual(access["email"], user.email)
        self.assertEqual(access["role"], UserRole.EMPLOYER)

    def test_register_employer_rejects_duplicate_email(self):
        User.objects.create_user(
            email="taken@example.com",
            password="StrongPass123!",
            role=UserRole.EMPLOYER,
        )
        response = self.client.post(
            "/api/v1/auth/register/employer/",
            {
                "email": "taken@example.com",
                "password": "StrongPass123!",
                "password_confirm": "StrongPass123!",
                "company_name": "Acme Corp",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertEqual(body["type"], "validation_error")
        email_errors = [err for err in body["errors"] if err["field"] == "email"]
        self.assertTrue(email_errors)
        self.assertIn("already registered", email_errors[0]["message"].lower())

    def test_register_employer_rejects_empty_company_name(self):
        response = self.client.post(
            "/api/v1/auth/register/employer/",
            {
                "email": "employer@example.com",
                "password": "StrongPass123!",
                "password_confirm": "StrongPass123!",
                "company_name": "   ",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        company_errors = [err for err in body["errors"] if err["field"] == "company_name"]
        self.assertTrue(company_errors)

    def test_register_employer_rejects_weak_password(self):
        response = self.client.post(
            "/api/v1/auth/register/employer/",
            {
                "email": "weak@example.com",
                "password": "123",
                "password_confirm": "123",
                "company_name": "Acme Corp",
            },
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        password_errors = [err for err in body["errors"] if err["field"] == "password"]
        self.assertTrue(password_errors)
