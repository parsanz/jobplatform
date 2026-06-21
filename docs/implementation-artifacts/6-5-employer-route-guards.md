---
baseline_commit: 9f7eafc
story_key: 6-5-employer-route-guards
---

# Story 6.5: Employer Route Guards

Status: done

## Story

As an employer,  
I want employer routes protected from seekers,  
so that FR28 holds (EXPERIENCE 403).

## Acceptance Criteria

1. **Given** employer session, **then** EmployerLayout nav: My Jobs, Applicants, Company (Next.js 15.5.18).
2. **When** employer accesses `/seeker/*`, **then** redirect + Toast.

## Tasks / Subtasks

- [x] **Employer navigation** (AC: 1)
  - [x] Nav links: آگهی‌های من, درخواست‌ها, شرکت
  - [x] `/employer/applicants` placeholder page (Epic 7 inbox)

- [x] **Wrong-role route guard** (AC: 2)
  - [x] `RequireAuth` redirects to role home on mismatch
  - [x] Toast: «شما به این صفحه دسترسی ندارید.»
  - [x] Employer on `/seeker/*` → `/employer/jobs`

- [x] **Toast infrastructure**
  - [x] `ToastProvider` + `showToast()` for global feedback
  - [x] Wired into `AppShell`

- [x] **Validation**
  - [x] Frontend lint/build pass

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Extended `RequireAuth` with role-home redirects and destructive toast on wrong role.
- Added employer Applicants nav item and empty placeholder at `/employer/applicants`.
- Introduced lightweight toast store and Radix Toast viewport in app shell.

### File List

- `frontend/src/stores/toast-store.ts` (new)
- `frontend/src/components/shared/toast-provider.tsx` (new)
- `frontend/src/components/auth/require-auth.tsx` (modified)
- `frontend/src/components/layout/app-shell.tsx` (modified)
- `frontend/src/app/employer/applicants/page.tsx` (new)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/6-5-employer-route-guards.md` (new)

### Change Log

- 2026-06-10: Story 6.5 employer route guards and toast feedback completed.

### Validation notes

- Frontend: `npm run lint` and `npm run build` pass (16 routes).
