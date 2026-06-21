---
baseline_commit: NO_VCS
story_key: 2-1-job-seeker-registration-api-ui
---

# Story 2.1: Job Seeker Registration API & UI

Status: done

## Story

As a job seeker,  
I want to register with email, password, and name,  
so that I can access seeker features (FR1, FR32).

## Acceptance Criteria

1. **Given** unregistered email, **when** `POST /api/v1/auth/register/seeker/` with valid payload, **then** User (`job_seeker`) and Profile with `full_name` created; JWT returned or login prompted.
2. **When** duplicate email or weak password, **then** 400 with field errors.
3. **When** UI submit on `/register/seeker` via AuthForm (Next.js 15.5.18), **then** success redirects per EXPERIENCE (profile or jobs).

## Tasks / Subtasks

- [x] **Backend registration endpoint** (AC: 1, 2)
  - [x] Add seeker registration serializer with password validation and duplicate-email handling
  - [x] Implement `POST /api/v1/auth/register/seeker/` view + URL route
  - [x] Create user with `role=job_seeker` and create seeker profile with `full_name`
  - [x] Return response in unified API format (and token pair if enabled for this flow)

- [x] **Frontend registration page** (AC: 3)
  - [x] Build `/register/seeker` page with AuthForm-compatible fields
  - [x] Integrate form submit to backend endpoint and map field errors
  - [x] Handle success redirect per EXPERIENCE guidance

- [x] **Tests** (AC: 1, 2, 3)
  - [x] Backend tests: success, duplicate email, weak password validation
  - [x] Frontend tests or validation checks for submit/success/error states

### Review Findings

- [x] [Review][Patch] Persist auth session in `sessionStorage` via Zustand `persist`
- [x] [Review][Patch] Attach Bearer token in `apiClient` request interceptor
- [x] [Review][Patch] Auth-aware seeker nav in `AppShell` after registration
- [x] [Review][Patch] Join duplicate API field errors in `mapApiErrorsToForm`
- [x] [Review][Patch] Add Django validator test for common password (`password123`)

- [ ] [Review][Defer] Registration rate limiting (NFR-SEC-2) — Story 2.3/2.4 scope
- [ ] [Review][Defer] Shared `AuthForm` abstraction vs bespoke form — acceptable for MVP
- [ ] [Review][Defer] Seeker route guards / `SeekerLayout` — Story 4.4 scope
- [ ] [Review][Defer] Frontend automated E2E tests — no test runner configured yet

## Dev Notes

### Architecture alignment

- Registration should remain atomic at service/transaction level for User + Profile creation.
- Keep one-email-one-role behavior consistent with Epic 2 expectations.
- Continue using unified error response shape already implemented in core exception handling.

### UI follow-up (post-review)

- Colorful blue-forward UI applied to `/jobs`, `/login`, `/register/employer` stubs using shared `PageHero`, `AuthPage`, and `ComingSoonCard`.

### Validation notes

- Backend: 33 tests pass (`accounts`, `profiles`, `core`, `skills`, `config.tests`).
- Frontend: `npm run lint` and `npm run build` pass (10 routes).

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 2.1]
- [Source: `docs/planning-artifacts/architecture.md` — auth/registration design]
- [Source: `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/EXPERIENCE.md`]

## Dev Agent Record

### Agent Model Used

Codex 5.3

### Debug Log References

- Registration tokens use `CustomTokenObtainPairSerializer.get_token` for email/role claims.
- Post-review: session persistence + auth-aware shell + API bearer interceptor added.

### Completion Notes List

- Added `JobSeekerProfile` model and migration in `profiles`.
- Added atomic `register_job_seeker` service and `SeekerRegisterSerializer`/`SeekerRegisterView`.
- Exposed `POST /api/v1/auth/register/seeker/` returning 201 with JWT pair, user summary, and profile summary.
- Added backend tests for success, duplicate email, weak/common password, and password mismatch.
- Built `/register/seeker` with Persian RHF + Zod form, API error mapping, session storage, redirect to `/seeker/profile`.
- Applied colorful UI system to nav-linked pages (`/jobs`, `/login`, `/register/employer`).
- Code review fixes: Zustand persist, axios auth header, seeker nav after login, multi-error mapping.

### File List

- `backend/profiles/models.py` (modified)
- `backend/profiles/admin.py` (modified)
- `backend/profiles/migrations/0001_initial.py` (new)
- `backend/accounts/services/__init__.py` (new)
- `backend/accounts/services/registration.py` (new)
- `backend/accounts/serializers.py` (modified)
- `backend/accounts/views.py` (modified)
- `backend/accounts/urls.py` (modified)
- `backend/accounts/tests/test_seeker_register.py` (new)
- `frontend/src/lib/api/client.ts` (new)
- `frontend/src/lib/validations/seeker-register.ts` (new)
- `frontend/src/lib/i18n/fa.ts` (new)
- `frontend/src/stores/auth-store.ts` (new)
- `frontend/src/components/ui/card.tsx` (new)
- `frontend/src/components/ui/input.tsx` (new)
- `frontend/src/components/ui/label.tsx` (new)
- `frontend/src/components/layout/page-hero.tsx` (new)
- `frontend/src/components/layout/auth-page.tsx` (new)
- `frontend/src/components/shared/coming-soon-card.tsx` (new)
- `frontend/src/components/auth/register-seeker-form.tsx` (new)
- `frontend/src/app/register/seeker/page.tsx` (new)
- `frontend/src/app/jobs/page.tsx` (new)
- `frontend/src/app/login/page.tsx` (new)
- `frontend/src/app/register/employer/page.tsx` (new)
- `frontend/src/app/seeker/profile/page.tsx` (new)
- `frontend/src/app/page.tsx` (modified)
- `frontend/src/app/layout.tsx` (modified)
- `frontend/src/app/globals.css` (modified)
- `frontend/src/components/layout/app-shell.tsx` (modified)
- `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/DESIGN.md` (modified)
- `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/EXPERIENCE.md` (modified)
- `docs/implementation-artifacts/2-1-job-seeker-registration-api-ui.md` (modified)
- `docs/implementation-artifacts/2-2-employer-registration-api-ui.md` (new)
- `docs/implementation-artifacts/sprint-status.yaml` (modified)

### Change Log

- 2026-06-02: Story 2.1 artifact created and moved to in-progress.
- 2026-06-10: Implemented seeker registration API, profile model, registration UI, and tests; moved to review.
- 2026-06-10: Code review fixes + colorful UI on linked pages; story marked done.
