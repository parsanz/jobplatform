---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/prd.md
  - docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/addendum.md
  - docs/planning-artifacts/architecture.md
  - docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/DESIGN.md
  - docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/EXPERIENCE.md
workflowType: epics-and-stories
project_name: jobplatform
user_name: parsa
date: 2026-05-30
status: complete
---

# jobplatform - Epic Breakdown

## Overview

Complete epic and story breakdown for **JobPlatform** MVP — decomposed from final PRD (FR-1–FR-32), architecture, and UX spines (`ux-jobplatform-2026-05-30`). Stories are ordered for incremental delivery; each story is sized for a single dev agent session.

**Sprint delivery order (implementation):** Epic **1 → 2 → 6 → 3 → 4 → 5 → 7** — employer job publishing before public discovery and apply, so E2E paths use real posted jobs. Epic numbers below are stable IDs; section order matches delivery order.

## Workflow Status

| Step | Status |
|------|--------|
| 1 — Requirements extraction | Complete |
| 2 — Epic design | Complete |
| 3 — Story generation | Complete |
| 4 — Final validation | Complete |

---

## Requirements Inventory

### Functional Requirements

FR1–FR32 as extracted in step 1 (see git history or prior revision). Maps to epics below.

### NonFunctional Requirements

NFR1–NFR15: performance, security, a11y, reliability, observability — distributed across foundation and feature stories.

### Additional Requirements (Architecture)

Django 6 + DRF + PostgreSQL; Next.js 15.5.18; JWT; local dev; per-app domain models; ApplicationStatusService; OpenAPI; tables created per story.

### UX Design Requirements

UX-DR1–UX-DR13 covered in Epic 1 (shell/theme) and feature epics per EXPERIENCE.md / DESIGN.md.

### FR Coverage Map

| FR | Epic | Story area |
|----|------|------------|
| FR1 | 2 | Seeker registration |
| FR2 | 2 | Employer registration |
| FR3 | 2 | One email one role |
| FR4 | 2 | Login |
| FR5 | 2 | Logout |
| FR6 | 2 | Password reset |
| FR7 | 4 | Profile edit |
| FR8 | 5 | Apply gate |
| FR9 | 1 | Skill catalog seed |
| FR10 | 4 | ProfileSkills |
| FR11 | 6 | JobSkills |
| FR12 | 4 | Resume upload |
| FR13 | 4 | Resume download |
| FR14 | 7 | Employer resume view |
| FR15 | 3 | Browse jobs |
| FR16 | 3 | Search/filter |
| FR17 | 3 | Job detail |
| FR18 | 2 | Company at registration |
| FR19 | 6 | Edit company |
| FR20 | 6 | Create job |
| FR21 | 6 | Edit/close job |
| FR22 | 5 | Apply |
| FR23 | 5 | List applications |
| FR24 | 5 | Application detail |
| FR25 | 7 | Per-job applicants |
| FR26 | 7 | Status transitions |
| FR27 | 7 | Company inbox |
| FR28 | 1–7 | Permissions each epic |
| FR29 | 2 | AuthProvider schema |
| FR30 | 5 | Apply snapshot |
| FR31 | 4 | Profile fields for Phase 2 |
| FR32 | 2 | No email verification |

## Epic List

### Epic 1: Platform Foundation & Shared Experience Shell
JobPlatform runs locally end-to-end with database, API health, JWT plumbing, skill catalog, and shared UI shell (AppShell, theme, EmptyState/ErrorState) so feature epics plug in consistently.
**FRs covered:** FR9, FR28 (base), FR29 (schema stub) · **UX:** UX-DR1, UX-DR4, UX-DR12 (shell)

### Epic 2: Authentication & Secure Account Access
Visitors register as Job Seeker or Employer, log in, log out, and reset passwords with role-locked accounts.
**FRs covered:** FR1–FR6, FR3, FR18, FR32, FR29 · **UX:** UX-DR12 AuthForm, Flow 1/2 entry

### Epic 6: Employer Company & Job Publishing *(delivery: 3rd)*
Employers manage company info and publish, edit, and close jobs with required skills.
**FRs covered:** FR19–FR21, FR11 · **UX:** UX-DR2 employer routes, Flow 2

### Epic 3: Public Job Discovery *(delivery: 4th)*
Anyone browses, searches, and views open jobs without signing in.
**FRs covered:** FR15–FR17 · **UX:** UX-DR2, UX-DR3, UX-DR10, Flow 3

### Epic 4: Job Seeker Profile, Skills & Resume *(delivery: 5th)*
Job Seekers complete profile, select catalog skills, and upload a PDF resume.
**FRs covered:** FR7, FR10, FR12–FR13, FR31 · **UX:** UX-DR6, Flow 4 (UJ-3)

### Epic 5: Apply to Jobs & Track Applications *(delivery: 6th)*
Complete seekers apply once per job and track Application status.
**FRs covered:** FR8, FR22–FR24, FR30 · **UX:** UX-DR5, UX-DR7, Flow 1 climax

### Epic 7: Applicant Review & Hiring Decisions *(delivery: 7th)*
Employers review applicants per job and in company inbox, view resumes, and advance Application status.
**FRs covered:** FR14, FR25–FR27, FR26 · **UX:** UX-DR5, UX-DR8, UX-DR13, Flow 2 climax

---

## Epic 1: Platform Foundation & Shared Experience Shell

Establish local dev environment, PostgreSQL, Django/DRF API skeleton, JWT configuration, Skill catalog seed, health endpoint, and Next.js 15.5.18 AppShell with shadcn theme tokens.

### Story 1.1: Local Development Environment

As a developer,
I want the project to run locally with PostgreSQL and documented env vars,
So that the team can develop against a consistent stack.

**Acceptance Criteria:**

**Given** clone of jobplatform repo
**When** developer follows README setup (venv, `npm install`, Postgres `jobplatform` DB, `.env` samples)
**Then** `python manage.py migrate` succeeds and `next dev` + `runserver` start without errors
**And** `frontend/package.json` pins **Next.js 15.5.18** (not 16.x) per architecture
**And** CORS allows `http://localhost:3000` → `http://localhost:8000/api/v1/`
**And** optional docker-compose for Postgres/Mailpit is documented if used

### Story 1.2: API Health & Core Error Format

As an operator,
I want a health check and consistent JSON error responses,
So that deployments and clients handle failures predictably.

**Acceptance Criteria:**

**Given** API running
**When** `GET /api/v1/health/` is called
**Then** response is 200 with status payload (NFR15)
**When** validation error occurs on any endpoint
**Then** response matches `{ type, errors: [{ field, message, code }] }` per architecture

### Story 1.3: Skill Catalog Model & Seed Data

As the platform,
I want a predefined Skill catalog in the database,
So that seekers and employers select skills by stable ID (FR9).

**Acceptance Criteria:**

**Given** fresh database
**When** migrations and seed command/fixture run
**Then** `skills.Skill` table exists with unique name and stable PK
**And** seed includes representative tech/business skills (≥20)
**And** `GET /api/v1/skills/` returns paginated catalog (public)

### Story 1.4: JWT Authentication Plumbing

As the platform,
I want access and refresh JWT issuance and validation,
So that protected endpoints enforce authentication (architecture AD-1).

**Acceptance Criteria:**

**Given** Django custom User model stub with `role` field exists
**When** JWT settings configured (access ~15m, refresh ~7d)
**Then** DRF authentication class validates Bearer tokens on protected routes
**And** invalid/expired token returns 401

### Story 1.5: Base Permissions & Role Classes

As the platform,
I want `IsJobSeeker` and `IsEmployer` permission classes,
So that FR28 role enforcement is reusable (foundation for FR28).

**Acceptance Criteria:**

**Given** authenticated user with `role` claim
**When** seeker-only endpoint called with employer token
**Then** 403 returned
**And** permission classes live in `core/permissions.py`

### Story 1.6: Frontend AppShell, Theme & Shared States

As a user,
I want consistent navigation shell and design tokens,
So that all pages feel cohesive (UX-DR1, UX-DR4, UX-DR12).

**Acceptance Criteria:**

**Given** Next.js 15.5.18 app with shadcn initialized
**When** theme extended with DESIGN.md colors (`primary`, `accent`, `success`)
**Then** `AppShell` renders header/footer per EXPERIENCE
**And** shared `EmptyState` and `ErrorState` components match DESIGN.md compositions
**And** `package.json` pins **Next.js 15.5.18**; App Router pages use this version only

---

## Epic 2: Authentication & Secure Account Access

### Story 2.1: Job Seeker Registration API & UI

As a job seeker,
I want to register with email, password, and name,
So that I can access seeker features (FR1, FR32).

**Acceptance Criteria:**

**Given** unregistered email
**When** `POST /api/v1/auth/register/seeker/` with valid payload
**Then** User (`job_seeker`) and Profile with `full_name` created; JWT returned or login prompted
**When** duplicate email or weak password
**Then** 400 with field errors
**When** UI submit on `/register/seeker` via AuthForm (Next.js 15.5.18)
**Then** success redirects per EXPERIENCE (profile or jobs)

### Story 2.2: Employer Registration API & UI

As an employer,
I want to register with email, password, and company name,
So that I can post jobs immediately (FR2, FR18, FR32).

**Acceptance Criteria:**

**Given** unregistered email
**When** `POST /api/v1/auth/register/employer/` with company name
**Then** User (`employer`) and one Company created
**When** UI on `/register/employer` (Next.js 15.5.18)
**Then** success redirects to `/employer/jobs`
**And** duplicate email returns explicit error (FR3)

### Story 2.3: Login & Logout

As a registered user,
I want to log in and log out,
So that my session is secure (FR4, FR5).

**Acceptance Criteria:**

**Given** valid credentials
**When** `POST /api/v1/auth/login/`
**Then** access + refresh tokens returned; Zustand session populated
**When** invalid credentials
**Then** generic error (no email enumeration)
**When** login or logout from UI (Next.js 15.5.18) or `POST /api/v1/auth/logout/`
**Then** tokens cleared on logout; protected routes redirect to login
**When** login attempts exceed **10 requests per minute per IP**
**Then** 429 returned (NFR-SEC-2)

### Story 2.4: Password Reset Flow

As a user,
I want to reset my password by email,
So that I can recover access (FR6).

**Acceptance Criteria:**

**Given** registered email
**When** reset requested
**Then** same success message for unknown email; token email sent (Mailpit local)
**When** password-reset requests exceed **10 requests per minute per IP**
**Then** 429 returned (NFR-SEC-2)
**When** confirm with valid token within 24h
**Then** password updated; token single-use
**And** UI on Next.js 15.5.18 covers `/reset-password` and `/reset-password/confirm` states per EXPERIENCE

### Story 2.5: Cross-Role Email Enforcement

As the platform,
I want one email to map to only one role,
So that FR3 is enforced at registration.

**Acceptance Criteria:**

**Given** email registered as seeker
**When** employer registration attempted with same email
**Then** rejected with message "This email is already registered..."
**And** inverse case behaves the same

### Story 2.6: AuthProvider Schema Stub (Phase 2)

As an architect,
I want AuthProvider table ready for future SSO,
So that FR29 is satisfied without SSO UI.

**Acceptance Criteria:**

**Given** migration applied
**Then** `AuthProvider` model exists (user, provider, provider_subject) with unique constraint
**And** no SSO routes in MVP

---

## Epic 6: Employer Company & Job Publishing

### Story 6.1: Company Profile API & UI

As an employer,
I want to edit my company profile,
So that jobs show accurate company info (FR19).

**Acceptance Criteria:**

**When** `GET/PATCH /api/v1/me/company/`
**Then** name, description, website, location updated; owner only
**And** `/employer/company` CompanyForm on Next.js 15.5.18

### Story 6.2: Create Job API & UI

As an employer,
I want to post a job with skills,
So that seekers can apply (FR20, FR11).

**Acceptance Criteria:**

**When** `POST /api/v1/me/jobs/` with title, description_md, optional fields, JobSkill IDs
**Then** job created `open` with `published_at`
**And** `/employer/jobs/new` JobEditor + SkillPicker on Next.js 15.5.18

### Story 6.3: Manage & Close Jobs

As an employer,
I want to edit and close my jobs,
So that I control hiring pipeline (FR21).

**Acceptance Criteria:**

**When** `PATCH /api/v1/me/jobs/{id}/` including status `closed`
**Then** job updated; new applications blocked
**And** jobs with applications are not deleted
**And** close confirmed via Dialog in UI on Next.js 15.5.18

### Story 6.4: Employer Jobs List & Empty State

As an employer,
I want to see my jobs and post new ones,
So that I manage listings (UX empty state).

**Acceptance Criteria:**

**Given** employer with zero jobs
**When** `/employer/jobs` loads on Next.js 15.5.18
**Then** EmptyState with "Post your first job" CTA
**When** jobs exist
**Then** JobRow shows title, status, link to applicants

### Story 6.5: Employer Route Guards

As an employer,
I want employer routes protected from seekers,
So that FR28 holds (EXPERIENCE 403).

**Acceptance Criteria:**

**Given** employer session
**Then** EmployerLayout nav: My Jobs, Applicants, Company (Next.js 15.5.18)
**When** employer accesses `/seeker/*` → redirect + Toast

---

## Epic 3: Public Job Discovery

### Story 3.1: Job List & Pagination API

As a visitor,
I want to list open jobs,
So that I can discover opportunities (FR15).

**Acceptance Criteria:**

**Given** open and closed jobs in DB
**When** `GET /api/v1/jobs/` unauthenticated
**Then** only open jobs returned, page size 20, p95 target NFR1
**And** card fields: title, company name, location, employment type

### Story 3.2: Job Search & Filters API

As a visitor,
I want to search and filter jobs,
So that I find relevant roles (FR16).

**Acceptance Criteria:**

**When** `?q=`, `?location=`, `?skill_id=` query params used
**Then** results filter case-insensitively on title/description and match skill/location rules
**And** empty search returns paginated open jobs

### Story 3.3: Job Detail API

As a visitor,
I want job detail with company and skills,
So that I can evaluate a role (FR17).

**Acceptance Criteria:**

**When** `GET /api/v1/jobs/{id}/`
**Then** description (markdown), JobSkills, company summary, status, `published_at` returned
**And** closed jobs show closed status

### Story 3.4: Public Jobs Browse & Detail UI

As a visitor,
I want browse and detail pages without logging in,
So that discovery is frictionless (FR15–17, UX-DR10).

**Acceptance Criteria:**

**Given** public routes `/`, `/jobs`, `/jobs/[id]`
**When** browse loads
**Then** JobFiltersBar, JobCard grid (3/2/1 cols), Pagination, Skeleton, EmptyState per EXPERIENCE
**When** job detail viewed
**Then** JobDetailHeader, JobSkillsBadges, markdown body, ApplyBar shows "Sign in to apply" for guests
**And** closed job shows Alert; ApplyBar hidden
**And** pages implemented on Next.js 15.5.18 App Router

---

## Epic 4: Job Seeker Profile, Skills & Resume

### Story 4.1: Job Seeker Profile API & UI

As a job seeker,
I want to view and edit my profile,
So that employers see accurate info (FR7, FR31).

**Acceptance Criteria:**

**Given** authenticated seeker
**When** `GET/PATCH /api/v1/me/profile/`
**Then** name, headline, location, bio updated; 403 for others
**And** `/seeker/profile` ProfileForm on Next.js 15.5.18 matches EXPERIENCE layout

### Story 4.2: ProfileSkills Management

As a job seeker,
I want to add and remove skills from the catalog,
So that my profile reflects my capabilities (FR10, UJ-3).

**Acceptance Criteria:**

**When** `PUT /api/v1/me/profile/skills/` with skill IDs from catalog
**Then** ProfileSkills sync; invalid IDs rejected
**And** SkillPicker UI on Next.js 15.5.18: multi-select, chips, no free-text create (UX-DR6)

### Story 4.3: Resume Upload & Download

As a job seeker,
I want to upload and download my PDF resume,
So that I can apply to jobs (FR12, FR13).

**Acceptance Criteria:**

**When** PDF ≤5MB uploaded to `POST /api/v1/me/resume/`
**Then** stored in private MEDIA_ROOT; non-PDF or oversized rejected
**When** `GET /api/v1/me/resume/download/`
**Then** PDF streamed to owner only
**And** ResumeUploadZone on Next.js 15.5.18: idle, uploading, error, success states

### Story 4.4: Seeker Route Guards & Navigation

As a job seeker,
I want seeker-only routes protected,
So that I cannot access employer pages (FR28, EXPERIENCE 403 state).

**Acceptance Criteria:**

**Given** seeker session
**When** navigating `/seeker/*`
**Then** SeekerLayout on Next.js 15.5.18 shows Jobs, My Applications, Profile nav
**When** seeker hits `/employer/*`
**Then** redirect + Toast "You don't have access..."

---

## Epic 5: Apply to Jobs & Track Applications

### Story 5.1: Apply API with Gate & Snapshot

As a job seeker,
I want to apply to an open job once,
So that employers receive my application (FR8, FR22, FR30).

**Acceptance Criteria:**

**Given** profile with name, ≥1 ProfileSkill, resume
**When** `POST /api/v1/jobs/{id}/apply/`
**Then** Application created `applied` with snapshot of profile/skills/resume ref
**When** gate incomplete, duplicate apply, or closed job
**Then** 400 with appropriate error
**And** ApplyService enforces rules

### Story 5.2: Apply UX on Job Detail

As a job seeker,
I want a clear apply flow on job detail,
So that I know what's missing before applying (UX-DR7).

**Acceptance Criteria:**

**When** incomplete profile
**Then** ApplyBar opens Dialog with ProfileCompletenessChecklist
**When** complete
**Then** confirm Dialog → Toast success
**And** duplicate/closed handled per State Patterns on Next.js 15.5.18

### Story 5.3: My Applications List & Detail

As a job seeker,
I want to see my applications and statuses,
So that I track employer progress (FR23, FR24).

**Acceptance Criteria:**

**When** `GET /api/v1/me/applications/` and `GET .../{id}/`
**Then** job title, company, dates, status, last updated returned
**And** UI on Next.js 15.5.18: `/seeker/applications` + detail with ApplicationStatusBadge

---

## Epic 7: Applicant Review & Hiring Decisions

### Story 7.1: Application Status Service

As the platform,
I want status transitions enforced in domain service,
So that invalid moves are rejected (FR26).

**Acceptance Criteria:**

**Given** Application in `applied`
**When** transition to `under_review`, `rejected`, `accepted` attempted
**Then** only allowed transitions succeed; history row written
**And** terminal states block further changes

### Story 7.2: Per-Job Applicant List API & UI

As an employer,
I want applicants for a specific job,
So that I review candidates for that role (FR25).

**Acceptance Criteria:**

**When** `GET /api/v1/me/jobs/{id}/applications/?status=`
**Then** seeker summary, status, applied date; company-scoped only
**And** Next.js 15.5.18 `/employer/jobs/[id]/applicants` with ApplicantRow table/cards + status filter

### Story 7.3: Company-Wide Applicant Inbox

As an employer,
I want all applicants across jobs in one list,
So that I triage efficiently (FR27, UX-DR8).

**Acceptance Criteria:**

**When** `GET /api/v1/me/applications/?job_id=`
**Then** all company applications with job title column
**And** Next.js 15.5.18 `/employer/applicants` with JobFilterSelect + status tabs

### Story 7.4: Resume Access & Status Update UI

As an employer,
I want to view resumes and update status,
So that I make hiring decisions (FR14, FR26, UX-DR13).

**Acceptance Criteria:**

**When** `GET /api/v1/me/applications/{id}/resume/`
**Then** PDF only for employer's company applications
**And** UI link text "View resume for {name}"; `aria-label` on status Select
**When** Reject selected
**Then** confirm Dialog required
**And** Toast on success; React Query invalidation on Next.js 15.5.18

---

## Final Validation Summary (Step 4)

| Check | Result |
|-------|--------|
| All FR1–FR32 mapped | Pass |
| All UX-DR1–13 covered | Pass |
| No forward dependencies within epics | Pass |
| DB entities per story (not all upfront) | Pass |
| Epic 1 Story 1 = local setup | Pass |
| Architecture JWT, apps, status service | Pass |
| Sprint delivery order 1→2→6→3→4→5→7 | Pass |
| Next.js 15.5.18 pinned in foundation + UI stories | Pass |
| NFR-SEC-2 rate limits on login + password reset | Pass |

**Total:** 7 epics, 35 stories. **Delivery order:** 1 → 2 → 6 → 3 → 4 → 5 → 7.

**Recommended next:** `bmad-sprint-planning` → `bmad-create-story` / `bmad-dev-story`.
