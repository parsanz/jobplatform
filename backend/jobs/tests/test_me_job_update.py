import uuid

from django.test import TestCase

from accounts.models import User, UserRole
from companies.models import Company
from jobs.models import Job, JobSkill, JobStatus
from jobs.tests.helpers import access_token_for
from jobs.services import create_job
from skills.models import Skill


class MeJobUpdateTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )
        self.company = Company.objects.create(owner=self.employer, name="Acme Corp")
        self.skill_python, _ = Skill.objects.get_or_create(
            slug="python",
            defaults={
                "name_en": "Python",
                "name_fa": "پایتون",
            },
        )
        self.skill_react, _ = Skill.objects.get_or_create(
            slug="react",
            defaults={
                "name_en": "React",
                "name_fa": "ری‌اکت",
            },
        )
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
        self.job = create_job(
            company=self.company,
            title="Backend Developer",
            description_md="Build APIs with Django.",
            location="Tehran",
            employment_type="full_time",
            skill_ids=[self.skill_python.id, self.skill_react.id],
        )

    def _token_for(self, user):
        return access_token_for(user)

    def test_get_job_returns_owned_job(self):
        token = self._token_for(self.employer)
        response = self.client.get(
            f"/api/v1/me/jobs/{self.job.id}/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["title"], "Backend Developer")
        self.assertEqual(body["status"], JobStatus.OPEN)
        self.assertEqual(len(body["skills"]), 2)

    def test_patch_updates_job_fields_and_skills(self):
        token = self._token_for(self.employer)
        response = self.client.patch(
            f"/api/v1/me/jobs/{self.job.id}/",
            {
                "title": "Senior Backend Developer",
                "description_md": "Lead API development.",
                "location": "Isfahan",
                "employment_type": "contract",
                "skill_ids": [str(self.skill_python.id)],
            },
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["title"], "Senior Backend Developer")
        self.assertEqual(body["location"], "Isfahan")
        self.assertEqual(body["employment_type"], "contract")
        self.assertEqual(len(body["skills"]), 1)

        self.job.refresh_from_db()
        self.assertEqual(self.job.title, "Senior Backend Developer")
        self.assertEqual(JobSkill.objects.filter(job=self.job).count(), 1)

    def test_patch_closes_job_without_deleting(self):
        token = self._token_for(self.employer)
        response = self.client.patch(
            f"/api/v1/me/jobs/{self.job.id}/",
            {"status": JobStatus.CLOSED},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], JobStatus.CLOSED)
        self.assertTrue(Job.objects.filter(id=self.job.id).exists())

    def test_cannot_access_other_employers_job(self):
        token = self._token_for(self.other_employer)
        response = self.client.get(
            f"/api/v1/me/jobs/{self.job.id}/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 404)

        patch_response = self.client.patch(
            f"/api/v1/me/jobs/{self.job.id}/",
            {"title": "Hijacked"},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(patch_response.status_code, 404)

    def test_seeker_cannot_update_job(self):
        token = self._token_for(self.seeker)
        response = self.client.patch(
            f"/api/v1/me/jobs/{self.job.id}/",
            {"status": JobStatus.CLOSED},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_update_returns_401(self):
        response = self.client.patch(
            f"/api/v1/me/jobs/{self.job.id}/",
            {"status": JobStatus.CLOSED},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)

    def test_patch_rejects_unknown_job_id(self):
        token = self._token_for(self.employer)
        response = self.client.patch(
            f"/api/v1/me/jobs/{uuid.uuid4()}/",
            {"status": JobStatus.CLOSED},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 404)
