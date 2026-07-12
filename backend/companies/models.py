import uuid

from django.conf import settings
from django.db import models

from core.green_bank import GreenBankModel


class Company(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="company_id",
    )
    owner = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="company",
        db_column="owner_user_id",
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    website = models.URLField(blank=True, default="")
    location = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        db_table = "companies.company"
        ordering = ["name"]
        verbose_name_plural = "companies"

    def __str__(self) -> str:
        return self.name
