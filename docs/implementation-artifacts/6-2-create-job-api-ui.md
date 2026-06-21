---
baseline_commit: 9f7eafc
story_key: 6-2-create-job-api-ui
---

# Story 6.2: Create Job API & UI

Status: done

## Story

As an employer,  
I want to publish a job posting,  
so that seekers can discover and apply to open roles (FR20).

## Acceptance Criteria

1. **When** `POST /api/v1/me/jobs/` with title, `description_md`, optional location/employment_type, and skill IDs, **then** a job is created with status `open` and `published_at` set.
2. **And** `/employer/jobs/new` provides JobEditor + SkillPicker on Next.js 15.5.18.

## Tasks / Subtasks

- [x] **Backend create job API** (AC: 1)
  - [x] `Job`, `JobSkill` models with `JobStatus`, `EmploymentType` enums
  - [x] `create_job()` atomic service
  - [x] `POST /api/v1/me/jobs/` — `IsAuthenticated` + `IsEmployer`
  - [x] Validates skill IDs, rejects empty title

- [x] **Frontend create job page** (AC: 2)
  - [x] `/employer/jobs/new` with RHF + Zod `JobEditorForm`
  - [x] `SkillPicker` loads skills from `/skills/?page_size=100`
  - [x] CTA on `/employer/jobs` links to new job page
  - [x] Persian UI strings in `fa.jobEditor`

- [x] **Tests** (AC: 1, 2)
  - [x] Backend: create success, validation, 401/403
  - [x] Frontend lint/build validation

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- Added `Job`/`JobSkill` models and initial migration.
- Implemented `MeJobListCreateView` POST endpoint with employer-only access.
- Built `JobEditorForm` with markdown description, employment type, location, and skill picker.
- Fixed duplicate `fa.jobEditor` keys (`jobTitle`/`jobDescription` vs page hero `title`/`description`).

### File List

- `backend/jobs/models.py` (new)
- `backend/jobs/services.py` (new)
- `backend/jobs/serializers.py` (new)
- `backend/jobs/views.py` (new)
- `backend/jobs/urls.py` (new)
- `backend/jobs/admin.py` (new)
- `backend/jobs/migrations/0001_initial.py` (new)
- `backend/jobs/tests/test_me_job_create.py` (new)
- `backend/core/urls.py` (modified)
- `frontend/src/lib/validations/job-create.ts` (new)
- `frontend/src/components/shared/skill-picker.tsx` (new)
- `frontend/src/components/employer/job-editor-form.tsx` (new)
- `frontend/src/app/employer/jobs/new/page.tsx` (new)
- `frontend/src/app/employer/jobs/page.tsx` (modified)
- `frontend/src/lib/i18n/fa.ts` (modified)
- `docs/implementation-artifacts/6-2-create-job-api-ui.md` (new)

### Change Log

- 2026-06-10: Story 6.2 create job API and UI completed.

### Validation notes

- Backend: 5 tests pass (`jobs.tests.test_me_job_create`, `--keepdb`).
- Frontend: `npm run lint` and `npm run build` pass (15 routes).
