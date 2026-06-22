from django.test import TestCase

from jobs.models import JobStatus
from jobs.tests.public_helpers import PublicJobTestMixin


class PublicJobDetailTests(PublicJobTestMixin, TestCase):
    def setUp(self):
        super().setUp()
        self.open_job = self.create_job(
            title="Backend Developer",
            description_md="Build APIs with Django and PostgreSQL.",
            location="Tehran",
            employment_type="full_time",
            status=JobStatus.OPEN,
            skill=self.skill_python,
        )
        self.closed_job = self.create_job(
            title="Closed Role",
            description_md="No longer hiring.",
            status=JobStatus.CLOSED,
        )

    def test_get_open_job_detail(self):
        response = self.client.get(f"/api/v1/jobs/{self.open_job.id}/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["title"], "Backend Developer")
        self.assertEqual(body["description_md"], "Build APIs with Django and PostgreSQL.")
        self.assertEqual(body["status"], JobStatus.OPEN)
        self.assertIsNotNone(body["published_at"])
        self.assertEqual(body["company"]["name"], "Acme Corp")
        self.assertEqual(len(body["skills"]), 1)
        self.assertEqual(body["skills"][0]["slug"], "python")

    def test_get_closed_job_detail_shows_closed_status(self):
        response = self.client.get(f"/api/v1/jobs/{self.closed_job.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], JobStatus.CLOSED)

    def test_get_missing_job_returns_404(self):
        response = self.client.get("/api/v1/jobs/00000000-0000-0000-0000-000000000099/")
        self.assertEqual(response.status_code, 404)

    def test_detail_does_not_require_authentication(self):
        response = self.client.get(f"/api/v1/jobs/{self.open_job.id}/")
        self.assertEqual(response.status_code, 200)
