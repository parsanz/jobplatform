---
baseline_commit: 9f7eafc
story_key: 6-1-company-profile-api-ui
---

# Story 6.1: Company Profile API & UI

Status: done

## Story

As an employer,  
I want to edit my company profile,  
so that jobs show accurate company info (FR19).

## Acceptance Criteria

1. **When** `GET/PATCH /api/v1/me/company/`, **then** name, description, website, location updated; owner only.
2. **And** `/employer/company` CompanyForm on Next.js 15.5.18.

## Tasks / Subtasks

- [x] **Backend company profile API** (AC: 1)
  - [x] `CompanyProfileSerializer` with validation
  - [x] `GET/PATCH /api/v1/me/company/` — `IsAuthenticated` + `IsEmployer`
  - [x] Owner-only via `request.user.company`

- [x] **Frontend company profile page** (AC: 2)
  - [x] `/employer/company` with RHF + Zod form
  - [x] Load on mount, PATCH on save, Persian UI
  - [x] Employer nav link "شرکت"

- [x] **Tests** (AC: 1, 2)
  - [x] Backend: GET, PATCH, validation, 401/403/404
  - [x] Frontend lint/build validation

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added `MeCompanyView` with GET/PATCH for employer-owned company.
- Wired `companies.urls` into API v1 (`me/company/`).
- Built `CompanyProfileForm` with load/save, success message, and error states.
- Added employer nav entry for `/employer/company`.

### File List

- `backend/companies/serializers.py` (new)
- `backend/companies/views.py` (modified)
- `backend/companies/urls.py` (new)
- `backend/companies/tests/__init__.py` (new)
- `backend/companies/tests/test_me_company.py` (new)
- `backend/core/urls.py` (modified)
- `backend/config/settings.py` (modified)
- `frontend/src/lib/validations/company-profile.ts` (new)
- `frontend/src/components/employer/company-profile-form.tsx` (new)
- `frontend/src/app/employer/company/page.tsx` (new)
- `frontend/src/components/layout/app-shell.tsx` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/6-1-company-profile-api-ui.md` (new)

### Change Log

- 2026-06-10: Story 6.1 company profile API and UI completed.

### Validation notes

- Backend: 6 tests pass (`companies.tests.test_me_company`, `--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass (14 routes).
