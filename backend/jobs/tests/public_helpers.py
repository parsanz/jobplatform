import uuid

from django.test import TestCase
from django.utils import timezone

from accounts.models import AuthProvider, AuthProviderType, User, UserRole
from companies.models import Company
from jobs.models import Job, JobSkill, JobStatus
from reference_data.lookups import get_auth_provider_type, get_employment_type, get_job_status
from skills.models import Skill


def access_token_for(user) -> str:
    from rest_framework_simplejwt.tokens import RefreshToken

    return str(RefreshToken.for_user(user).access_token)


class PublicJobTestMixin:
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
        self.skill_react, _ = Skill.objects.get_or_create(
            slug="react",
            defaults={"name_en": "React", "name_fa": "ری‌اکت", "code": "react"},
        )

    def create_job(
        self,
        *,
        title: str,
        description_md: str = "Job description",
        location: str = "Tehran",
        employment_type: str = "full_time",
        status: str = JobStatus.OPEN,
        skill=None,
    ) -> Job:
        job = Job.objects.create(
            company=self.company,
            title=title,
            description_md=description_md,
            location=location,
            employment_type=get_employment_type(employment_type) if employment_type else None,
            status=get_job_status(status),
            published_at=timezone.now(),
        )
        JobSkill.objects.create(job=job, skill=skill or self.skill_python)
        return job
