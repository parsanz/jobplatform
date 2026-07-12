from rest_framework import serializers

from companies.models import Company
from jobs.models import EmploymentType, Job, JobStatus
from skills.models import Skill


class CompanySummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ["id", "name", "description", "website", "location"]
        read_only_fields = fields


class PublicJobCardSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True)
    employment_type = serializers.CharField(source="employment_type_code", read_only=True)
    skills = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "company_name",
            "location",
            "employment_type",
            "published_at",
            "skills",
        ]
        read_only_fields = fields

    def get_skills(self, obj: Job) -> list[dict]:
        return [
            {
                "id": str(job_skill.skill_id),
                "name_en": job_skill.skill.name_en,
                "name_fa": job_skill.skill.name_fa,
                "slug": job_skill.skill.slug,
            }
            for job_skill in obj.job_skills.all()[:3]
        ]


class PublicJobDetailSerializer(serializers.ModelSerializer):
    company = CompanySummarySerializer(read_only=True)
    employment_type = serializers.CharField(source="employment_type_code", read_only=True)
    status = serializers.CharField(source="status_code", read_only=True)
    skills = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "description_md",
            "location",
            "employment_type",
            "status",
            "published_at",
            "company",
            "skills",
        ]
        read_only_fields = fields

    def get_skills(self, obj: Job) -> list[dict]:
        return [
            {
                "id": str(job_skill.skill_id),
                "name_en": job_skill.skill.name_en,
                "name_fa": job_skill.skill.name_fa,
                "slug": job_skill.skill.slug,
            }
            for job_skill in obj.job_skills.select_related("skill")
        ]


class JobSkillSummarySerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name_en = serializers.CharField()
    name_fa = serializers.CharField()
    slug = serializers.SlugField()


class JobListSerializer(serializers.ModelSerializer):
    employment_type = serializers.CharField(source="employment_type_code", read_only=True)
    status = serializers.CharField(source="status_code", read_only=True)

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "status",
            "published_at",
            "location",
            "employment_type",
        ]
        read_only_fields = fields


class JobSerializer(serializers.ModelSerializer):
    employment_type = serializers.CharField(source="employment_type_code", read_only=True)
    status = serializers.CharField(source="status_code", read_only=True)
    skills = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "description_md",
            "location",
            "employment_type",
            "status",
            "published_at",
            "created_at",
            "updated_at",
            "skills",
        ]
        read_only_fields = fields

    def get_skills(self, obj: Job) -> list[dict]:
        return [
            {
                "id": str(job_skill.skill_id),
                "name_en": job_skill.skill.name_en,
                "name_fa": job_skill.skill.name_fa,
                "slug": job_skill.skill.slug,
            }
            for job_skill in obj.job_skills.select_related("skill")
        ]


class JobCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    description_md = serializers.CharField()
    location = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    employment_type = serializers.ChoiceField(
        choices=EmploymentType.choices(),
        required=False,
        allow_blank=True,
        default="",
    )
    skill_ids = serializers.ListField(
        child=serializers.UUIDField(),
        allow_empty=False,
        min_length=1,
    )

    def validate_title(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Job title is required.")
        return normalized

    def validate_description_md(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Job description is required.")
        return normalized

    def validate_skill_ids(self, value):
        unique_ids = list(dict.fromkeys(value))
        found = set(Skill.objects.filter(id__in=unique_ids).values_list("id", flat=True))
        missing = [str(skill_id) for skill_id in unique_ids if skill_id not in found]
        if missing:
            raise serializers.ValidationError(f"Unknown skill IDs: {', '.join(missing)}")
        return unique_ids

    def create(self, validated_data):
        from jobs.services import create_job

        company = self.context["company"]
        skill_ids = validated_data.pop("skill_ids")
        return create_job(company=company, skill_ids=skill_ids, **validated_data)


class JobUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255, required=False)
    description_md = serializers.CharField(required=False)
    location = serializers.CharField(max_length=255, required=False, allow_blank=True)
    employment_type = serializers.ChoiceField(
        choices=EmploymentType.choices(),
        required=False,
        allow_blank=True,
    )
    status = serializers.ChoiceField(choices=JobStatus.choices(), required=False)
    skill_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False,
        allow_empty=False,
        min_length=1,
    )

    def validate_title(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Job title is required.")
        return normalized

    def validate_description_md(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Job description is required.")
        return normalized

    def validate_skill_ids(self, value):
        unique_ids = list(dict.fromkeys(value))
        found = set(Skill.objects.filter(id__in=unique_ids).values_list("id", flat=True))
        missing = [str(skill_id) for skill_id in unique_ids if skill_id not in found]
        if missing:
            raise serializers.ValidationError(f"Unknown skill IDs: {', '.join(missing)}")
        return unique_ids

    def update(self, instance, validated_data):
        from jobs.services import update_job

        return update_job(job=instance, **validated_data)


class AiMatchResponseSerializer(serializers.Serializer):
    summary = serializers.CharField()
    bullets = serializers.ListField(child=serializers.CharField())
    matched_skills = serializers.ListField(child=serializers.CharField(), required=False)
    provider = serializers.CharField()
    cached = serializers.BooleanField()
