from django.contrib import admin

from profiles.models import JobSeekerProfile, ProfileSkill, Resume


@admin.register(JobSeekerProfile)
class JobSeekerProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "user", "location", "created_at")
    search_fields = ("full_name", "user__email")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(ProfileSkill)
class ProfileSkillAdmin(admin.ModelAdmin):
    list_display = ("profile", "skill")
    search_fields = ("profile__full_name", "skill__name_en", "skill__name_fa")


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ("original_filename", "profile", "size_bytes", "uploaded_at")
    search_fields = ("original_filename", "profile__full_name", "profile__user__email")
    readonly_fields = ("id", "uploaded_at")
