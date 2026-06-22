from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsJobSeeker
from profiles.models import JobSeekerProfile, Resume
from profiles.serializers import (
    JobSeekerProfileSerializer,
    ProfileSkillsUpdateSerializer,
)
from profiles.services import ensure_job_seeker_profile, get_job_seeker_profile, save_resume, sync_profile_skills


class MeProfileView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]

    def _get_profile(self, user) -> JobSeekerProfile:
        return ensure_job_seeker_profile(user)

    @extend_schema(
        tags=["Seeker"],
        summary="Get my profile",
        responses={
            200: JobSeekerProfileSerializer,
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Profile not found"),
        },
    )
    def get(self, request):
        profile = self._get_profile(request.user)
        return Response(JobSeekerProfileSerializer(profile).data)

    @extend_schema(
        tags=["Seeker"],
        summary="Update my profile",
        request=JobSeekerProfileSerializer,
        responses={
            200: JobSeekerProfileSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Profile not found"),
        },
    )
    def patch(self, request):
        profile = self._get_profile(request.user)
        serializer = JobSeekerProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        profile = get_job_seeker_profile(request.user)
        return Response(JobSeekerProfileSerializer(profile).data, status=status.HTTP_200_OK)


class MeProfileSkillsView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]

    def _get_profile(self, user) -> JobSeekerProfile:
        return ensure_job_seeker_profile(user)

    @extend_schema(
        tags=["Seeker"],
        summary="Sync my profile skills",
        request=ProfileSkillsUpdateSerializer,
        responses={
            200: JobSeekerProfileSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Profile not found"),
        },
    )
    def put(self, request):
        profile = self._get_profile(request.user)
        serializer = ProfileSkillsUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            profile = sync_profile_skills(profile, serializer.validated_data["skill_ids"])
        except ValueError as exc:
            raise ValidationError({"skill_ids": str(exc)}) from exc

        return Response(JobSeekerProfileSerializer(profile).data)


class MeResumeUploadView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]
    parser_classes = [MultiPartParser, FormParser]

    def _get_profile(self, user) -> JobSeekerProfile:
        return ensure_job_seeker_profile(user)

    @extend_schema(
        tags=["Seeker"],
        summary="Upload my resume",
        request={
            "multipart/form-data": {
                "type": "object",
                "properties": {
                    "file": {"type": "string", "format": "binary"},
                },
                "required": ["file"],
            }
        },
        responses={
            200: JobSeekerProfileSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Profile not found"),
        },
    )
    def post(self, request):
        profile = self._get_profile(request.user)
        uploaded_file = request.FILES.get("file")
        if not uploaded_file:
            raise ValidationError({"file": "Resume file is required."})

        try:
            save_resume(profile, uploaded_file)
        except ValueError as exc:
            raise ValidationError({"file": str(exc)}) from exc

        profile = get_job_seeker_profile(request.user)
        return Response(JobSeekerProfileSerializer(profile).data)


class MeResumeDownloadView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]

    @extend_schema(
        tags=["Seeker"],
        summary="Download my resume",
        responses={
            200: OpenApiResponse(description="PDF file"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Resume not found"),
        },
    )
    def get(self, request):
        try:
            profile = ensure_job_seeker_profile(request.user)
            resume = profile.resume
        except Resume.DoesNotExist:
            raise NotFound("Resume not found.") from None

        from django.http import FileResponse

        response = FileResponse(resume.file.open("rb"), content_type="application/pdf")
        response["Content-Disposition"] = (
            f'attachment; filename="{resume.original_filename}"'
        )
        return response
