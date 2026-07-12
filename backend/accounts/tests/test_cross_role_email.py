from django.test import TestCase

from accounts.constants import EMAIL_ALREADY_REGISTERED_MESSAGE
from accounts.models import User, UserRole
from companies.models import Company
from profiles.models import JobSeekerProfile


class CrossRoleEmailEnforcementTests(TestCase):
    password = "StrongPass123!"
    shared_email = "shared@example.com"

    def _seeker_payload(self, email: str | None = None) -> dict:
        return {
            "email": email or self.shared_email,
            "password": self.password,
            "password_confirm": self.password,
            "full_name": "Jane Seeker",
        }

    def _employer_payload(self, email: str | None = None) -> dict:
        return {
            "email": email or self.shared_email,
            "password": self.password,
            "password_confirm": self.password,
            "company_name": "Acme Corp",
        }

    def _email_errors(self, response) -> list[dict]:
        body = response.json()
        return [err for err in body["errors"] if err["field"] == "email"]

    def test_employer_registration_rejected_when_email_registered_as_seeker(self):
        self.client.post(
            "/api/v1/auth/register/seeker/",
            self._seeker_payload(),
            content_type="application/json",
        )
        self.assertEqual(User.objects.filter(email=self.shared_email).count(), 1)
        self.assertTrue(JobSeekerProfile.objects.filter(user__email=self.shared_email).exists())
        self.assertFalse(Company.objects.filter(owner__email=self.shared_email).exists())

        response = self.client.post(
            "/api/v1/auth/register/employer/",
            self._employer_payload(),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertEqual(body["type"], "validation_error")
        email_errors = self._email_errors(response)
        self.assertEqual(len(email_errors), 1)
        self.assertEqual(email_errors[0]["message"], EMAIL_ALREADY_REGISTERED_MESSAGE)
        self.assertEqual(User.objects.filter(email=self.shared_email).count(), 1)
        self.assertEqual(User.objects.get(email=self.shared_email).role_code, UserRole.JOB_SEEKER)

    def test_seeker_registration_rejected_when_email_registered_as_employer(self):
        self.client.post(
            "/api/v1/auth/register/employer/",
            self._employer_payload(),
            content_type="application/json",
        )
        self.assertEqual(User.objects.filter(email=self.shared_email).count(), 1)
        self.assertTrue(Company.objects.filter(owner__email=self.shared_email).exists())
        self.assertFalse(JobSeekerProfile.objects.filter(user__email=self.shared_email).exists())

        response = self.client.post(
            "/api/v1/auth/register/seeker/",
            self._seeker_payload(),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertEqual(body["type"], "validation_error")
        email_errors = self._email_errors(response)
        self.assertEqual(len(email_errors), 1)
        self.assertEqual(email_errors[0]["message"], EMAIL_ALREADY_REGISTERED_MESSAGE)
        self.assertEqual(User.objects.filter(email=self.shared_email).count(), 1)
        self.assertEqual(User.objects.get(email=self.shared_email).role_code, UserRole.EMPLOYER)

    def test_cross_role_rejection_uses_same_message_both_directions(self):
        self.client.post(
            "/api/v1/auth/register/seeker/",
            self._seeker_payload("seeker-first@example.com"),
            content_type="application/json",
        )
        seeker_to_employer = self.client.post(
            "/api/v1/auth/register/employer/",
            self._employer_payload("seeker-first@example.com"),
            content_type="application/json",
        )

        self.client.post(
            "/api/v1/auth/register/employer/",
            self._employer_payload("employer-first@example.com"),
            content_type="application/json",
        )
        employer_to_seeker = self.client.post(
            "/api/v1/auth/register/seeker/",
            self._seeker_payload("employer-first@example.com"),
            content_type="application/json",
        )

        seeker_message = self._email_errors(seeker_to_employer)[0]["message"]
        employer_message = self._email_errors(employer_to_seeker)[0]["message"]
        self.assertEqual(seeker_message, EMAIL_ALREADY_REGISTERED_MESSAGE)
        self.assertEqual(employer_message, EMAIL_ALREADY_REGISTERED_MESSAGE)
        self.assertEqual(seeker_message, employer_message)

    def test_cross_role_rejection_is_case_insensitive(self):
        self.client.post(
            "/api/v1/auth/register/seeker/",
            self._seeker_payload("MixedCase@Example.com"),
            content_type="application/json",
        )

        response = self.client.post(
            "/api/v1/auth/register/employer/",
            self._employer_payload("mixedcase@example.com"),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        email_errors = self._email_errors(response)
        self.assertEqual(email_errors[0]["message"], EMAIL_ALREADY_REGISTERED_MESSAGE)
        self.assertEqual(User.objects.filter(email__iexact="mixedcase@example.com").count(), 1)
