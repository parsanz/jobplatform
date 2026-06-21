---
baseline_commit: NO_VCS
story_key: 2-3-login-logout
---

# Story 2.3: Login & Logout

Status: done

## Story

As a registered user,  
I want to log in and log out,  
so that my session is secure (FR4, FR5).

## Acceptance Criteria

1. **Given** valid credentials, **when** `POST /api/v1/auth/login/`, **then** access + refresh tokens returned; Zustand session populated.
2. **When** invalid credentials, **then** generic error (no email enumeration).
3. **When** login or logout from UI or `POST /api/v1/auth/logout/`, **then** tokens cleared on logout; protected routes redirect to login.
4. **When** login attempts exceed **10 requests per minute per IP**, **then** 429 returned (NFR-SEC-2).

## Tasks / Subtasks

- [x] **Backend login/logout** (AC: 1, 2, 4)
  - [x] Return user summary with login tokens
  - [x] Generic authentication error message for invalid credentials
  - [x] `POST /api/v1/auth/logout/` (204, requires auth)
  - [x] Auth rate throttle (10/min/IP) on login

- [x] **Frontend login/logout** (AC: 1, 3)
  - [x] Replace `/login` coming-soon stub with login form
  - [x] Populate Zustand session on success; role-based redirect (`?next=` supported)
  - [x] Route guards on `/seeker/*` and `/employer/*` → `/login?next=`
  - [x] Sign out calls logout API and clears session

- [x] **Tests** (AC: 1–4)
  - [x] Backend: success, generic errors, logout, rate limit
  - [x] Frontend lint/build validation

## Dev Notes

### Deferred

- [ ] 401 → refresh → logout axios interceptor (architecture follow-up)
- [ ] Full employer/seeker route guard polish (Stories 4.4 / 6.5)

### References

- [Source: `docs/planning-artifacts/epics.md` — Story 2.3]
- [Source: `docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/EXPERIENCE.md` — AuthForm patterns]

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Extended `CustomTokenObtainPairSerializer` to return user summary and generic auth errors.
- Added `LogoutView`, `AuthRateThrottle`, and throttle rate config (`10/min`).
- Built Persian login form with email-field error mapping per EXPERIENCE.
- Added `RequireAuth` layouts for seeker and employer routes.
- Wired AppShell sign-out to `POST /auth/logout/` + session clear + home redirect.

### File List

- `backend/core/throttling.py` (new)
- `backend/core/exceptions.py` (modified)
- `backend/config/settings.py` (modified)
- `backend/accounts/serializers.py` (modified)
- `backend/accounts/views.py` (modified)
- `backend/accounts/urls.py` (modified)
- `backend/accounts/tests/test_login_logout.py` (new)
- `frontend/src/lib/validations/login.ts` (new)
- `frontend/src/components/auth/login-form.tsx` (new)
- `frontend/src/components/auth/login-page-content.tsx` (new)
- `frontend/src/components/auth/require-auth.tsx` (new)
- `frontend/src/app/login/page.tsx` (modified)
- `frontend/src/app/seeker/layout.tsx` (new)
- `frontend/src/app/employer/layout.tsx` (new)
- `frontend/src/components/layout/app-shell.tsx` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/2-3-login-logout.md` (new)

### Change Log

- 2026-06-10: Story 2.3 login/logout API, UI, guards, tests completed.

### Validation notes

- Backend: 13 tests pass (`test_login_logout`, `test_jwt`, `--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass (11 routes).
