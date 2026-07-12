from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase

from accounts.models import User, UserRole
from applications.models import Application, ApplicationStatus
from companies.models import Company
from jobs.models import Job, JobSkill, JobStatus
from jobs.services import create_job
from reference_data.lookups import get_job_status
from profiles.models import JobSeekerProfile, ProfileSkill, Resume
from profiles.tests.helpers import access_token_for
from skills.models import Skill


class ApplyTestMixin:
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
            location="Tehran",
            employment_type="full_time",
            skill_ids=[self.skill_python.id],
        )


class JobApplyTests(ApplyTestMixin, TestCase):
    def test_apply_creates_application_with_snapshot(self):
        token = access_token_for(self.seeker)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/apply/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertEqual(body["status"], ApplicationStatus.APPLIED)
        self.assertEqual(body["job"]["title"], "Backend Developer")
        self.assertEqual(body["company"]["name"], "Acme Corp")
        self.assertEqual(body["snapshot"]["full_name"], "Jane Doe")
        self.assertEqual(len(body["snapshot"]["skills"]), 1)
        self.assertEqual(Application.objects.count(), 1)

    def test_apply_rejects_duplicate_application(self):
        token = access_token_for(self.seeker)
        url = f"/api/v1/jobs/{self.job.id}/apply/"
        self.client.post(url, HTTP_AUTHORIZATION=f"Bearer {token}")
        response = self.client.post(url, HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(response.status_code, 400)

    def test_apply_rejects_closed_job(self):
        self.job.status = get_job_status(JobStatus.CLOSED)
        self.job.save(update_fields=["status", "updated_at", "updated_by", "row_version"])
        token = access_token_for(self.seeker)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/apply/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)

    def test_apply_rejects_incomplete_profile_without_resume(self):
        Resume.objects.filter(profile=self.profile).delete()
        token = access_token_for(self.seeker)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/apply/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)

    def test_apply_rejects_incomplete_profile_without_skills(self):
        ProfileSkill.objects.filter(profile=self.profile).delete()
        token = access_token_for(self.seeker)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/apply/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)

    def test_employer_cannot_apply(self):
        token = access_token_for(self.employer)
        response = self.client.post(
            f"/api/v1/jobs/{self.job.id}/apply/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)
