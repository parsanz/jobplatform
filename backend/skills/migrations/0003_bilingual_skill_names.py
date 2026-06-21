from django.db import migrations, models

# slug -> (name_en, name_fa) — must cover all rows seeded in 0002
BILINGUAL_BY_SLUG = {
    "python": ("Python", "پایتون"),
    "javascript": ("JavaScript", "جاوااسکریپت"),
    "typescript": ("TypeScript", "تایپ‌اسکریپت"),
    "react": ("React", "ری‌اکت"),
    "django": ("Django", "جنگو"),
    "sql": ("SQL", "اس‌کیو‌ال"),
    "postgresql": ("PostgreSQL", "پستگرس"),
    "docker": ("Docker", "داکر"),
    "aws": ("AWS", "آمازون وب‌سرویس"),
    "git": ("Git", "گیت"),
    "agile": ("Agile", "چابک"),
    "project-management": ("Project Management", "مدیریت پروژه"),
    "customer-service": ("Customer Service", "خدمات مشتری"),
    "sales": ("Sales", "فروش"),
    "marketing": ("Marketing", "بازاریابی"),
    "data-analysis": ("Data Analysis", "تحلیل داده"),
    "excel": ("Excel", "اکسل"),
    "communication": ("Communication", "ارتباطات"),
    "leadership": ("Leadership", "رهبری"),
    "problem-solving": ("Problem Solving", "حل مسئله"),
    "nodejs": ("Node.js", "نود.جی‌اس"),
    "rest-apis": ("REST APIs", "رابط‌های REST"),
    "ui-design": ("UI Design", "طراحی رابط کاربری"),
    "technical-writing": ("Technical Writing", "نگارش فنی"),
}


def forwards(apps, schema_editor):
    Skill = apps.get_model("skills", "Skill")
    for skill in Skill.objects.all():
        en, fa = BILINGUAL_BY_SLUG.get(
            skill.slug,
            (skill.name, skill.name),
        )
        skill.name_en = en
        skill.name_fa = fa
        skill.save(update_fields=["name_en", "name_fa"])


def backwards(apps, schema_editor):
    Skill = apps.get_model("skills", "Skill")
    for skill in Skill.objects.all():
        skill.name = skill.name_en
        skill.save(update_fields=["name"])


class Migration(migrations.Migration):
    dependencies = [
        ("skills", "0002_seed_skills"),
    ]

    operations = [
        migrations.AddField(
            model_name="skill",
            name="name_en",
            field=models.CharField(max_length=128, null=True),
        ),
        migrations.AddField(
            model_name="skill",
            name="name_fa",
            field=models.CharField(max_length=128, null=True),
        ),
        migrations.RunPython(forwards, backwards),
        migrations.RemoveField(
            model_name="skill",
            name="name",
        ),
        migrations.AlterField(
            model_name="skill",
            name="name_en",
            field=models.CharField(max_length=128, unique=True),
        ),
        migrations.AlterField(
            model_name="skill",
            name="name_fa",
            field=models.CharField(max_length=128),
        ),
        migrations.AlterModelOptions(
            name="skill",
            options={"ordering": ["name_en"]},
        ),
    ]
