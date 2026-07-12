from rest_framework import serializers

from applications.models import Application, ApplicationStatus


class ApplicationJobSummarySerializer(serializers.Serializer):
    id = serializers.UUIDField()
    title = serializers.CharField()


class ApplicationCompanySummarySerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()


class ApplicationListSerializer(serializers.ModelSerializer):
    job = ApplicationJobSummarySerializer(read_only=True)
    company = serializers.SerializerMethodField()
    status = serializers.CharField(source="status.code", read_only=True)

    class Meta:
        model = Application
        fields = [
            "id",
            "status",
            "applied_at",
            "updated_at",
            "job",
            "company",
        ]
        read_only_fields = fields

    def get_company(self, obj: Application) -> dict:
        return {
            "id": str(obj.job.company_id),
            "name": obj.job.company.name,
        }


class ApplicationDetailSerializer(ApplicationListSerializer):
    snapshot = serializers.JSONField(read_only=True)

    class Meta(ApplicationListSerializer.Meta):
        fields = ApplicationListSerializer.Meta.fields + ["snapshot"]


class ApplicationCreateResponseSerializer(ApplicationDetailSerializer):
    pass


class ApplicantSkillSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name_en = serializers.CharField()
    name_fa = serializers.CharField()
    slug = serializers.CharField()


class ApplicantSeekerSummarySerializer(serializers.Serializer):
    full_name = serializers.CharField()
    headline = serializers.CharField()
    skills = ApplicantSkillSerializer(many=True)


class EmployerApplicationListSerializer(serializers.ModelSerializer):
    job = ApplicationJobSummarySerializer(read_only=True)
    seeker = serializers.SerializerMethodField()
    status = serializers.CharField(source="status.code", read_only=True)

    class Meta:
        model = Application
        fields = [
            "id",
            "status",
            "applied_at",
            "updated_at",
            "job",
            "seeker",
        ]
        read_only_fields = fields

    def get_seeker(self, obj: Application) -> dict:
        snapshot = obj.snapshot or {}
        return {
            "full_name": snapshot.get("full_name", ""),
            "headline": snapshot.get("headline", ""),
            "skills": snapshot.get("skills", []),
        }


class ApplicationStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=ApplicationStatus.choices())
