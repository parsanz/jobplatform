# Generated manually for Epic 5

import django.db.models.deletion
import uuid
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("jobs", "0001_initial"),
        ("profiles", "0002_profileskill_resume"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Application",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("status", models.CharField(
                    choices=[
                        ("applied", "Applied"),
                        ("under_review", "Under review"),
                        ("accepted", "Accepted"),
                        ("rejected", "Rejected"),
                    ],
                    default="applied",
                    max_length=20,
                )),
                ("snapshot", models.JSONField()),
                ("applied_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("job", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="applications", to="jobs.job")),
                ("profile", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="applications", to="profiles.jobseekerprofile")),
            ],
            options={"ordering": ["-applied_at"]},
        ),
        migrations.CreateModel(
            name="ApplicationStatusHistory",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("from_status", models.CharField(blank=True, choices=[
                    ("applied", "Applied"),
                    ("under_review", "Under review"),
                    ("accepted", "Accepted"),
                    ("rejected", "Rejected"),
                ], default="", max_length=20)),
                ("to_status", models.CharField(choices=[
                    ("applied", "Applied"),
                    ("under_review", "Under review"),
                    ("accepted", "Accepted"),
                    ("rejected", "Rejected"),
                ], max_length=20)),
                ("changed_at", models.DateTimeField(auto_now_add=True)),
                ("application", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="status_history", to="applications.application")),
                ("changed_by", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="application_status_changes", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["changed_at"]},
        ),
        migrations.AddConstraint(
            model_name="application",
            constraint=models.UniqueConstraint(fields=("job", "profile"), name="applications_application_job_profile_uniq"),
        ),
    ]
