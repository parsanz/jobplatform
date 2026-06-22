from rest_framework import serializers

from profiles.models import JobSeekerProfile, Resume


class ProfileSkillSummarySerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name_en = serializers.CharField()
    name_fa = serializers.CharField()
    slug = serializers.SlugField()


class ResumeSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ["id", "original_filename", "size_bytes", "uploaded_at"]
        read_only_fields = fields


class JobSeekerProfileSerializer(serializers.ModelSerializer):
    skills = serializers.SerializerMethodField()
    resume = serializers.SerializerMethodField()

    class Meta:
        model = JobSeekerProfile
        fields = [
            "id",
            "full_name",
            "headline",
            "location",
            "bio",
            "skills",
            "resume",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "skills", "resume", "created_at", "updated_at"]

    def get_skills(self, obj: JobSeekerProfile) -> list[dict]:
        return [
            {
                "id": str(profile_skill.skill_id),
                "name_en": profile_skill.skill.name_en,
                "name_fa": profile_skill.skill.name_fa,
                "slug": profile_skill.skill.slug,
            }
            for profile_skill in obj.profile_skills.select_related("skill")
        ]

    def get_resume(self, obj: JobSeekerProfile) -> dict | None:
        try:
            resume = obj.resume
        except Resume.DoesNotExist:
            return None
        return ResumeSummarySerializer(resume).data

    def validate_full_name(self, value):
        normalized = value.strip()
        if not normalized:
            raise serializers.ValidationError("Full name is required.")
        return normalized


class ProfileSkillsUpdateSerializer(serializers.Serializer):
    skill_ids = serializers.ListField(child=serializers.UUIDField(), allow_empty=True)
