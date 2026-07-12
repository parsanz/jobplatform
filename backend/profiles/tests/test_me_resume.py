import io

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase

from accounts.models import User, UserRole
from profiles.models import JobSeekerProfile, Resume
from profiles.tests.helpers import access_token_for


class MeResumeTests(TestCase):
    def setUp(self):
        self.password = "StrongPass123!"
        self.seeker = User.objects.create_user(
            email="seeker@example.com",
            password=self.password,
            role=UserRole.JOB_SEEKER,
        )
        self.profile = JobSeekerProfile.objects.create(
            user=self.seeker,
            full_name="Jane Doe",
        )
        self.employer = User.objects.create_user(
            email="employer@example.com",
            password=self.password,
            role=UserRole.EMPLOYER,
        )

    def _pdf_file(self, name="resume.pdf", size=1024):
        return SimpleUploadedFile(
            name,
            b"%PDF-1.4 test content" + b"0" * max(size - 20, 0),
            content_type="application/pdf",
        )

    def test_upload_resume_stores_pdf_for_owner(self):
        token = access_token_for(self.seeker)
        response = self.client.post(
            "/api/v1/me/resume/",
            {"file": self._pdf_file()},
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertIsNotNone(body["resume"])
        self.assertEqual(body["resume"]["original_filename"], "resume.pdf")
        self.assertEqual(Resume.objects.filter(profile=self.profile).count(), 1)

    def test_upload_resume_rejects_non_pdf(self):
        token = access_token_for(self.seeker)
        response = self.client.post(
            "/api/v1/me/resume/",
            {
                "file": SimpleUploadedFile(
                    "resume.txt",
                    b"plain text",
                    content_type="text/plain",
                )
            },
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)

    def test_upload_resume_rejects_oversized_file(self):
        token = access_token_for(self.seeker)
        response = self.client.post(
            "/api/v1/me/resume/",
            {"file": self._pdf_file(size=Resume.MAX_SIZE_BYTES + 1)},
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(response.status_code, 400)

    def test_download_resume_streams_pdf_to_owner(self):
        token = access_token_for(self.seeker)
        upload_response = self.client.post(
            "/api/v1/me/resume/",
            {"file": self._pdf_file()},
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(upload_response.status_code, 200)

        download_response = self.client.get(
            "/api/v1/me/resume/download/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(download_response.status_code, 200)
        self.assertEqual(download_response["Content-Type"], "application/pdf")
        self.assertIn("attachment", download_response["Content-Disposition"])
        self.assertTrue(b"".join(download_response.streaming_content).startswith(b"%PDF"))

    def test_employer_cannot_download_seeker_resume(self):
        seeker_token = access_token_for(self.seeker)
        self.client.post(
            "/api/v1/me/resume/",
            {"file": self._pdf_file()},
            HTTP_AUTHORIZATION=f"Bearer {seeker_token}",
        )

        employer_token = access_token_for(self.employer)
        response = self.client.get(
            "/api/v1/me/resume/download/",
            HTTP_AUTHORIZATION=f"Bearer {employer_token}",
        )
        self.assertEqual(response.status_code, 403)
