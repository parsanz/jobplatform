from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from companies.models import Company
from core.permissions import IsEmployer
from jobs.models import Job
from jobs.serializers import (
    JobCreateSerializer,
    JobListSerializer,
    JobSerializer,
    JobUpdateSerializer,
)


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
