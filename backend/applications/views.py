from django.http import FileResponse
from drf_spectacular.utils import OpenApiParameter, OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import UserRole
from applications.models import Application, ApplicationStatus
from applications.serializers import (
    ApplicationCreateResponseSerializer,
    ApplicationDetailSerializer,
    ApplicationListSerializer,
    ApplicationStatusUpdateSerializer,
    EmployerApplicationListSerializer,
)
from applications.services.apply import ApplyError, apply_to_job
from applications.services.inbox import (
    get_company_applications,
    get_company_job,
    get_employer_company,
)
from applications.services.resume_access import get_resume_for_application
from applications.services.status import StatusTransitionError, transition_application
from core.permissions import IsEmployer, IsJobSeeker
from profiles.services import ensure_job_seeker_profile


class JobApplyView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]

    @extend_schema(
        tags=["Applications"],
        summary="Apply to a job",
        responses={
            201: ApplicationCreateResponseSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Job not found"),
        },
    )
    def post(self, request, job_id):
        try:
            application = apply_to_job(user=request.user, job_id=job_id)
        except ApplyError as exc:
            if exc.code == "job_not_found":
                raise NotFound(exc.message) from exc
            raise ValidationError({exc.code: exc.message}) from exc

        application = (
            Application.objects.select_related("job", "job__company")
            .get(pk=application.pk)
        )
        return Response(
            ApplicationCreateResponseSerializer(application).data,
            status=status.HTTP_201_CREATED,
        )


class MeApplicationListView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Applications"],
        summary="List my applications (seeker) or company applicants (employer)",
        parameters=[
            OpenApiParameter(
                name="job_id",
                type=str,
                description="Employer only: filter by job UUID",
            ),
            OpenApiParameter(
                name="status",
                type=str,
                description="Employer only: filter by application status",
            ),
        ],
        responses={
            200: ApplicationListSerializer(many=True),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Forbidden for role"),
        },
    )
    def get(self, request):
        role = getattr(request.user, "role_code", None)
        if role == UserRole.EMPLOYER:
            return self._employer_list(request)
        if role == UserRole.JOB_SEEKER:
            return self._seeker_list(request)
        raise PermissionDenied("You do not have permission to perform this action.")

    def _seeker_list(self, request):
        profile = ensure_job_seeker_profile(request.user)
        applications = (
            Application.objects.filter(profile=profile)
            .select_related("job", "job__company", "status")
            .order_by("-applied_at")
        )
        return Response(ApplicationListSerializer(applications, many=True).data)

    def _employer_list(self, request):
        company = get_employer_company(request.user)
        status_filter = request.query_params.get("status")
        if status_filter and status_filter not in dict(ApplicationStatus.choices()):
            raise ValidationError({"status": "Invalid status filter."})

        applications = get_company_applications(
            company=company,
            job_id=request.query_params.get("job_id"),
            status=status_filter or None,
        )
        return Response(EmployerApplicationListSerializer(applications, many=True).data)


class MeApplicationDetailView(APIView):
    permission_classes = [IsAuthenticated, IsJobSeeker]

    @extend_schema(
        tags=["Applications"],
        summary="Get my application detail",
        responses={
            200: ApplicationDetailSerializer,
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not a job seeker"),
            404: OpenApiResponse(description="Application not found"),
        },
    )
    def get(self, request, application_id):
        profile = ensure_job_seeker_profile(request.user)
        try:
            application = (
                Application.objects.select_related("job", "job__company")
                .get(id=application_id, profile=profile)
            )
        except Application.DoesNotExist:
            raise NotFound("Application not found.") from None

        return Response(ApplicationDetailSerializer(application).data)


class MeJobApplicationListView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    @extend_schema(
        tags=["Employer"],
        summary="List applicants for a job",
        parameters=[
            OpenApiParameter(
                name="status",
                type=str,
                description="Filter by application status",
            ),
        ],
        responses={
            200: EmployerApplicationListSerializer(many=True),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Job or company not found"),
        },
    )
    def get(self, request, job_id):
        company = get_employer_company(request.user)
        job = get_company_job(company=company, job_id=job_id)
        status_filter = request.query_params.get("status")
        if status_filter and status_filter not in dict(ApplicationStatus.choices()):
            raise ValidationError({"status": "Invalid status filter."})

        applications = get_company_applications(
            company=company,
            job_id=job.id,
            status=status_filter or None,
        )
        return Response(EmployerApplicationListSerializer(applications, many=True).data)


class EmployerApplicationStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    @extend_schema(
        tags=["Employer"],
        summary="Update application status",
        request=ApplicationStatusUpdateSerializer,
        responses={
            200: EmployerApplicationListSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Application not found"),
        },
    )
    def patch(self, request, application_id):
        serializer = ApplicationStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        company = get_employer_company(request.user)
        from applications.services.inbox import get_company_application

        application = get_company_application(company=company, application_id=application_id)
        try:
            application = transition_application(
                application=application,
                new_status=serializer.validated_data["status"],
                changed_by=request.user,
            )
        except StatusTransitionError as exc:
            raise ValidationError({exc.code: exc.message}) from exc

        application = (
            Application.objects.select_related("job", "profile")
            .get(pk=application.pk)
        )
        return Response(EmployerApplicationListSerializer(application).data)


class EmployerApplicationResumeView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    @extend_schema(
        tags=["Employer"],
        summary="Download applicant resume",
        responses={
            200: OpenApiResponse(description="PDF file"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Application or resume not found"),
        },
    )
    def get(self, request, application_id):
        resume = get_resume_for_application(user=request.user, application_id=application_id)
        response = FileResponse(resume.file.open("rb"), content_type="application/pdf")
        response["Content-Disposition"] = (
            f'inline; filename="{resume.original_filename}"'
        )
        return response
