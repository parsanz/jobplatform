"""
Seed local demo companies + open jobs for browsing / AI-match demos.

Usage (from backend/):
  python manage.py seed_demo_data
  python manage.py seed_demo_data --password "YourPass123!"
  python manage.py seed_demo_data --flush-demo   # delete previous demo rows first
"""

from __future__ import annotations

from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import User, UserRole
from companies.models import Company
from jobs.models import Job
from jobs.services import create_job
from reference_data.lookups import get_user_role
from skills.models import Skill

DEMO_PASSWORD_DEFAULT = "DemoPass123!"

# Stable emails so re-runs are idempotent.
DEMO_COMPANIES = [
    {
        "owner_email": "demo.employer.digikala@jobplatform.local",
        "company_name": "دیجی‌کالا",
        "description": "بزرگ‌ترین فروشگاه آنلاین ایران — تیم محصول و مهندسی.",
        "website": "https://www.digikala.com",
        "location": "تهران",
    },
    {
        "owner_email": "demo.employer.snapp@jobplatform.local",
        "company_name": "اسنپ",
        "description": "سوپراپ حمل‌ونقل، غذا و خدمات شهری.",
        "website": "https://snapp.ir",
        "location": "تهران",
    },
    {
        "owner_email": "demo.employer.tapsi@jobplatform.local",
        "company_name": "تپسی",
        "description": "پلتفرم حمل‌ونقل هوشمند و لجستیک.",
        "website": "https://tapsi.ir",
        "location": "تهران",
    },
    {
        "owner_email": "demo.employer.cafe@jobplatform.local",
        "company_name": "کافه‌بازار",
        "description": "بازار اندروید ایرانی و خدمات توسعه‌دهندگان.",
        "website": "https://cafebazaar.ir",
        "location": "تهران",
    },
    {
        "owner_email": "demo.employer.torob@jobplatform.local",
        "company_name": "ترب",
        "description": "موتور جستجوی قیمت کالا در فروشگاه‌های آنلاین.",
        "website": "https://torob.com",
        "location": "تهران",
    },
]

DEMO_JOBS = [
    {
        "company_name": "دیجی‌کالا",
        "title": "Backend Developer (Django)",
        "location": "تهران",
        "employment_type": "full_time",
        "skill_slugs": ["python", "django", "postgresql", "rest-apis", "docker"],
        "description_md": (
            "## درباره نقش\n"
            "توسعه و نگهداری APIهای فروشگاه و سرویس‌های سفارش.\n\n"
            "## مسئولیت‌ها\n"
            "- طراحی endpointهای REST\n"
            "- بهینه‌سازی کوئری‌های PostgreSQL\n"
            "- همکاری با تیم فرانت‌اند\n\n"
            "## مهارت‌های لازم\n"
            "Python، Django، PostgreSQL، Docker"
        ),
    },
    {
        "company_name": "دیجی‌کالا",
        "title": "Frontend Engineer (React)",
        "location": "تهران / دورکاری",
        "employment_type": "full_time",
        "skill_slugs": ["javascript", "typescript", "react", "ui-design", "git"],
        "description_md": (
            "## درباره نقش\n"
            "ساخت تجربه کاربری صفحات محصول و چک‌اوت.\n\n"
            "## مهارت‌ها\n"
            "React، TypeScript، آشنایی با طراحی UI"
        ),
    },
    {
        "company_name": "اسنپ",
        "title": "Data Analyst",
        "location": "تهران",
        "employment_type": "full_time",
        "skill_slugs": ["data-analysis", "sql", "excel", "python", "communication"],
        "description_md": (
            "## درباره نقش\n"
            "تحلیل رفتار کاربران و گزارش‌دهی به تیم محصول.\n\n"
            "## مهارت‌ها\n"
            "SQL، Excel، Python، توانایی روایت داده"
        ),
    },
    {
        "company_name": "اسنپ",
        "title": "Node.js Backend Developer",
        "location": "تهران",
        "employment_type": "contract",
        "skill_slugs": ["nodejs", "javascript", "rest-apis", "docker", "aws"],
        "description_md": (
            "## درباره نقش\n"
            "توسعه میکروسرویس‌های سفارش و نوتیفیکیشن.\n\n"
            "## مهارت‌ها\n"
            "Node.js، REST APIs، Docker، AWS"
        ),
    },
    {
        "company_name": "تپسی",
        "title": "DevOps Engineer",
        "location": "تهران",
        "employment_type": "full_time",
        "skill_slugs": ["docker", "aws", "git", "problem-solving"],
        "description_md": (
            "## درباره نقش\n"
            "پایداری زیرساخت، CI/CD و مانیتورینگ سرویس‌ها.\n\n"
            "## مهارت‌ها\n"
            "Docker، AWS، Git، حل مسئله"
        ),
    },
    {
        "company_name": "تپسی",
        "title": "Product Manager",
        "location": "تهران",
        "employment_type": "full_time",
        "skill_slugs": ["project-management", "agile", "communication", "leadership"],
        "description_md": (
            "## درباره نقش\n"
            "تعریف roadmap ویژگی‌های اپلیکیشن راننده و مسافر.\n\n"
            "## مهارت‌ها\n"
            "مدیریت پروژه، Agile، ارتباطات، رهبری"
        ),
    },
    {
        "company_name": "کافه‌بازار",
        "title": "Android / Mobile-minded Frontend",
        "location": "تهران",
        "employment_type": "full_time",
        "skill_slugs": ["javascript", "typescript", "react", "ui-design", "communication"],
        "description_md": (
            "## درباره نقش\n"
            "بهبود پنل توسعه‌دهندگان و داشبورد انتشار اپ.\n\n"
            "## مهارت‌ها\n"
            "React، TypeScript، UI Design"
        ),
    },
    {
        "company_name": "کافه‌بازار",
        "title": "Technical Writer",
        "location": "دورکاری",
        "employment_type": "part_time",
        "skill_slugs": ["technical-writing", "communication", "git"],
        "description_md": (
            "## درباره نقش\n"
            "نگارش مستندات API و راهنمای انتشار برای توسعه‌دهندگان.\n\n"
            "## مهارت‌ها\n"
            "Technical Writing، Communication"
        ),
    },
    {
        "company_name": "ترب",
        "title": "Full-stack Developer",
        "location": "تهران",
        "employment_type": "full_time",
        "skill_slugs": ["python", "django", "react", "postgresql", "rest-apis"],
        "description_md": (
            "## درباره نقش\n"
            "ساخت فیچرهای جستجو و مقایسه قیمت end-to-end.\n\n"
            "## مهارت‌ها\n"
            "Django، React، PostgreSQL، REST APIs"
        ),
    },
    {
        "company_name": "ترب",
        "title": "Marketing Specialist",
        "location": "تهران",
        "employment_type": "internship",
        "skill_slugs": ["marketing", "communication", "excel", "sales"],
        "description_md": (
            "## درباره نقش\n"
            "کمک به کمپین‌های رشد و محتوا برای جذب کاربر.\n\n"
            "## مهارت‌ها\n"
            "Marketing، Communication، Excel"
        ),
    },
]

DEMO_SEEKER = {
    "email": "demo.seeker@jobplatform.local",
    "full_name": "سارا رضایی",
    "headline": "Backend developer · Python/Django",
    "location": "تهران",
    "bio": "علاقه‌مند به APIها، دیتابیس و محصول‌های مقیاس‌پذیر.",
    "skill_slugs": ["python", "django", "postgresql", "rest-apis", "docker", "git"],
}


def _skill_ids_for(slugs: list[str]) -> list:
    skills = list(Skill.objects.filter(slug__in=slugs))
    found = {s.slug for s in skills}
    missing = [slug for slug in slugs if slug not in found]
    return [s.id for s in skills], missing


class Command(BaseCommand):
    help = "Seed demo employers, companies, jobs (and one seeker) for local demos."

    def add_arguments(self, parser):
        parser.add_argument(
            "--password",
            default=DEMO_PASSWORD_DEFAULT,
            help=f"Password for all demo users (default: {DEMO_PASSWORD_DEFAULT})",
        )
        parser.add_argument(
            "--flush-demo",
            action="store_true",
            help="Delete previous demo users/companies/jobs before seeding.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        password = options["password"]
        if options["flush_demo"]:
            self._flush_demo()

        company_by_name: dict[str, Company] = {}
        created_companies = 0
        for item in DEMO_COMPANIES:
            company, created = self._ensure_company(item, password)
            company_by_name[item["company_name"]] = company
            if created:
                created_companies += 1

        created_jobs = 0
        skipped_jobs = 0
        warnings: list[str] = []
        for job_spec in DEMO_JOBS:
            company = company_by_name[job_spec["company_name"]]
            if Job.objects.filter(company=company, title=job_spec["title"]).exists():
                skipped_jobs += 1
                continue
            skill_ids, missing = _skill_ids_for(job_spec["skill_slugs"])
            if missing:
                warnings.append(
                    f"{job_spec['title']}: missing skills {', '.join(missing)} (using available only)"
                )
            create_job(
                company=company,
                title=job_spec["title"],
                description_md=job_spec["description_md"],
                location=job_spec["location"],
                employment_type=job_spec["employment_type"],
                skill_ids=skill_ids,
            )
            created_jobs += 1

        seeker_created = self._ensure_seeker(password)

        self.stdout.write(self.style.SUCCESS("Demo seed complete."))
        self.stdout.write(f"  Companies created/ensured: {created_companies}/{len(DEMO_COMPANIES)}")
        self.stdout.write(f"  Jobs created: {created_jobs} (skipped existing: {skipped_jobs})")
        self.stdout.write(
            f"  Seeker: {DEMO_SEEKER['email']} ({'created' if seeker_created else 'exists'})"
        )
        self.stdout.write(f"  Demo password: {password}")
        self.stdout.write("  Employer logins:")
        for item in DEMO_COMPANIES:
            self.stdout.write(f"    - {item['owner_email']}")
        for warning in warnings:
            self.stdout.write(self.style.WARNING(f"  Warning: {warning}"))

    def _flush_demo(self):
        emails = [c["owner_email"] for c in DEMO_COMPANIES] + [DEMO_SEEKER["email"]]
        deleted, _ = User.objects.filter(email__in=emails).delete()
        self.stdout.write(self.style.WARNING(f"Flushed demo users (cascade): {deleted} objects"))

    def _ensure_company(self, item: dict, password: str) -> tuple[Company, bool]:
        email = item["owner_email"]
        user = User.objects.filter(email__iexact=email).first()
        created = False
        if user is None:
            user = User.objects.create_user(
                email=email,
                password=password,
                role=get_user_role(UserRole.EMPLOYER),
            )
            created = True
        else:
            # Keep password predictable for local demos when re-seeding
            user.set_password(password)
            user.save(update_fields=["password"])

        company, company_created = Company.objects.get_or_create(
            owner=user,
            defaults={
                "name": item["company_name"],
                "description": item["description"],
                "website": item["website"],
                "location": item["location"],
            },
        )
        if not company_created:
            company.name = item["company_name"]
            company.description = item["description"]
            company.website = item["website"]
            company.location = item["location"]
            company.save()
        return company, created or company_created

    def _ensure_seeker(self, password: str) -> bool:
        from profiles.models import JobSeekerProfile, ProfileSkill

        email = DEMO_SEEKER["email"]
        user = User.objects.filter(email__iexact=email).first()
        created = False
        if user is None:
            user = User.objects.create_user(
                email=email,
                password=password,
                role=get_user_role(UserRole.JOB_SEEKER),
            )
            created = True
        else:
            user.set_password(password)
            user.save(update_fields=["password"])

        profile, _ = JobSeekerProfile.objects.get_or_create(
            user=user,
            defaults={
                "full_name": DEMO_SEEKER["full_name"],
                "headline": DEMO_SEEKER["headline"],
                "location": DEMO_SEEKER["location"],
                "bio": DEMO_SEEKER["bio"],
            },
        )
        profile.full_name = DEMO_SEEKER["full_name"]
        profile.headline = DEMO_SEEKER["headline"]
        profile.location = DEMO_SEEKER["location"]
        profile.bio = DEMO_SEEKER["bio"]
        profile.save()

        skill_ids, _ = _skill_ids_for(DEMO_SEEKER["skill_slugs"])
        ProfileSkill.objects.filter(profile=profile).exclude(skill_id__in=skill_ids).delete()
        existing = set(
            ProfileSkill.objects.filter(profile=profile).values_list("skill_id", flat=True)
        )
        ProfileSkill.objects.bulk_create(
            [
                ProfileSkill(profile=profile, skill_id=skill_id)
                for skill_id in skill_ids
                if skill_id not in existing
            ],
            ignore_conflicts=True,
        )
        return created
