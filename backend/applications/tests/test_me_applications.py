from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase

from accounts.models import User, UserRole
from applications.models import Application, ApplicationStatus
from applications.services.apply import apply_to_job
from companies.models import Company
from jobs.services import create_job
from profiles.models import JobSeekerProfile, ProfileSkill, Resume
from profiles.tests.helpers import access_token_for
from skills.models import Skill


class MeApplicationTests(TestCase):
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
            defaults={"name_en": "Python", "name_fa": "پایتون"},
        )
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.profile = JobSeekerProfile.objects.create(
            user=self.seeker,
            full_name="Jane Doe",
        )
        ProfileSkill.objects.create(profile=self.profile, skill=self.skill_python)
        Resume.objects.create(
            profile=self.profile,
            file=SimpleUploadedFile("resume.pdf", b"%PDF-1.4 resume", content_type="application/pdf"),
            original_filename="resume.pdf",
            size_bytes=14,
        )
        self.job = create_job(
            company=self.company,
            title="Backend Developer",
            description_md="Build APIs.",
            skill_ids=[self.skill_python.id],
        )
        self.application = apply_to_job(user=self.seeker, job_id=self.job.id)

    def test_list_my_applications(self):
        token = access_token_for(self.seeker)
        response = self.client.get(
            "/api/v1/me/applications/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body), 1)
        self.assertEqual(body[0]["job"]["title"], "Backend Developer")
        self.assertEqual(body[0]["company"]["name"], "Acme Corp")
        self.assertEqual(body[0]["status"], ApplicationStatus.APPLIED)

    def test_get_my_application_detail(self):
        token = access_token_for(self.seeker)
        response = self.client.get(
            f"/api/v1/me/applications/{self.application.id}/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["snapshot"]["full_name"], "Jane Doe")
        self.assertIn("applied_at", body)

    def test_other_seeker_cannot_view_application(self):
        other = User.objects.create_user(
            email="other@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        token = access_token_for(other)
        response = self.client.get(
            f"/api/v1/me/applications/{self.application.id}/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 404)
