"""Green Bank database standards — shared model base and managers."""

from __future__ import annotations

import uuid
from contextvars import ContextVar

from django.db import models
from django.utils import timezone

current_actor_id: ContextVar[uuid.UUID | None] = ContextVar("current_actor_id", default=None)


class SoftDeleteQuerySet(models.QuerySet):
    def delete(self):
        return super().update(
            is_deleted=True,
            deleted_at=timezone.now(),
            deleted_by=current_actor_id.get(),
        )

    def hard_delete(self):
        return super().delete()


class SoftDeleteManager(models.Manager):
    def get_queryset(self):
        return SoftDeleteQuerySet(self.model, using=self._db).filter(is_deleted=False)


class GreenBankModel(models.Model):
    """Common operational columns required by Green Bank standards."""

    row_number = models.BigIntegerField(unique=True, db_index=True, editable=False, null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now, db_index=True)
    created_by = models.UUIDField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    updated_by = models.UUIDField(null=True, blank=True)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    deleted_by = models.UUIDField(null=True, blank=True)
    source_system = models.CharField(max_length=64, blank=True, default="jobplatform")
    row_version = models.PositiveIntegerField(default=0)

    objects = SoftDeleteManager()
    all_objects = models.Manager()

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        actor = current_actor_id.get()
        if self._state.adding:
            if actor and not self.created_by:
                self.created_by = actor
        else:
            if actor:
                self.updated_by = actor
            self.row_version = (self.row_version or 0) + 1
        super().save(*args, **kwargs)

    def delete(self, using=None, keep_parents=False):
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.deleted_by = current_actor_id.get()
        self.save(
            update_fields=["is_deleted", "deleted_at", "deleted_by", "updated_at", "updated_by", "row_version"]
        )

    def hard_delete(self, using=None, keep_parents=False):
        return super().delete(using=using, keep_parents=keep_parents)


class GreenBankReferenceModel(models.Model):
    """Base for reference_data schema lookup tables (integer PK + code)."""

    code = models.CharField(max_length=64, unique=True)
    title_fa = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)

    class Meta:
        abstract = True

    def __str__(self) -> str:
        return self.code
