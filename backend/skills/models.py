import uuid

from django.db import models


class Skill(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name_en = models.CharField(max_length=128, unique=True)
    name_fa = models.CharField(max_length=128)
    slug = models.SlugField(max_length=128, unique=True)

    class Meta:
        ordering = ["name_en"]

    def __str__(self) -> str:
        return self.name_en
