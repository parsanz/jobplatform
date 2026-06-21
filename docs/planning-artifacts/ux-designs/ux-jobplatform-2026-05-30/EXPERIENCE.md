---
name: JobPlatform
status: final
sources:
  - docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/prd.md
  - docs/planning-artifacts/architecture.md
  - docs/planning-artifacts/ux-designs/ux-jobplatform-2026-05-30/DESIGN.md
updated: 2026-06-10
validation_fixes: 2026-06-10
---

# JobPlatform — Experience Spine

> UI/UX specification for MVP. shadcn/ui + Next.js 15. **No implementation code.** Paired with `DESIGN.md`. Visual references: **spine-only** — no `mockups/`, `wireframes/`, or `imports/` in workspace; build from Page Layouts and component specs below.

## Foundation

- **Form factor:** Responsive web, **desktop-first** (PRD NFR-PLAT-2).
- **Language:** Persian (fa), **RTL** default; Vazirmatn typography.
- **Visual tone:** Blue-forward, polished, slightly fancy — soft gradients and tinted surfaces; **not** illustration-heavy or cartoonish.
- **Surfaces:** Public, Auth, Job Seeker, Employer — four route groups.
- **UI system:** shadcn/ui; tokens `{colors.*}`, `{spacing.*}`, `{typography.*}` in `DESIGN.md`.
- **Roles:** One email, one Role — UI never offers role switching (FR-3).

### Glossary (verbatim with PRD)

Use these terms in UI copy and stories: **Job Seeker**, **Employer**, **Company**, **Job**, **Open Job** / **Closed Job**, **Application**, **Application Status** (`Applied`, `Under Review`, `Accepted`, `Rejected`), **Profile**, **ProfileSkill**, **JobSkill**, **Resume**, **Skill** (catalog entry).

## Information Architecture

### Route Map

| Route | Role | Surface purpose |
|-------|------|-----------------|
| `/` | Public | Landing + latest jobs teaser |
| `/jobs` | Public | Browse + search/filter |
| `/jobs/[id]` | Public | Job detail + ApplyBar |
| `/login` | Public | Login |
| `/register/seeker` | Public | Seeker registration |
| `/register/employer` | Public | Employer registration |
| `/reset-password` | Public | Request reset |
| `/reset-password/confirm` | Public | Confirm reset (token) |
| `/seeker/profile` | Seeker | Profile, skills, resume |
| `/seeker/applications` | Seeker | Application list |
| `/seeker/applications/[id]` | Seeker | Application detail |
| `/employer/company` | Employer | Company settings |
| `/employer/jobs` | Employer | Jobs list |
| `/employer/jobs/new` | Employer | Create job |
| `/employer/jobs/[id]/edit` | Employer | Edit / close job |
| `/employer/jobs/[id]/applicants` | Employer | Per-job applicants (FR-25) |
| `/employer/applicants` | Employer | Company inbox (FR-27) |

### Navigation Model

| Role | Primary nav |
|------|-------------|
| **Public** | Jobs, Sign in, Register (Seeker \| Employer) |
| **Job Seeker** | Jobs, My Applications, Profile |
| **Employer** | My Jobs, Applicants, Company |

- **Per-job applicants:** From `/employer/jobs` → row action "View applicants" (not a top-level tab).
- **Company inbox:** Nav **Applicants** → `/employer/applicants` with Job filter.
- Employers may browse `/jobs` read-only; **Post job** only when authenticated as Employer.

## Voice and Tone

| Do | Don't |
|----|-------|
| "Apply now" | "Start your journey!" |
| "Complete your profile to apply" | "Oops! You're not ready yet" |
| "Application submitted" | "Success!!! 🎉" |
| "Reject applicant" | "Pass" |
| "This job is closed" | "Expired" (without context) |
| "This email is already registered" | "User exists" |

## Component Hierarchy

```text
App
├── AppShell
│   ├── SiteHeader (MainNav, AuthMenu | UserDropdown)
│   └── SiteFooter (public only)
├── public/
│   ├── LandingPage → HeroSection, JobCardGrid
│   ├── JobsBrowsePage → JobFiltersBar, JobCardGrid, Pagination
│   └── JobDetailPage → JobDetailHeader, JobDescription, JobSkillsBadges, ApplyBar
├── auth/
│   ├── LoginPage, RegisterSeekerPage, RegisterEmployerPage → AuthForm
│   └── PasswordResetFlow → AuthForm (request + confirm)
├── seeker/
│   ├── SeekerLayout
│   ├── ProfilePage → ProfileForm, SkillPicker, ResumeUploadZone
│   ├── ApplicationsListPage → ApplicationListRow
│   └── ApplicationDetailPage → ApplicationStatusBadge
└── employer/
    ├── EmployerLayout
    ├── CompanySettingsPage → CompanyForm
    ├── JobsListPage → JobRow
    ├── JobEditorPage → JobForm, SkillPicker
    ├── JobApplicantsPage → ApplicantFilters, ApplicantRow (table/cards)
    └── CompanyApplicantsPage → JobFilterSelect, ApplicantRow
```

**Shared:** `JobCard`, `JobFiltersBar`, `SkillPicker`, `ApplicationStatusBadge`, `ProfileCompletenessChecklist`, `EmptyState`, `ErrorState`, `AuthForm`, `Pagination`.

## Page Layouts

- **Browse `/jobs`:** `{components.page-hero}` band with `{typography.display}` headline, filters on `{colors.highlight}` chips, 3/2/1 grid of elevated cards, Pagination. Empty → `EmptyState`.
- **Detail `/jobs/[id]`:** `max-w-3xl`, header + skills + markdown body + `ApplyBar`. Closed → `Alert`, hide ApplyBar.
- **Auth:** `AuthForm` in centered Card `max-w-md` with primary top accent strip.
- **Landing `/`:** Hero gradient panel + teaser content; avoid stock imagery.
- **Seeker profile / applications / employer surfaces:** As previously documented; employer inbox uses `JobFilterSelect` + status filter chips.

## Component Patterns

| Component | Behavior |
|-----------|----------|
| **AuthForm** | RHF + Zod; submit loading disables button; field errors under inputs; generic login failure on email field ("Invalid email or password"); register shows API duplicate-email on email field; reset request always shows success copy; reset confirm shows expired token `ErrorState` with link to re-request. |
| **JobCard** | Full card navigates to detail; max 3 skill badges. |
| **JobDetailHeader** | Title, company, location, employment type, posted date. |
| **JobSkillsBadges** | All JobSkills as badges; empty none. |
| **JobFiltersBar** | Debounced search optional; Clear resets all. |
| **SkillPicker** | `Popover` + `Command`; `aria-expanded` on trigger; arrow keys in list; typeahead; `Checkbox` toggles; no free-text create; chips below trigger. |
| **ResumeUploadZone** | PDF + 5MB client check; drag optional. |
| **ApplyBar** | Guest → link `/login?next=`. Incomplete → Dialog + `ProfileCompletenessChecklist`. Complete → confirm Dialog → apply. After Dialog close, focus returns to Apply button (not trapped in sticky bar). |
| **ApplicationListRow** | Seeker list row → detail. |
| **ApplicantRow** | Employer view; status `Select` only allows FR-26 transitions; Reject → confirm Dialog. |
| **Resume link** | `<a>` or `Button` as link: visible text **"View resume for {full name}"**; `target="_blank"` `rel="noopener"`; optional `aria-label` if icon-only (prefer text). Keyboard: Tab to link, Enter opens. PDF opens in browser tab — no custom viewer MVP. |
| **EmptyState** | Icon + title + one line + single CTA (see DESIGN.md). |
| **ErrorState** | Retry or navigate away; used for list load failure. |
| **Pagination** | Page size 20. |

## State Patterns

| State | Surface | Treatment |
|-------|---------|-----------|
| Landing loading | `/` | Skeleton job cards × 3 |
| Landing empty jobs | `/` | Hero + CTA "Browse all jobs" (no featured) |
| Loading list | Jobs, applications, applicants | `Skeleton` × 6 |
| Empty jobs (filtered) | Browse | `EmptyState` + clear filters |
| Empty applications | Seeker list | `EmptyState` + Browse jobs |
| Empty applicants | Employer per-job / inbox | `EmptyState` "No applicants yet" |
| Empty employer jobs | `/employer/jobs` | `EmptyState` + **Post your first job** |
| Auth submitting | Login, register, reset | Button disabled + spinner |
| Auth invalid credentials | Login | Generic field message |
| Auth duplicate email | Register | Email field error + link to login |
| Auth reset sent | Reset request | Success `Alert` (same copy whether email exists) |
| Auth reset token invalid | Reset confirm | `ErrorState` + request new link |
| Wrong role route | Seeker on `/employer/*` or inverse | Redirect to role home + Toast "You don't have access to that page" |
| Apply gate incomplete | Job detail | Dialog + checklist |
| Duplicate apply | Job detail | Toast "You already applied to this job" |
| Closed job apply | Job detail | `Alert` + disabled apply |
| Stale tab apply after close | Job detail | API error Toast; refresh job detail |
| API error (list) | Any list | `ErrorState` with retry |
| API error (form) | Forms | Field errors + optional `ErrorState` banner |
| API error (global) | Mutations | Toast destructive |
| Status change loading | ApplicantRow | `Select` disabled until response |

## Interaction Primitives

- **Primary actions:** One primary per screen.
- **Destructive:** Reject applicant → confirm Dialog.
- **Document links:** Resume uses named link pattern (Component Patterns).
- **Keyboard:** Tab order header → main → footer; `Esc` closes top Dialog/Sheet; focus restore after Dialog.
- **Sticky ApplyBar (`<md`):** Bar is not in tab order before main content ends; after apply Dialog, focus returns to trigger — sticky bar does not create focus trap.
- **Banned:** Infinite scroll; hover-only actions on `sm`; mixed-role nav items.

## Accessibility Floor

- WCAG 2.1 Level A (PRD).
- Visible `Label` + `aria-describedby` for errors on all `AuthForm` fields.
- Status badges: text label always (DESIGN tokens are reinforcement only).
- **ApplicantRow status `Select`:** `aria-label="Application status for {name}"`; announce change via Toast ("Status updated to Under review").
- **SkillPicker:** Trigger `aria-expanded`; list operable by keyboard per shadcn Command.
- **ApplyBar:** Min 44px touch height; focus ring `{colors.primary}` via shadcn `ring`.
- **Resume link:** Discernible name; not icon-only-only.
- Single Toast viewport `aria-live="polite"`.
- Contrast: implement per DESIGN.md contrast table.

## Responsive & Platform

| Breakpoint | Behavior |
|------------|----------|
| `≥lg` | Full nav; 3-col jobs; applicant `Table` |
| `md` | 2-col jobs; table scroll |
| `<md` | 1-col; filters in `Sheet`; hamburger nav `Sheet`; applicant cards; sticky ApplyBar |

Body text never below 14px.

## Inspiration & Anti-patterns

**Lifted from:**

- **LinkedIn / Indeed (structure only):** clear job card metadata, employer applicant table, status pipeline — not visual clone.
- **shadcn/ui defaults:** inherit primitives; brand layer stays thin per DESIGN.md.

**Rejected:**

- **Gamification** — no streaks, badges for applying, celebration confetti on apply.
- **Infinite scroll** — pagination only (NFR perf + predictability).
- **Dual-role account UI** — no "switch to employer" toggle.
- **Inline PDF resume viewer** — download/new tab only MVP.
- **Chat/messaging** between seeker and employer — out of scope.
- **AI match scores in UI** — Phase 2; no placeholder scores in MVP.

## Key Flows

### Flow 1 — Maya applies (UJ-1)

**Persona:** Maya, career changer, first-time JobPlatform user.

1. Maya opens `/jobs` (public), searches "developer".
2. Opens job detail; clicks **Sign in to apply** → `/login?next=/jobs/[id]`.
3. Chooses **Register as seeker** → `AuthForm` with name.
4. **Edge case:** If she tries **Register as employer** with same email later → email error "This email is already registered. Sign in or use a different email."
5. Lands on `/seeker/profile`; adds ProfileSkills via `SkillPicker`, uploads PDF.
6. Returns to job detail; **Apply now** → confirm Dialog → success Toast.
7. **Climax:** `/seeker/applications` shows new row, status **Applied**.
8. Later, status shows **Under review** after employer action.

### Flow 2 — James hires (UJ-2)

**Persona:** James, bakery owner, first job post.

1. James registers as employer with company name → `/employer/jobs`.
2. **Empty state** if no jobs → **Post your first job**.
3. JobEditor + `SkillPicker` → publishes Open job.
4. Opens `/employer/jobs/[id]/applicants` or company **Applicants** inbox; reviews resume via **View resume for {name}**.
5. Sets status **Under review** → **Accepted**; Reject others with confirm Dialog.
6. **Climax:** Accepted applicant visible with **Accepted** badge; closed job still shows historical applications.
7. **Edge case:** James **closes job**; seeker with stale tab clicks Apply → Toast error, job shows Closed.

### Flow 3 — Guest browse (FR-15)

**Persona:** Visitor, no account.

1. Visitor browses `/jobs` and reads `/jobs/[id]` without signing in.
2. Any apply action routes to seeker login/register.
3. **Climax:** Discovery without friction — no forced signup until apply intent.

### Flow 4 — Alex builds skills for AI matching (UJ-3)

**Persona:** Alex, job seeker preparing profile for future matching (no AI UI in MVP).

1. Alex signs in, opens `/seeker/profile`.
2. Opens `SkillPicker`, searches catalog, adds ProfileSkills (e.g. Python, Customer Service).
3. Saves profile; skills appear as chips on profile.
4. Alex browses a job whose JobSkills overlap — sees matching badges on job detail (visual overlap only, no score).
5. **Climax:** ProfileSkills persisted with stable IDs; employer's Job uses same catalog IDs — data ready for Phase 2 matching without UI.
6. **Failure path:** Removing last ProfileSkill while incomplete for apply → apply gate blocks with checklist "At least one skill required."

## UX → Epic Handoff Notes

Group epics: Foundation → Public → Auth → Seeker → Employer. Each story cites **route** + **components** + **FR** + **UJ** where applicable.

After review, proceed with `/bmad-create-epics-and-stories` step 02 (`[C]`).
