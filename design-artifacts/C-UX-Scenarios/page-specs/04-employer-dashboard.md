# 04-employer-dashboard

**Previous Step:** ← [03-seeker-dashboard](03-seeker-dashboard.md)  
**Next Step:** → **Build** satellite pages (`/seeker/saved`, `/seeker/recommended`) or marketing polish

**Strategic reference:** [02-jobs-browse.md](02-jobs-browse.md) — emotional design system  
**Emotional direction:** hopeful · premium · energetic (flat surfaces)

---

# 04-employer-dashboard

## Page Metadata

| Property | Value |
|----------|-------|
| **Scenario** | Logged-in employer reviews hiring pipeline at a glance |
| **Page Number** | 04 |
| **Route** | `/employer` |
| **Platform** | Mobile web + Desktop |
| **Page Type** | Dashboard (authenticated) |
| **Visibility** | Employer role only (`AppShell` employer nav) |
| **Benchmark** | JobVision employer hub — stats + action clarity |
| **Emotional direction** | Hopeful live counts; energetic post-job CTA |

---

## Overview

**Page Purpose:** Summarize open jobs, applicant volume, and recent activity — with fast paths to post jobs and review applicants.

**User Situation:** Employer logs in after posting a job or checking responses. Wants "how many applicants?" and "what needs attention?"

**Success Criteria:**
- Flat header (no marketing gradient)
- Four stat cards with real counts
- Primary CTA is post new job (primary button, first position)
- Recent applicants scannable with status badges
- Empty state guides to post first job

**Entry Points:**
- Post-login redirect (employer)
- Nav "داشبورد"
- Employer registration completion

**Exit Points:**
- `/employer/jobs/new` — post job (primary)
- `/employer/jobs` — manage listings
- `/employer/applicants` — all applicants
- `/employer/jobs/{id}/applicants` — job-specific applicants (from recent row)

---

## Emotional Design (employer dashboard)

| Emotion | Expression on this page |
|---------|-------------------------|
| **Hopeful** | Live stat numbers (open jobs, new applicants) |
| **Premium** | `FlatPageHeader` + `StatCard` grid + card rows |
| **Energetic** | Primary "انتشار آگهی" CTA with arrow icon |

**Surface rule:** No `PageHero` gradient. Match seeker dashboard flat header pattern.

---

## Layout Structure

```
+--------------------------- AppShell (employer nav) ---------------------------+
|  Logo · داشبورد · آگهی‌ها · درخواست‌ها · شرکت · خروج                          |
+-------------------------------------------------------------------------------+
|  §1 FLAT PAGE HEADER                                                          |
|     badge · title · description                                               |
+-------------------------------------------------------------------------------+
|  §2 STATS GRID (4 cards)                                                      |
|     open · closed · total applicants · new applicants                           |
+-------------------------------------------------------------------------------+
|  §3 QUICK ACTIONS                                                             |
|     [post job primary] [manage jobs] [view applicants]                          |
+-------------------------------------------------------------------------------+
|  §4 RECENT APPLICANTS                                                         |
|     section title · view-all · card list or empty state                         |
+-------------------------------------------------------------------------------+
```

---

## Spacing

| Property | Class |
|----------|-------|
| Page gap | `gap-6` |
| Stats grid | `grid gap-4 sm:grid-cols-2 xl:grid-cols-4` |
| Action row | `flex flex-wrap gap-3` |
| Applicant rows | `flex flex-col gap-3` |

---

## Page Sections

### Section: Flat Header

**OBJECT ID:** `employer-dash-header`

| Property | Value |
|----------|-------|
| Component | `FlatPageHeader` |
| Keys | `employerDashboard.badge`, `.title`, `.description` |
| FA title | `خلاصه فعالیت` |
| FA description | `وضعیت آگهی‌ها و درخواست‌های دریافتی را در یک نگاه ببینید.` |
| Status | ✅ Shipped |

---

### Section: Stats Grid

**OBJECT ID:** `employer-dash-stats`

| Property | Value |
|----------|-------|
| Component | `StatCard` × 4 |
| Data | `useMeJobsQuery()` + `useMeApplicationsQuery()` |

| Card | Key | Computation |
|------|-----|-------------|
| Open jobs | `statOpenJobs` | `jobs.filter(status === 'open').length` |
| Closed jobs | `statClosedJobs` | `jobs.filter(status === 'closed').length` |
| Total applicants | `statTotalApplicants` | `applicants.length` |
| New applicants | `statNewApplicants` | `status === 'applied'` count |

| Visual | `text-2xl font-bold text-primary` for value; muted label below |
| Status | ✅ Shipped |

---

### Section: Quick Actions

**OBJECT ID:** `employer-dash-actions`

| Button | Variant | Href | Priority |
|--------|---------|------|----------|
| Post new job | `default` primary | `/employer/jobs/new` | **1 — primary** |
| Manage jobs | `outline` | `/employer/jobs` | 2 |
| View applicants | `secondary` | `/employer/applicants` | 3 |

| Property | Value |
|----------|-------|
| Icons | `ArrowLeft` on post CTA (RTL) |
| Status | ✅ Shipped |

---

### Section: Recent Applicants

**OBJECT ID:** `employer-dash-applicants`

| Property | Value |
|----------|-------|
| Data | `useMeApplicationsQuery()` — slice first 5 |
| Title | `employerDashboard.recentApplicantsTitle` |
| View all | When `applicants.length > 5` → `/employer/applicants` |
| Row | Link `surface-card` with hover shadow |
| Row content | Seeker name, job title, optional headline, status badge |
| Row href | `/employer/jobs/{jobId}/applicants` |
| Status | ✅ Shipped |

#### Empty State

**OBJECT ID:** `employer-dash-applicants-empty`

| Property | Value |
|----------|-------|
| Component | `EmptyState` |
| Icon | `Users` |
| CTA | `/employer/jobs/new` — `employerDashboard.postJobCta` |

---

## Page States

| State | UI |
|-------|-----|
| Loading | `surface-card` centered `employerDashboard.loading` |
| Error | `ErrorState` — retry refetches jobs + applicants |
| No jobs | Stats show 0; empty applicants likely |
| No applicants | Empty state with post-job CTA |
| Has applicants | Up to 5 recent cards |

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Mobile | Stats 1 column; actions wrap |
| `sm` | Stats 2 columns |
| `xl` | Stats 4 columns |
| Applicant rows | Column mobile; row `sm+` |

---

## Accessibility

- Stat values: visible text (not color-only)
- Applicant rows: link text includes seeker name + job title
- Status badges: text labels from `applicationStatus.*`

---

## Technical Notes

1. **Client page:** `"use client"` — dual React Query hooks.
2. **Applicant type:** `EmployerApplicationSummary` from validations.
3. **New applicant definition:** `status === 'applied'` (not yet reviewed).
4. **Persian digits:** `StatCard` uses `toLocaleString('fa-IR')`.

---

## Future Enhancements (v2)

| Item | Notes |
|------|-------|
| Highlight new applicants | Rose dot or "جدید" on rows where `status === 'applied'` |
| Company completeness | Card when company profile incomplete |
| Chart | Applications over time (needs analytics API) |

---

## Acceptance Criteria

- [x] `FlatPageHeader` — no `PageHero` gradient
- [x] Four stat cards with live API counts
- [x] Primary post-job CTA first in action row
- [x] Recent applicants list (max 5) with status badges
- [x] Empty state → `/employer/jobs/new`
- [x] Loading and error states
- [x] `npm run build` passes

---

## Checklist

- [x] Page purpose clear
- [x] Object IDs assigned
- [x] Components reference existing design system
- [x] States documented
- [x] Responsive documented
- [x] Emotional tokens aligned with 02-jobs-browse

---

**Previous Step:** ← [03-seeker-dashboard](03-seeker-dashboard.md)  
**Next Step:** → Satellite seeker pages spec or `bmad-quick-dev` for `/seeker/saved` + `/seeker/recommended` polish

---

_Created using Whiteport Design Studio (WDS) — Conceptual Specifications (SP)_
