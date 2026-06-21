import uuid

from django.test import TestCase

from accounts.models import User, UserRole
from companies.models import Company
from jobs.models import Job, JobSkill, JobStatus
from jobs.tests.helpers import access_token_for
from skills.models import Skill


class MeJobCreateTests(TestCase):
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
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )

    def _token_for(self, user):
        return access_token_for(user)

    def _payload(self, **overrides):
        payload = {
            "title": "Backend Developer",
            "description_md": "Build APIs with Django.",
            "location": "Tehran",
            "employment_type": "full_time",
            "skill_ids": [str(self.skill_python.id), str(self.skill_react.id)],
        }
        payload.update(overrides)
        return payload

    def test_create_job_returns_open_job_with_skills(self):
        token = self._token_for(self.employer)
        response = self.client.post(
            "/api/v1/me/jobs/",
            self._payload(),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["title"], "Backend Developer")
        self.assertEqual(body["status"], JobStatus.OPEN)
        self.assertIsNotNone(body["published_at"])
        self.assertEqual(len(body["skills"]), 2)

        job = Job.objects.get(id=body["id"])
        self.assertEqual(job.company, self.company)
        self.assertEqual(JobSkill.objects.filter(job=job).count(), 2)

    def test_create_job_rejects_empty_title(self):
        token = self._token_for(self.employer)
        response = self.client.post(
            "/api/v1/me/jobs/",
            self._payload(title="   "),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)
        title_errors = [err for err in response.json()["errors"] if err["field"] == "title"]
        self.assertTrue(title_errors)

    def test_create_job_rejects_unknown_skill_ids(self):
        token = self._token_for(self.employer)
        response = self.client.post(
            "/api/v1/me/jobs/",
            self._payload(skill_ids=[str(uuid.uuid4())]),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)
        skill_errors = [err for err in response.json()["errors"] if err["field"] == "skill_ids"]
        self.assertTrue(skill_errors)

    def test_seeker_cannot_create_job(self):
        token = self._token_for(self.seeker)
        response = self.client.post(
            "/api/v1/me/jobs/",
            self._payload(),
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_create_returns_401(self):
        response = self.client.post(
            "/api/v1/me/jobs/",
            self._payload(),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)
