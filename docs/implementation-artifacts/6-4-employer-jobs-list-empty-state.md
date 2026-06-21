---
baseline_commit: 9f7eafc
story_key: 6-4-employer-jobs-list-empty-state
---

# Story 6.4: Employer Jobs List & Empty State

Status: done

## Story

As an employer,  
I want to see my jobs and post new ones,  
so that I manage listings (UX empty state).

## Acceptance Criteria

1. **Given** employer with zero jobs, **when** `/employer/jobs` loads, **then** EmptyState with "Post your first job" CTA.
2. **When** jobs exist, **then** JobRow shows title, status, link to applicants.

## Tasks / Subtasks

- [x] **Backend jobs list API** (AC: 2)
  - [x] `GET /api/v1/me/jobs/` — employer owner only
  - [x] `JobListSerializer` with title, status, summary fields
  - [x] Ordered by `-published_at`, `-created_at`

- [x] **Frontend employer jobs page** (AC: 1, 2)
  - [x] Fetch jobs on mount; loading and error states
  - [x] EmptyState when zero jobs
  - [x] `JobRow` with title, status badge, edit + applicants links
  - [x] Post new job CTA when list has items

- [x] **Tests** (AC: 1, 2)
  - [x] Backend: list owned jobs, empty, 401/403, isolation
  - [x] Job tests use JWT helper to avoid login rate limits
  - [x] Frontend lint/build validation

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added GET handler to `MeJobListCreateView` returning employer-scoped job summaries.
- Built `JobRow` component with status badge and links to edit/applicants.
- Updated `/employer/jobs` to load from API and conditionally show empty state or list.
- Introduced `access_token_for()` test helper for stable job test runs.

### File List

- `backend/jobs/serializers.py` (modified)
- `backend/jobs/views.py` (modified)
- `backend/jobs/tests/test_me_job_list.py` (new)
- `backend/jobs/tests/helpers.py` (new)
- `backend/jobs/tests/test_me_job_create.py` (modified)
- `backend/jobs/tests/test_me_job_update.py` (modified)
- `frontend/src/lib/validations/employer-jobs.ts` (new)
- `frontend/src/components/employer/job-row.tsx` (new)
- `frontend/src/app/employer/jobs/page.tsx` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/6-4-employer-jobs-list-empty-state.md` (new)

### Change Log

- 2026-06-10: Story 6.4 employer jobs list and empty state completed.

### Validation notes

- Backend: 18 tests pass (`jobs.tests`, `--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass.
