from django.contrib import admin

from jobs.models import Job, JobSkill


class JobSkillInline(admin.TabularInline):
    model = JobSkill
    extra = 0
    readonly_fields = ("id",)


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "status", "employment_type", "published_at")
    list_filter = ("status", "employment_type")
    search_fields = ("title", "company__name")
    readonly_fields = ("id", "created_at", "updated_at", "published_at")
    inlines = [JobSkillInline]


@admin.register(JobSkill)
class JobSkillAdmin(admin.ModelAdmin):
    list_display = ("job", "skill")
    search_fields = ("job__title", "skill__name_en")
