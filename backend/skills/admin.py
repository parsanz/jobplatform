from django.contrib import admin

from skills.models import Skill


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name_en", "name_fa", "slug", "id")
    search_fields = ("name_en", "name_fa", "slug")
    readonly_fields = ("id",)
