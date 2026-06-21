---
baseline_commit: NO_VCS
story_key: 2-4-password-reset-flow
---

# Story 2.4: Password Reset Flow

Status: done

## Story

As a user,  
I want to reset my password by email,  
so that I can recover access (FR6).

## Acceptance Criteria

1. **Given** registered email, **when** reset requested, **then** same success message for unknown email; token email sent (Mailpit local).
2. **When** password-reset requests exceed **10 requests per minute per IP**, **then** 429 returned (NFR-SEC-2).
3. **When** confirm with valid token within 24h, **then** password updated; token single-use.
4. **And** UI covers `/reset-password` and `/reset-password/confirm` states per EXPERIENCE.

## Tasks / Subtasks

- [x] **Backend password reset** (AC: 1–3)
  - [x] `PasswordResetToken` model (single-use, 24h expiry)
  - [x] `POST /api/v1/auth/password-reset/` — always 200, email via SMTP/Mailpit
  - [x] `POST /api/v1/auth/password-reset/confirm/` — update password
  - [x] Rate limit reset requests (10/min/IP)

- [x] **Frontend reset UI** (AC: 4)
  - [x] `/reset-password` request form with universal success state
  - [x] `/reset-password/confirm?token=` with new password form
  - [x] Invalid/expired token `ErrorState` + link to re-request
  - [x] Forgot-password link on login page

- [x] **Tests** (AC: 1–3)
  - [x] Backend: email sent, same message, confirm, reuse, expiry, rate limit
  - [x] Frontend lint/build validation

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added `PasswordResetToken` model and migration.
- Email reset links point to `{FRONTEND_URL}/reset-password/confirm?token=...`.
- SMTP defaults to Mailpit (`localhost:1025`).
- Persian UI for request, success, confirm, and invalid-token states.

### File List

- `backend/accounts/models.py` (modified)
- `backend/accounts/migrations/0002_passwordresettoken.py` (new)
- `backend/accounts/services/password_reset.py` (new)
- `backend/accounts/serializers.py` (modified)
- `backend/accounts/views.py` (modified)
- `backend/accounts/urls.py` (modified)
- `backend/accounts/admin.py` (modified)
- `backend/accounts/tests/test_password_reset.py` (new)
- `backend/core/throttling.py` (modified)
- `backend/core/exceptions.py` (unchanged from 2.3)
- `backend/config/settings.py` (modified)
- `backend/.env.example` (modified)
- `frontend/src/lib/validations/password-reset.ts` (new)
- `frontend/src/components/auth/password-reset-request-form.tsx` (new)
- `frontend/src/components/auth/password-reset-confirm-form.tsx` (new)
- `frontend/src/components/auth/password-reset-confirm-page-content.tsx` (new)
- `frontend/src/app/reset-password/page.tsx` (new)
- `frontend/src/app/reset-password/confirm/page.tsx` (new)
- `frontend/src/components/auth/login-form.tsx` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/2-4-password-reset-flow.md` (new)

### Change Log

- 2026-06-10: Story 2.4 password reset API, UI, tests completed.

### Validation notes

- Backend: 6 password reset tests pass (`--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass (13 routes).

### Local dev

```powershell
docker compose up -d mailpit   # SMTP :1025, UI http://localhost:8025
```
