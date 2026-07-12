import uuid

from django.db import models

from core.green_bank import GreenBankModel


class Skill(GreenBankModel):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        db_column="skill_id",
    )
    name_en = models.CharField(max_length=128, unique=True)
    name_fa = models.CharField(max_length=128)
    slug = models.SlugField(max_length=128, unique=True)
    code = models.SlugField(max_length=128, unique=True, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "reference_data.skill"
        ordering = ["display_order", "name_en"]

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = self.slug
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name_en
