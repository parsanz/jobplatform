from django.contrib import admin

from applications.models import Application, ApplicationStatusHistory


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("profile", "job", "status", "applied_at")
    list_filter = ("status",)
    search_fields = ("profile__full_name", "job__title", "profile__user__email")
    readonly_fields = ("id", "applied_at", "updated_at", "snapshot")


@admin.register(ApplicationStatusHistory)
class ApplicationStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ("application", "from_status", "to_status", "changed_by", "changed_at")
    readonly_fields = ("id", "changed_at")
