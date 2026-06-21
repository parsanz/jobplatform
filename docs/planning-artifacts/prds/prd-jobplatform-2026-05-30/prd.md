---
title: JobPlatform
status: final
created: 2026-05-30
updated: 2026-05-30
---

# PRD: JobPlatform

Production launch scope for a two-sided job marketplace connecting Job Seekers with Employers.

## 0. Document Purpose

This PRD is the authoritative requirements contract for **JobPlatform** v1 (MVP). Primary readers: product owner, UX (`bmad-ux`), architecture (`bmad-create-architecture`), and epics/stories (`bmad-create-epics-and-stories`). Implementation stack and auth evolution live in `addendum.md`.

**Structure:** Glossary-anchored vocabulary; features in §4 with globally numbered FRs (FR-1…FR-32); user journeys (UJ-1…UJ-3); confirmed decisions in §11. Repo placeholder files (`docs/architecture.md`, `docs/database.md`, `docs/prd.md`) are not inputs — this workspace is canonical.

## 1. Vision

JobPlatform is a web marketplace where people looking for work discover open roles and apply with a profile and resume, and business owners publish roles and review candidates in one place. Seekers avoid repeating the same application effort; employers get a single channel to post Jobs and triage Applications through a clear status pipeline.

Built for **production launch**: separate seeker and employer accounts (one Role per email), reliable Application state, Skills on Profiles and Jobs (foundation for Phase 2 AI matching), and data models that support future SSO and AI without rework. Phase 2 adds Google/LinkedIn SSO, email verification, AI recommendations, matching, and resume generation — none ship in MVP.

## 2. Target User

### 2.1 Jobs To Be Done

**Job Seeker**

- Find relevant Open Jobs without hunting across disconnected sites.
- Present a credible Profile (Skills + Resume) once and reuse it when applying.
- Apply quickly and track whether an Employer advanced their Application.
- Trust that each Application was received and remains visible.

**Employer (Business Owner)**

- Represent a Company when posting Jobs.
- Publish Jobs with explicit Skill requirements.
- Review all applicants across Jobs in one place and advance hiring stages.
- Avoid duplicate Applications from the same seeker for the same Job.

### 2.2 Non-Users (v1)

- **Platform Administrator / Moderator** — no admin console or moderation workflows.
- **Recruiter agencies** with multiple unrelated Companies — one Employer User, one Company in MVP.
- **Paid placement / billing users** — no payments or featured listings.
- **Job alert subscribers** — no alert product in MVP.
- **Dual-role users** — one email cannot be both Job Seeker and Employer (FR-3).

### 2.3 Key User Journeys

**UJ-1. Maya registers as a Job Seeker and applies to her first Job**

Maya discovers JobPlatform via search. She registers with email, password, and **name**, then adds Skills from the platform catalog and uploads a PDF Resume. She browses Open Jobs without logging in, signs in to apply, and submits an Application in **Applied** status. Later she sees **Under Review** on her applications list.

- **Edge case:** Registering the same email as Employer is rejected with a clear error.

**UJ-2. James posts a Job and accepts an applicant**

James registers as Employer with email, password, and **company name** (Company created immediately). He posts a Job with required Skills from the catalog. Applicants appear in his per-Job list and **company-wide inbox** (FR-27). He moves strong candidates to **Under Review**, then **Accepted** or **Rejected**. Closing a Job blocks new Applications; existing ones remain.

- **Edge case:** A seeker with a stale Job detail tab gets an error when applying after close.

**UJ-3. Alex builds Skills for future AI matching**

Alex adds ProfileSkills from the predefined catalog. Employers attach JobSkills from the same catalog. MVP does not score matches; data is stored consistently for Phase 2.

## 3. Glossary

- **User** — Person with email/password credentials. One **Role** per User in MVP.
- **Role** — `Job Seeker` or `Employer`. Set at registration; immutable in MVP.
- **Job Seeker** — User with Role `Job Seeker`.
- **Employer** — User with Role `Employer`.
- **Profile** — Job Seeker record: name (required), optional headline/location/bio, ProfileSkills, Resume. One per Job Seeker.
- **Company** — Organization owned by one Employer. Created at Employer registration with company name; editable thereafter.
- **Job** — Employer-published opening with description, metadata, JobSkills, status `Open` or `Closed`.
- **Skill** — Entry in the platform **Skill catalog** (predefined common tech/business skills in MVP).
- **ProfileSkill** — Profile ↔ Skill association (seeker selections from catalog).
- **JobSkill** — Job ↔ Skill association (required skills from catalog).
- **Resume** — Job Seeker's PDF (max 5 MB); one active file per Profile in MVP.
- **Application** — Seeker's submission to a Job. At most one per Job Seeker per Job.
- **Application Status** — `Applied` → `Under Review` → `Accepted` | `Rejected` (terminal: `Accepted`, `Rejected`).
- **AuthProvider** — Identity mechanism (email/password MVP; Google/LinkedIn Phase 2). See addendum.
- **Open Job** / **Closed Job** — Accepts or blocks new Applications, respectively.

## 4. Features

### 4.1 Account Registration & Authentication

**Description:** Email/password accounts with fixed Role. SSO-ready schema; no SSO UI in MVP. Realizes UJ-1, UJ-2.

#### FR-1: Job Seeker registration

A visitor registers as Job Seeker with **email**, **password**, **password confirmation**, and **name** (full name). Realizes UJ-1.

**Consequences (testable):**
- Creates User (`Job Seeker`) and Profile with name populated.
- Duplicate email (any Role) rejected.
- Password: ≥8 characters, at least one letter and one number.
- Invalid email format rejected.
- No email verification step; user may log in and use seeker features immediately (FR-32).

#### FR-2: Employer registration

A visitor registers as Employer with **email**, **password**, **password confirmation**, and **company name**. Realizes UJ-2.

**Consequences (testable):**
- Creates User (`Employer`) and **one** Company with that name.
- Same duplicate-email rules as FR-1.
- Employer may post Jobs without a separate Company-creation step.
- No email verification step (FR-32).

#### FR-3: One email, one Role (MVP)

One email maps to at most one User and one Role.

**Consequences (testable):**
- Cross-role registration on same email fails with explicit error.

**Out of Scope:** Role switching, multi-role accounts, account linking.

#### FR-4: Login

Registered Users log in with email and password.

**Consequences (testable):**
- Valid credentials establish authenticated session/token for protected routes.
- Invalid credentials return generic error (no email enumeration).
- No account lockout beyond rate limits (NFR-SEC-2).

#### FR-5: Logout

Authenticated Users log out; subsequent protected requests require re-authentication.

#### FR-6: Password reset

Users reset password via email link (24-hour, single-use token). Unknown email receives same success response as known email.

**Consequences (testable):**
- New password must meet FR-1 policy.
- Passwords stored hashed (never plaintext).

#### FR-32: No email verification (MVP)

Registration does not require verified email. Job Seekers may apply and Employers may post Jobs immediately after registration.

**Out of Scope (Phase 2):** Email verification before sensitive actions.

---

### 4.2 Job Seeker Profile

**Description:** Profile supports apply gate and employer review. Realizes UJ-1, UJ-3.

#### FR-7: View and edit Profile

Job Seeker edits headline, location, and bio/summary. **Name** set at registration; editable in Profile.

**Consequences (testable):**
- Only owner can edit.
- Updates visible on Application summaries to Employers.

#### FR-8: Profile completeness gate for apply

Apply (FR-22) blocked until: **name** present on Profile, **≥1 ProfileSkill**, and **Resume** uploaded (FR-12).

**Consequences (testable):**
- Apply returns guided error listing missing items.

---

### 4.3 Skills

**Description:** Shared predefined **Skill catalog** for ProfileSkills and JobSkills. Realizes UJ-3.

#### FR-9: Skill catalog (predefined)

The platform provides a maintained catalog of common tech and business Skills (seeded at deploy; extensible by operators via data migration/admin script, not end-user free-text in MVP).

**Consequences (testable):**
- Each Skill has stable ID and display name.
- Seekers and Employers **select** from catalog only; cannot create arbitrary new Skill names in UI.

#### FR-10: Manage ProfileSkills

Job Seeker adds/removes ProfileSkills by selecting from catalog.

**Consequences (testable):**
- Profile reflects current selections.
- Removing ProfileSkill does not remove Skill from catalog or Jobs.

#### FR-11: Manage JobSkills

Employer adds/removes JobSkills on owned Jobs from catalog during create/edit.

**Consequences (testable):**
- Job detail and browse surfaces show JobSkills.

---

### 4.4 Resume (PDF)

**Description:** One active PDF Resume per Profile. Realizes UJ-1.

#### FR-12: Upload Resume PDF

Job Seeker uploads PDF only, max **5 MB**.

**Consequences (testable):**
- Rejects non-PDF and files >5 MB.
- New upload replaces prior Resume.

#### FR-13: View and download own Resume

Owner downloads/views stored PDF with correct `application/pdf` response.

#### FR-14: Employer view Resume on Application

Employer opens Resume PDF only via Applications for their Company's Jobs.

**Out of Scope:** DOCX, multi-version resumes, AI-generated Resume (Phase 2).

---

### 4.5 Job Discovery (Browse & Search)

**Description:** Public discovery; authentication required only to apply. Desktop-first, responsive web. Realizes UJ-1.

#### FR-15: Browse Open Jobs

**Any visitor** (unauthenticated) lists Open Jobs with pagination (20 per page).

**Consequences (testable):**
- Closed Jobs excluded from default browse.
- Card shows title, Company name, location, employment type when set.

#### FR-16: Search and filter Jobs

Visitors search title/description (case-insensitive) and filter by location text and catalog Skill.

#### FR-17: Job detail

Visitors view description, Company summary, JobSkills, posted date, Open/Closed status.

**Consequences (testable):**
- Closed Jobs: Apply hidden/disabled; FR-22 rejects if attempted.

---

### 4.6 Company (Employer)

**Description:** One Company per Employer; created at registration. Realizes UJ-2.

#### FR-18: Company at registration

Employer registration (FR-2) creates exactly one Company. Second Company creation blocked in MVP.

#### FR-19: Edit Company

Employer updates Company name, description, optional website, optional location.

**Consequences (testable):**
- Only owning Employer edits; updates appear on Job detail.

**Out of Scope (MVP):** Multiple Companies per Employer.

---

### 4.7 Job Posting (Employer)

**Description:** Jobs under Employer's Company. Realizes UJ-2.

#### FR-20: Create Job

Employer creates Job with required title and description (markdown stored, sanitized on render), optional location, optional employment type (Full-time, Part-time, Contract, Internship), and JobSkills from catalog.

**Consequences (testable):**
- Default status `Open`; linked to Company; `published_at` recorded.

#### FR-21: Edit and close Job

Employer edits fields and may set status `Closed`.

**Consequences (testable):**
- Close blocks FR-22 immediately.
- Jobs with Applications are not deleted — close only.

---

### 4.8 Applications (Job Seeker)

**Description:** Apply once per Job; track status. Realizes UJ-1, UJ-2.

#### FR-22: Apply to Job

Authenticated Job Seeker applies to Open Job when FR-8 satisfied and no existing Application for that Job.

**Consequences (testable):**
- Creates Application (`Applied`) with timestamp and snapshot of Profile fields, ProfileSkills, Resume reference.
- Duplicate apply to same Job rejected.
- Closed Job rejected.
- Unauthenticated user directed to register/login as Job Seeker.

#### FR-23: List own Applications

Seeker lists Applications with Job title, Company, applied date, current status (newest first).

#### FR-24: View Application detail (seeker)

Seeker views current Application Status and last updated time.

**Out of Scope:** Withdraw, cover letter, messaging.

---

### 4.9 Applicant Management (Employer)

**Description:** Per-Job and company-wide applicant views. Realizes UJ-2.

#### FR-25: List applicants per Job

Employer lists Applications for a Job: seeker name, headline, ProfileSkills summary, status, applied date, Resume access (FR-14). Filter by status.

#### FR-26: Update Application Status

| From | To |
|------|-----|
| Applied | Under Review, Rejected |
| Under Review | Accepted, Rejected |
| Accepted, Rejected | *(terminal — no further transitions)* |

**Consequences (testable):**
- Invalid transitions rejected.
- Status change updates timestamp visible to seeker.
- Cannot revert to `Applied`.

#### FR-27: Company-wide applicant inbox

Employer views **all** Applications across their Company's Jobs in one list, with Job title on each row; **filter by Job** supported.

**Consequences (testable):**
- Same authorization as FR-25; company-scoped data only.

---

### 4.10 Authorization & Role Enforcement

#### FR-28: Role-based enforcement

Job Seeker and Employer actions enforced by Role and object ownership (403 on violation).

---

### 4.11 Phase 2 Readiness

#### FR-29: AuthProvider extensibility

Schema supports future Google/LinkedIn AuthProvider records; email/password unchanged at launch.

#### FR-30: AI-ready Skill and Application data

Stable Skill IDs on ProfileSkills/JobSkills; Application stores apply-time snapshot for Phase 2 matching.

#### FR-31: AI resume generation boundary

MVP does not generate resumes; Profile fields and Skills sufficient for future PDF generation from Profile data.

---

## 5. Non-Goals (Explicit)

- Google / LinkedIn SSO (Phase 2)
- **Email verification** (Phase 2)
- AI recommendations, matching, resume generation (Phase 2)
- Payments, featured posts, billing
- Job alerts (email/push)
- In-platform messaging
- Admin/moderation console (unless legally required later)
- Native mobile apps
- Multi-role or role-switching accounts
- ATS integrations
- Non-PDF resumes
- User-created Skill names (free-text catalog additions in UI)
- Multiple Companies per Employer

## 6. MVP Scope

### 6.1 In Scope

- Responsive web (desktop-first)
- Auth: register, login, logout, password reset; no email verification
- Seeker register (email, password, name); Employer register (email, password, company name)
- Profile, predefined Skills, PDF Resume (5 MB)
- Public browse/search; login required to apply
- Apply once per Job; status tracking
- Employer Jobs CRUD (close, not delete), applicant lists, company-wide inbox
- Application status workflow
- SSO/AI-ready data model without Phase 2 behavior

### 6.2 Out of Scope for MVP

| Item | Reason |
|------|--------|
| Email verification | Phase 2 per product decision |
| SSO, AI | Phase 2 |
| Payments, alerts, featured jobs | Explicit exclusion |
| Admin moderation | No operator role |
| DOCX resumes, multi-resume | PDF-only decision |
| Dual Role per email | Explicit rule |
| Multiple Companies per Employer | Phase 2+ |
| Native apps | Web-only |

## 7. Success Metrics

**Primary**

- **SM-1:** ≥80% of registered Employers publish ≥1 Open Job within 7 days of registration. Validates FR-2, FR-20.
- **SM-2:** ≥50% of Job Seekers meeting FR-8 submit ≥1 Application within 14 days. Validates FR-8, FR-10, FR-12, FR-22.
- **SM-3:** ≥90% of Applications reach `Under Review` or terminal status within 30 days. Validates FR-26.

**Secondary**

- **SM-4:** ≥40% of Job detail views from search/filter (FR-16).
- **SM-5:** <5% mobile bounce on Job detail and Apply flows.

**Counter-metrics**

- **SM-C1:** Do not optimize raw Application volume; duplicate apply rate ~0% (FR-22).
- **SM-C2:** Do not penalize long `Under Review` duration — hiring pace is employer-controlled.

## 8. Cross-Cutting Non-Functional Requirements

### Performance

- **NFR-PERF-1:** Job list p95 <500 ms (20 items, ≤10k Open Jobs).
- **NFR-PERF-2:** Job detail / Application list p95 <700 ms.
- **NFR-PERF-3:** 5 MB PDF upload completes <30 s on 5 Mbps.

### Security & Privacy

- **NFR-SEC-1:** HTTPS; secure session/token handling (OWASP ASVS L1).
- **NFR-SEC-2:** Rate-limit login and password-reset (~10/min per IP).
- **NFR-SEC-3:** Private Resume storage; authorized access only.
- **NFR-SEC-4:** No PII in public APIs or logs.

### Reliability

- **NFR-REL-1:** 99.5% monthly API availability (excl. planned maintenance).
- **NFR-REL-2:** Durable Application and Resume writes.

### Accessibility

- **NFR-A11Y-1:** WCAG 2.1 Level A on register, browse, apply, post job, status update.
- **NFR-A11Y-2:** Field-associated errors; keyboard-accessible primary actions.

### Platform

- **NFR-PLAT-1:** Latest two versions Chrome, Firefox, Safari, Edge.
- **NFR-PLAT-2:** Responsive 320px–1920px; desktop-first layout.

### Observability

- **NFR-OBS-1:** Structured logs for auth, apply, status changes (no Resume body in logs).
- **NFR-OBS-2:** Health check endpoint for probes.

## 9. Information Architecture

| Surface | Job Seeker | Employer | Public |
|---------|------------|----------|--------|
| Job browse / search | ✓ | ✓ (read-only) | ✓ |
| Register / Login | ✓ | ✓ | ✓ |
| Profile & Resume | ✓ | — | — |
| My Applications | ✓ | — | — |
| Company settings | — | ✓ | — |
| My Jobs / Post Job | — | ✓ | — |
| Applicants (per Job + company inbox) | — | ✓ | — |

## 10. Deferred to Architecture / Phase 2

| Topic | Notes |
|-------|--------|
| Data retention & GDPR export | Define retention for Rejected Applications and closed Jobs in architecture |
| Skill catalog seed list | Initial tech/business skill set in seed data or migration |
| Email verification | Phase 2; FR-32 documents MVP absence |

**Resolved:** English-only UI for MVP. Job descriptions: markdown, sanitized render.

## 11. Confirmed Decisions Index

| ID | Decision | Status |
|----|----------|--------|
| D-1 | Password policy ≥8 chars, letter + number | Confirmed |
| D-2 | Role immutable after registration | Confirmed |
| D-3 | One Company per Employer; created at registration | Confirmed |
| D-4 | Close Jobs with Applications; do not delete | Confirmed |
| D-5 | Public browse/search; login required to apply | Confirmed |
| D-6 | Apply gate: name + ≥1 ProfileSkill + Resume | Confirmed |
| D-7 | Resume PDF only, 5 MB max | Confirmed |
| D-8 | Predefined Skill catalog; select only in MVP | Confirmed |
| D-9 | Password reset in MVP | Confirmed |
| D-10 | Application snapshot at apply time | Confirmed |
| D-11 | No lockout beyond rate limits | Confirmed |
| D-12 | Company-wide applicant inbox with Job filter | Confirmed |
| D-13 | Job description markdown, sanitized | Confirmed |
| D-14 | Launch scale ≤10k Open Jobs for perf targets | Confirmed |
| D-15 | No email verification in MVP | Confirmed |
| D-16 | One Application per seeker per Job | Confirmed |
| D-17 | Seeker reg: email, password, name | Confirmed |
| D-18 | Employer reg: email, password, company name | Confirmed |
