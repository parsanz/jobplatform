from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase

from accounts.models import User, UserRole
from applications.models import ApplicationStatus
from applications.services.apply import apply_to_job
from companies.models import Company
from jobs.services import create_job
from profiles.models import JobSeekerProfile, ProfileSkill, Resume
from profiles.tests.helpers import access_token_for
from skills.models import Skill


class EmployerApplicationTests(TestCase):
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
            headline="Backend dev",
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
        self.other_job = create_job(
            company=self.other_company,
            title="Other Role",
            description_md="Other work.",
            skill_ids=[self.skill_python.id],
        )
        self.application = apply_to_job(user=self.seeker, job_id=self.job.id)

    def test_list_applicants_for_job(self):
        token = access_token_for(self.employer)
        response = self.client.get(
            f"/api/v1/me/jobs/{self.job.id}/applications/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(len(body), 1)
        self.assertEqual(body[0]["seeker"]["full_name"], "Jane Doe")
        self.assertEqual(body[0]["status"], ApplicationStatus.APPLIED)

    def test_list_company_applications_with_job_filter(self):
        token = access_token_for(self.employer)
        response = self.client.get(
            f"/api/v1/me/applications/?job_id={self.job.id}",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 1)

    def test_list_company_applications_with_status_filter(self):
        token = access_token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/applications/?status=applied",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 1)

        empty = self.client.get(
            "/api/v1/me/applications/?status=rejected",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(empty.status_code, 200)
        self.assertEqual(len(empty.json()), 0)

    def test_other_employer_cannot_list_job_applicants(self):
        token = access_token_for(self.other_employer)
        response = self.client.get(
            f"/api/v1/me/jobs/{self.job.id}/applications/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 404)

    def test_update_application_status(self):
        token = access_token_for(self.employer)
        response = self.client.patch(
            f"/api/v1/me/applications/{self.application.id}/status/",
            data={"status": "under_review"},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "under_review")

    def test_reject_requires_valid_transition(self):
        token = access_token_for(self.employer)
        response = self.client.patch(
            f"/api/v1/me/applications/{self.application.id}/status/",
            data={"status": "accepted"},
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)

    def test_download_applicant_resume(self):
        token = access_token_for(self.employer)
        response = self.client.get(
            f"/api/v1/me/applications/{self.application.id}/resume/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")

    def test_seeker_cannot_access_employer_resume_endpoint(self):
        token = access_token_for(self.seeker)
        response = self.client.get(
            f"/api/v1/me/applications/{self.application.id}/resume/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 403)

    def test_other_employer_cannot_download_resume(self):
        token = access_token_for(self.other_employer)
        response = self.client.get(
            f"/api/v1/me/applications/{self.application.id}/resume/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 404)
