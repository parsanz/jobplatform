from django.db import transaction

from accounts.models import User, UserRole
from companies.models import Company
from profiles.models import JobSeekerProfile


def register_job_seeker(*, email: str, password: str, full_name: str) -> tuple[User, JobSeekerProfile]:
    with transaction.atomic():
        user = User.objects.create_user(
            email=email,
            password=password,
            role=UserRole.JOB_SEEKER,
        )
        profile = JobSeekerProfile.objects.create(
            user=user,
            full_name=full_name.strip(),
        )
    return user, profile


def register_employer(*, email: str, password: str, company_name: str) -> tuple[User, Company]:
    with transaction.atomic():
        user = User.objects.create_user(
            email=email,
            password=password,
            role=UserRole.EMPLOYER,
        )
        company = Company.objects.create(
            owner=user,
            name=company_name.strip(),
        )
    return user, company
