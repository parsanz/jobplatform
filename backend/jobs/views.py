from drf_spectacular.utils import OpenApiParameter, OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from companies.models import Company
from core.permissions import IsEmployer, IsJobSeeker
from core.throttling import AiMatchRateThrottle
from jobs.ai_match import AiMatchError, explain_job_match
from jobs.models import Job
from jobs.serializers import (
    AiMatchResponseSerializer,
    JobCreateSerializer,
    JobListSerializer,
    JobSerializer,
    JobUpdateSerializer,
    PublicJobCardSerializer,
    PublicJobDetailSerializer,
)
from jobs.services import get_public_jobs_queryset
from profiles.services import ensure_job_seeker_profile


class JobPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100


class PublicJobListView(ListAPIView):
    serializer_class = PublicJobCardSerializer
    permission_classes = [AllowAny]
    pagination_class = JobPagination

    @extend_schema(
        tags=["Jobs"],
        summary="List open jobs",
        parameters=[
            OpenApiParameter(name="q", type=str, description="Search title and description"),
            OpenApiParameter(name="location", type=str, description="Filter by location"),
            OpenApiParameter(name="skill_id", type=str, description="Filter by skill UUID"),
            OpenApiParameter(name="company_id", type=str, description="Filter by company UUID"),
            OpenApiParameter(name="page", type=int, description="Page number"),
            OpenApiParameter(name="page_size", type=int, description="Results per page (max 100)"),
        ],
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

    def get_queryset(self):
        return get_public_jobs_queryset(
            q=self.request.query_params.get("q"),
            location=self.request.query_params.get("location"),
            skill_id=self.request.query_params.get("skill_id"),
            company_id=self.request.query_params.get("company_id"),
        )


class PublicJobDetailView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        tags=["Jobs"],
        summary="Get job detail",
        responses={
            200: PublicJobDetailSerializer,
            404: OpenApiResponse(description="Job not found"),
        },
    )
    def get(self, request, job_id):
        try:
            job = (
                Job.objects.select_related("company")
                .prefetch_related("job_skills__skill")
                .get(id=job_id)
            )
        except Job.DoesNotExist:
            raise NotFound("Job not found.") from None

        return Response(PublicJobDetailSerializer(job).data)


class MeJobListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    def _get_company(self, user) -> Company:
        try:
            return user.company
        except Company.DoesNotExist:
            raise NotFound("Company profile not found.") from None

    @extend_schema(
        tags=["Employer"],
        summary="List my jobs",
        responses={
            200: JobListSerializer(many=True),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Company not found"),
        },
    )
    def get(self, request):
        company = self._get_company(request.user)
        jobs = Job.objects.filter(company=company).order_by("-published_at", "-created_at")
        return Response(JobListSerializer(jobs, many=True).data)

    @extend_schema(
        tags=["Employer"],
        summary="Create job",
        request=JobCreateSerializer,
        responses={
            201: JobSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Company not found"),
        },
    )
    def post(self, request):
        company = self._get_company(request.user)
        serializer = JobCreateSerializer(
            data=request.data,
            context={"company": company},
        )
        serializer.is_valid(raise_exception=True)
        job = serializer.save()
        job = type(job).objects.prefetch_related("job_skills__skill").get(pk=job.pk)
        return Response(JobSerializer(job).data, status=status.HTTP_201_CREATED)


class MeJobDetailView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    def _get_company(self, user) -> Company:
        try:
            return user.company
        except Company.DoesNotExist:
            raise NotFound("Company profile not found.") from None

    def _get_job(self, user, job_id) -> Job:
        company = self._get_company(user)
        try:
            return Job.objects.prefetch_related("job_skills__skill").get(
                id=job_id,
                company=company,
            )
        except Job.DoesNotExist:
            raise NotFound("Job not found.") from None

    @extend_schema(
        tags=["Employer"],
        summary="Get my job",
        responses={
            200: JobSerializer,
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Job or company not found"),
        },
    )
    def get(self, request, job_id):
        job = self._get_job(request.user, job_id)
        return Response(JobSerializer(job).data)

    @extend_schema(
        tags=["Employer"],
        summary="Update or close my job",
        request=JobUpdateSerializer,
        responses={
            200: JobSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Job or company not found"),
        },
    )
    def patch(self, request, job_id):
        job = self._get_job(request.user, job_id)
        serializer = JobUpdateSerializer(job, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        job = serializer.save()
        job = type(job).objects.prefetch_related("job_skills__skill").get(pk=job.pk)
        return Response(JobSerializer(job).data, status=status.HTTP_200_OK)


class JobAiMatchView(APIView):
    """Demo feature: explain why a seeker's profile may fit a job (Groq or fallback)."""

    permission_classes = [IsAuthenticated, IsJobSeeker]
    throttle_classes = [AiMatchRateThrottle]

    @extend_schema(
        tags=["Jobs"],
        summary="AI match explanation for a job",
        responses={
            200: AiMatchResponseSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Job not found"),
            429: OpenApiResponse(description="Rate limit exceeded"),
        },
    )
    def post(self, request, job_id):
        try:
            job = (
                Job.objects.select_related("company", "employment_type", "status")
                .prefetch_related("job_skills__skill")
                .get(id=job_id)
            )
        except Job.DoesNotExist:
            raise NotFound("Job not found.") from None

        profile = ensure_job_seeker_profile(request.user)
        try:
            result = explain_job_match(profile=profile, job=job)
        except AiMatchError as exc:
            raise ValidationError({exc.code: exc.message}) from exc

        return Response(AiMatchResponseSerializer(result).data)
