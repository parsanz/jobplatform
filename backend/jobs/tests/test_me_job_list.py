from django.test import TestCase

from accounts.models import User, UserRole
from companies.models import Company
from jobs.models import JobStatus
from jobs.tests.helpers import access_token_for
from jobs.services import create_job
from reference_data.lookups import get_job_status
from skills.models import Skill


class MeJobListTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )
        self.company = Company.objects.create(owner=self.employer, name="Acme Corp")
        self.other_employer = User.objects.create_user(
            email="other@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )
        self.other_company = Company.objects.create(owner=self.other_employer, name="Other Corp")
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.skill_python, _ = Skill.objects.get_or_create(
            slug="python",
            defaults={
                "name_en": "Python",
                "name_fa": "پایتون",
                "code": "python",
            },
        )
        self.open_job = create_job(
            company=self.company,
            title="Backend Developer",
            description_md="Build APIs.",
            skill_ids=[self.skill_python.id],
        )
        self.closed_job = create_job(
            company=self.company,
            title="Frontend Developer",
            description_md="Build UI.",
            skill_ids=[self.skill_python.id],
        )
        self.closed_job.status = get_job_status(JobStatus.CLOSED)
        self.closed_job.save(update_fields=["status", "updated_at", "updated_by", "row_version"])

    def _token_for(self, user):
        return access_token_for(user)

    def test_list_returns_only_owned_jobs(self):
        token = self._token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/jobs/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body), 2)
        titles = {job["title"] for job in body}
        self.assertEqual(titles, {"Backend Developer", "Frontend Developer"})

    def test_list_includes_status_and_summary_fields(self):
        token = self._token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/jobs/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        closed = next(job for job in response.json() if job["title"] == "Frontend Developer")
        self.assertEqual(closed["status"], JobStatus.CLOSED)
        self.assertIn("id", closed)
        self.assertIn("published_at", closed)

    def test_list_excludes_other_employers_jobs(self):
        other_job = create_job(
            company=self.other_company,
            title="Other Corp Job",
            description_md="Not visible.",
            skill_ids=[self.skill_python.id],
        )
        token = self._token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/jobs/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        job_ids = {job["id"] for job in response.json()}
        self.assertNotIn(str(other_job.id), job_ids)

    def test_empty_list_returns_empty_array(self):
        token = self._token_for(self.other_employer)
        response = self.client.get(
            "/api/v1/me/jobs/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [])

    def test_seeker_cannot_list_jobs(self):
        token = self._token_for(self.seeker)
        response = self.client.get(
            "/api/v1/me/jobs/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_list_returns_401(self):
        response = self.client.get("/api/v1/me/jobs/")
        self.assertEqual(response.status_code, 401)
