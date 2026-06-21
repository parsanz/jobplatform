from django.db import migrations

SKILL_SEED = [
    ("Python", "python"),
    ("JavaScript", "javascript"),
    ("TypeScript", "typescript"),
    ("React", "react"),
    ("Django", "django"),
    ("SQL", "sql"),
    ("PostgreSQL", "postgresql"),
    ("Docker", "docker"),
    ("AWS", "aws"),
    ("Git", "git"),
    ("Agile", "agile"),
    ("Project Management", "project-management"),
    ("Customer Service", "customer-service"),
    ("Sales", "sales"),
    ("Marketing", "marketing"),
    ("Data Analysis", "data-analysis"),
    ("Excel", "excel"),
    ("Communication", "communication"),
    ("Leadership", "leadership"),
    ("Problem Solving", "problem-solving"),
    ("Node.js", "nodejs"),
    ("REST APIs", "rest-apis"),
    ("UI Design", "ui-design"),
    ("Technical Writing", "technical-writing"),
]


def seed_skills(apps, schema_editor):
    Skill = apps.get_model("skills", "Skill")
    for name, slug in SKILL_SEED:
        Skill.objects.get_or_create(slug=slug, defaults={"name": name})


def unseed_skills(apps, schema_editor):
    Skill = apps.get_model("skills", "Skill")
    slugs = [slug for _, slug in SKILL_SEED]
    Skill.objects.filter(slug__in=slugs).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("skills", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_skills, unseed_skills),
    ]
