from rest_framework import serializers

from companies.models import Company
from jobs.models import JobStatus


class CompanyProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = [
            "id",
            "name",
            "description",
            "website",
            "location",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_name(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Company name is required.")
        return normalized

    def validate_website(self, value):
        return value.strip()

    def validate_location(self, value):
        return value.strip()


class PublicCompanySerializer(serializers.ModelSerializer):
    open_jobs_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = ["id", "name", "description", "website", "location", "open_jobs_count"]
        read_only_fields = fields

    def get_open_jobs_count(self, obj: Company) -> int:
        return obj.jobs.filter(status__code=JobStatus.OPEN).count()
