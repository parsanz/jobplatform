from django.contrib import admin

from profiles.models import JobSeekerProfile


@admin.register(JobSeekerProfile)
class JobSeekerProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "user", "location", "created_at")
    search_fields = ("full_name", "user__email")
    readonly_fields = ("id", "created_at", "updated_at")
