from django.db import migrations, models


REFERENCE_SEED = {
    "UserRole": [
        ("job_seeker", "کارجو", 1),
        ("employer", "کارفرما", 2),
    ],
    "ApplicationStatus": [
        ("applied", "ارسال‌شده", 1),
        ("under_review", "در حال بررسی", 2),
        ("accepted", "پذیرفته‌شده", 3),
        ("rejected", "رد شده", 4),
    ],
    "JobStatus": [
        ("open", "باز", 1),
        ("closed", "بسته", 2),
    ],
    "EmploymentType": [
        ("full_time", "تمام‌وقت", 1),
        ("part_time", "پاره‌وقت", 2),
        ("contract", "قراردادی", 3),
        ("internship", "کارآموزی", 4),
    ],
    "AuthProviderType": [
        ("google", "گوگل", 1),
        ("linkedin", "لینکدین", 2),
    ],
}


def seed_reference_data(apps, schema_editor):
    for model_name, rows in REFERENCE_SEED.items():
        model = apps.get_model("reference_data", model_name)
        for code, title_fa, display_order in rows:
            model.objects.get_or_create(
                code=code,
                defaults={
                    "title_fa": title_fa,
                    "display_order": display_order,
                    "is_active": True,
                },
            )


def unseed_reference_data(apps, schema_editor):
    for model_name, rows in REFERENCE_SEED.items():
        model = apps.get_model("reference_data", model_name)
        codes = [row[0] for row in rows]
        model.objects.filter(code__in=codes).delete()


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.RunSQL(
            sql='CREATE SCHEMA IF NOT EXISTS reference_data;',
            reverse_sql='DROP SCHEMA IF EXISTS reference_data CASCADE;',
        ),
        migrations.CreateModel(
            name="UserRole",
            fields=[
                ("user_role_id", models.AutoField(db_column="user_role_id", primary_key=True, serialize=False)),
                ("code", models.CharField(max_length=64, unique=True)),
                ("title_fa", models.CharField(max_length=255)),
                ("is_active", models.BooleanField(default=True)),
                ("display_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True, null=True)),
            ],
            options={
                "db_table": "reference_data.user_role",
                "ordering": ["display_order", "code"],
            },
        ),
        migrations.CreateModel(
            name="ApplicationStatus",
            fields=[
                ("application_status_id", models.AutoField(db_column="application_status_id", primary_key=True, serialize=False)),
                ("code", models.CharField(max_length=64, unique=True)),
                ("title_fa", models.CharField(max_length=255)),
                ("is_active", models.BooleanField(default=True)),
                ("display_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True, null=True)),
            ],
            options={
                "db_table": "reference_data.application_status",
                "ordering": ["display_order", "code"],
            },
        ),
        migrations.CreateModel(
            name="JobStatus",
            fields=[
                ("job_status_id", models.AutoField(db_column="job_status_id", primary_key=True, serialize=False)),
                ("code", models.CharField(max_length=64, unique=True)),
                ("title_fa", models.CharField(max_length=255)),
                ("is_active", models.BooleanField(default=True)),
                ("display_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True, null=True)),
            ],
            options={
                "db_table": "reference_data.job_status",
                "ordering": ["display_order", "code"],
            },
        ),
        migrations.CreateModel(
            name="EmploymentType",
            fields=[
                ("employment_type_id", models.AutoField(db_column="employment_type_id", primary_key=True, serialize=False)),
                ("code", models.CharField(max_length=64, unique=True)),
                ("title_fa", models.CharField(max_length=255)),
                ("is_active", models.BooleanField(default=True)),
                ("display_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True, null=True)),
            ],
            options={
                "db_table": "reference_data.employment_type",
                "ordering": ["display_order", "code"],
            },
        ),
        migrations.CreateModel(
            name="AuthProviderType",
            fields=[
                ("auth_provider_type_id", models.AutoField(db_column="auth_provider_type_id", primary_key=True, serialize=False)),
                ("code", models.CharField(max_length=64, unique=True)),
                ("title_fa", models.CharField(max_length=255)),
                ("is_active", models.BooleanField(default=True)),
                ("display_order", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True, null=True)),
            ],
            options={
                "db_table": "reference_data.auth_provider_type",
                "ordering": ["display_order", "code"],
            },
        ),
        migrations.RunPython(seed_reference_data, unseed_reference_data),
    ]
