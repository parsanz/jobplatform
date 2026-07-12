from django.test import TestCase
from django.utils import timezone

from accounts.models import User, UserRole
from companies.models import Company
from jobs.models import Job, JobStatus
from reference_data.lookups import get_job_status
from jobs.tests.public_helpers import PublicJobTestMixin


class PublicCompanyTests(PublicJobTestMixin, TestCase):
    def setUp(self):
        super().setUp()
        self.open_job = self.create_job(title="Backend Developer")
        self.closed_job = self.create_job(title="Closed Role", status=JobStatus.CLOSED)

    def test_get_public_company_is_public(self):
        response = self.client.get(f"/api/v1/companies/{self.company.id}/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["name"], "Acme Corp")
        self.assertEqual(body["open_jobs_count"], 1)

    def test_get_public_company_not_found(self):
        response = self.client.get(
            "/api/v1/companies/00000000-0000-0000-0000-000000000001/"
        )
        self.assertEqual(response.status_code, 404)

    def test_list_jobs_filters_by_company_id(self):
        other_employer = User.objects.create_user(
            email="other@example.com",
            password="StrongPass123!",
            role=UserRole.EMPLOYER,
        )
        other_company = Company.objects.create(owner=other_employer, name="Other Corp")
        Job.objects.create(
            company=other_company,
            title="Other Job",
            description_md="Other",
            status=get_job_status(JobStatus.OPEN),
            published_at=timezone.now(),
        )

        response = self.client.get(f"/api/v1/jobs/?company_id={self.company.id}")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["count"], 1)
        self.assertEqual(body["results"][0]["title"], "Backend Developer")
