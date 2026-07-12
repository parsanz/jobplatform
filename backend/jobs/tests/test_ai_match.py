from django.test import TestCase

from accounts.models import User, UserRole
from companies.models import Company
from jobs.services import create_job
from profiles.models import JobSeekerProfile, ProfileSkill
from profiles.tests.helpers import access_token_for
from skills.models import Skill


class JobAiMatchTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )
        self.company = Company.objects.create(owner=self.employer, name="Acme Corp")
        self.skill, _ = Skill.objects.get_or_create(
            slug="python",
            defaults={"name_en": "Python", "name_fa": "پایتون", "code": "python"},
        )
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
        )
        ProfileSkill.objects.create(profile=self.profile, skill=self.skill)
        self.job = create_job(
            company=self.company,
            title="Backend Developer",
            description_md="Build APIs with Python.",
            location="Tehran",
            employment_type="full_time",
            skill_ids=[self.skill.id],
        )

    def test_ai_match_returns_bullets_with_fallback(self):
        token = access_token_for(self.seeker)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/ai-match/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIn("summary", body)
        self.assertGreaterEqual(len(body["bullets"]), 1)
        self.assertEqual(body["provider"], "fallback")
        self.assertIn("Python", body["matched_skills"])

    def test_employer_cannot_request_ai_match(self):
        token = access_token_for(self.employer)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/ai-match/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)
