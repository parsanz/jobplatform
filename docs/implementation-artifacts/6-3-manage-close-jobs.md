---
baseline_commit: 9f7eafc
story_key: 6-3-manage-close-jobs
---

# Story 6.3: Manage & Close Jobs

Status: done

## Story

As an employer,  
I want to edit and close my jobs,  
so that I control the hiring pipeline (FR21).

## Acceptance Criteria

1. **When** `PATCH /api/v1/me/jobs/{id}/` including status `closed`, **then** job updated; new applications blocked.
2. **And** jobs with applications are not deleted.
3. **And** close confirmed via Dialog in UI on Next.js 15.5.18.

## Tasks / Subtasks

- [x] **Backend manage job API** (AC: 1, 2)
  - [x] `GET/PATCH /api/v1/me/jobs/{id}/` — employer owner only
  - [x] `update_job()` atomic service with skill replacement
  - [x] Close sets `status=closed`; job record retained

- [x] **Frontend edit & close UI** (AC: 3)
  - [x] `/employer/jobs/[id]/edit` with `JobEditorForm` edit mode
  - [x] Load job on mount, PATCH on save
  - [x] `ConfirmDialog` (AlertDialog) before close
  - [x] Closed status badge; close button hidden when closed

- [x] **Tests** (AC: 1, 2, 3)
  - [x] Backend: GET, PATCH fields/skills, close, 401/403/404
  - [x] Frontend lint/build validation

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added `MeJobDetailView` with GET/PATCH on `/me/jobs/{id}/`.
- Implemented `JobUpdateSerializer` and `update_job()` service.
- Extended `JobEditorForm` to support create and edit modes via optional `jobId`.
- Added `ConfirmDialog` using Radix AlertDialog for close confirmation.

### File List

- `backend/jobs/services.py` (modified)
- `backend/jobs/serializers.py` (modified)
- `backend/jobs/views.py` (modified)
- `backend/jobs/urls.py` (modified)
- `backend/jobs/tests/test_me_job_update.py` (new)
- `frontend/src/components/shared/confirm-dialog.tsx` (new)
- `frontend/src/components/employer/job-editor-form.tsx` (modified)
- `frontend/src/app/employer/jobs/[id]/edit/page.tsx` (new)
- `frontend/src/lib/validations/job-create.ts` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/6-3-manage-close-jobs.md` (new)

### Change Log

- 2026-06-10: Story 6.3 manage and close jobs API and UI completed.

### Validation notes

- Backend: 12 tests pass (`jobs.tests.test_me_job_create`, `jobs.tests.test_me_job_update`, `--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass (16 routes including dynamic edit).
