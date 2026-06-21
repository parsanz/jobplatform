---
baseline_commit: NO_VCS
story_key: 2-2-employer-registration-api-ui
---

# Story 2.2: Employer Registration API & UI

Status: done

## Story

As an employer,  
I want to register with email, password, and company name,  
so that I can post jobs immediately (FR2, FR18, FR32).

## Acceptance Criteria

1. **Given** unregistered email, **when** `POST /api/v1/auth/register/employer/` with company name, **then** User (`employer`) and one Company created; JWT returned.
2. **When** UI on `/register/employer`, **then** success redirects to `/employer/jobs`.
3. **And** duplicate email returns explicit error (FR3).

## Tasks / Subtasks

- [x] **Backend registration endpoint** (AC: 1, 3)
  - [x] Add employer registration serializer with company name validation
  - [x] Implement `POST /api/v1/auth/register/employer/` view + URL route
  - [x] Create user with `role=employer` and create Company atomically
  - [x] Return JWT pair + user + company summary

- [x] **Frontend registration page** (AC: 2)
  - [x] Replace coming-soon stub with employer registration form
  - [x] Wire submit to backend and map field errors (Persian UI)
  - [x] Redirect to `/employer/jobs` on success

- [x] **Tests** (AC: 1, 2, 3)
  - [x] Backend: success, duplicate email, validation errors
  - [x] Frontend lint/build validation

## Dev Notes

### Learnings from Story 2.1

- Reuse `register_*` service pattern and atomic transactions.
- Persist auth session in `sessionStorage` via Zustand `persist`.
- Attach Bearer token in `apiClient` interceptor.
- Use `PageHero` + `AuthPage` + colorful card styling for auth surfaces.
- Map API errors with `translateApiErrorMessage` for Persian UX.

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 2.2]
- [Source: `docs/planning-artifacts/architecture.md` — employer registration]

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added `Company` model with OneToOne `owner` and initial migration.
- Added atomic `register_employer` service and `EmployerRegisterSerializer`/`EmployerRegisterView`.
- Exposed `POST /api/v1/auth/register/employer/` returning 201 with JWT pair, user summary, and company summary.
- Added backend tests for success, duplicate email, empty company name, and weak password.
- Built `/register/employer` with Persian RHF + Zod form mirroring seeker flow; redirect to `/employer/jobs`.
- Added stub `/employer/jobs` landing page with empty state.
- Added employer-aware nav in `AppShell` (jobs list link + sign out).

### File List

- `backend/companies/models.py` (modified)
- `backend/companies/admin.py` (modified)
- `backend/companies/migrations/0001_initial.py` (new)
- `backend/accounts/services/registration.py` (modified)
- `backend/accounts/serializers.py` (modified)
- `backend/accounts/views.py` (modified)
- `backend/accounts/urls.py` (modified)
- `backend/accounts/tests/test_employer_register.py` (new)
- `frontend/src/lib/validations/employer-register.ts` (new)
- `frontend/src/components/auth/register-employer-form.tsx` (new)
- `frontend/src/app/register/employer/page.tsx` (modified)
- `frontend/src/app/employer/jobs/page.tsx` (new)
- `frontend/src/components/layout/app-shell.tsx` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/2-2-employer-registration-api-ui.md` (modified)

### Change Log

- 2026-06-10: Story 2.2 artifact created after Story 2.1 completion.
- 2026-06-10: Employer registration API, UI, tests, and sprint status completed.

### Validation notes

- Backend: 4 employer registration tests pass (`--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass (11 routes).
