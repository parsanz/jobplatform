from django.test import TestCase

from accounts.models import User, UserRole
from applications.models import Application, ApplicationStatus, ApplicationStatusHistory
from applications.services.apply import apply_to_job
from applications.services.status import StatusTransitionError, transition_application
from companies.models import Company
from jobs.services import create_job
from profiles.models import JobSeekerProfile, ProfileSkill, Resume
from django.core.files.uploadedfile import SimpleUploadedFile
from skills.models import Skill


class ApplicationStatusServiceTests(TestCase):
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

    def test_applied_to_under_review(self):
        updated = transition_application(
            application=self.application,
            new_status=ApplicationStatus.UNDER_REVIEW,
            changed_by=self.employer,
        )
        self.assertEqual(updated.status_code, ApplicationStatus.UNDER_REVIEW)
        self.assertTrue(
            ApplicationStatusHistory.objects.filter(
                application=self.application,
                from_status__code=ApplicationStatus.APPLIED,
                to_status__code=ApplicationStatus.UNDER_REVIEW,
            ).exists()
        )

    def test_applied_to_rejected(self):
        updated = transition_application(
            application=self.application,
            new_status=ApplicationStatus.REJECTED,
            changed_by=self.employer,
        )
        self.assertEqual(updated.status_code, ApplicationStatus.REJECTED)

    def test_under_review_to_accepted(self):
        transition_application(
            application=self.application,
            new_status=ApplicationStatus.UNDER_REVIEW,
            changed_by=self.employer,
        )
        self.application.refresh_from_db()
        updated = transition_application(
            application=self.application,
            new_status=ApplicationStatus.ACCEPTED,
            changed_by=self.employer,
        )
        self.assertEqual(updated.status_code, ApplicationStatus.ACCEPTED)

    def test_rejects_invalid_transition(self):
        with self.assertRaises(StatusTransitionError) as ctx:
            transition_application(
                application=self.application,
                new_status=ApplicationStatus.ACCEPTED,
                changed_by=self.employer,
            )
        self.assertEqual(ctx.exception.code, "invalid_transition")

    def test_terminal_status_blocks_changes(self):
        transition_application(
            application=self.application,
            new_status=ApplicationStatus.REJECTED,
            changed_by=self.employer,
        )
        self.application.refresh_from_db()
        with self.assertRaises(StatusTransitionError) as ctx:
            transition_application(
                application=self.application,
                new_status=ApplicationStatus.UNDER_REVIEW,
                changed_by=self.employer,
            )
        self.assertEqual(ctx.exception.code, "terminal_status")
