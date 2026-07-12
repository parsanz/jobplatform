from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from companies.models import Company
from companies.serializers import CompanyProfileSerializer, PublicCompanySerializer
from core.permissions import IsEmployer


class MeCompanyView(APIView):
    permission_classes = [IsAuthenticated, IsEmployer]

    def _get_company(self, user) -> Company:
        try:
            return user.company
        except Company.DoesNotExist:
            raise NotFound("Company profile not found.") from None

    @extend_schema(
        tags=["Employer"],
        summary="Get my company profile",
        responses={
            200: CompanyProfileSerializer,
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Company not found"),
        },
    )
    def get(self, request):
        company = self._get_company(request.user)
        return Response(CompanyProfileSerializer(company).data)

    @extend_schema(
        tags=["Employer"],
        summary="Update my company profile",
        request=CompanyProfileSerializer,
        responses={
            200: CompanyProfileSerializer,
            400: OpenApiResponse(description="Validation error"),
            401: OpenApiResponse(description="Not authenticated"),
            403: OpenApiResponse(description="Not an employer"),
            404: OpenApiResponse(description="Company not found"),
        },
    )
    def patch(self, request):
        company = self._get_company(request.user)
        serializer = CompanyProfileSerializer(company, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class PublicCompanyView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        tags=["Companies"],
        summary="Get public company profile",
        responses={
            200: PublicCompanySerializer,
            404: OpenApiResponse(description="Company not found"),
        },
    )
    def get(self, request, company_id):
        try:
            company = Company.objects.get(id=company_id)
        except Company.DoesNotExist:
            raise NotFound("Company not found.") from None

        return Response(PublicCompanySerializer(company).data)
