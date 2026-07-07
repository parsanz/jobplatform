# 02-jobs-browse

**Previous Step:** ← [01-landing-home](01-landing-home.md)  
**Next Step:** → [03-seeker-dashboard](03-seeker-dashboard.md)

**Strategic reference:** [landing-search-first-spec.md](../../landing-search-first-spec.md)  
**Emotional direction:** hopeful · premium · energetic (JobVision benchmark)

---

# 02-jobs-browse

## Page Metadata

| Property | Value |
|----------|-------|
| **Scenario** | Job seeker searches, filters, and evaluates openings in a workbench |
| **Page Number** | 02 |
| **Route** | `/jobs` (+ `?q&location&skill_id&company_id&job&sort&page`) |
| **Platform** | Mobile web + Desktop (responsive split-pane) |
| **Page Type** | Full Page — workbench |
| **Viewport** | Mobile list → detail drill-down; desktop split-pane |
| **Interaction** | Filter, sort, select job, apply, save |
| **Visibility** | Public (guest browse; seeker apply/save when logged in) |
| **Benchmark** | JobVision.ir browse — flat surfaces, energetic apply CTAs |
| **Emotional direction** | Landing = hope machine; **browse = focused workbench** |

---

## Overview

**Page Purpose:** Let users find and evaluate jobs efficiently — filters at top, scannable list, rich detail panel, one-click apply.

**User Situation:** Arrives from landing search (`/jobs?q=…`), nav link, saved/recommended pages, or direct URL. Wants to compare options without page reloads.

**Success Criteria:**
- Filters from landing carry through and are visible in hero bar
- Desktop: list + detail visible simultaneously (≥1024px)
- Mobile: list → detail with back affordance
- Apply CTA is green and prominent in detail panel
- Flat neutral surfaces — no heavy gradient hero on browse
- User feels **energetic** (fast scan, clear CTAs) and **premium** (spacing, typography)

**Entry Points:**
- Landing search submit → `/jobs?q&location&skill_id`
- Nav "فرصت‌های شغلی"
- Featured card / `FeaturedJobCard` → `/jobs?job={id}`
- `/jobs/{id}` redirect → `/jobs?job={id}`

**Exit Points:**
- Apply flow → login (guest) or confirm dialog (seeker)
- Company profile → `/companies/{id}` (from detail tab)
- Register seeker → `/register/seeker`
- Seeker dashboard → `/seeker` (when logged in)

---

## Emotional Design System (browse + dashboards)

Shared tokens from landing retro — applied consistently to `/jobs`, `/seeker`, `/employer`:

| Emotion | Visual expression | Browse | Dashboards |
|---------|-------------------|--------|------------|
| **Hopeful** | Real counts, fresh badges, opportunity language | Results count header; "جدید" / "فوری" badges | Stat cards with live numbers |
| **Premium** | Generous whitespace, flat cards, restrained shadows | `bg-card` panels, `border-border`, no `page-hero` gradient | Replace `PageHero` gradient with **flat header band** |
| **Energetic** | Green apply, primary accents, clear hierarchy | Green `ApplyBar`; selected list row accent | Primary CTAs first in action row |

**Surface rule:** Browse and dashboards use **flat** `bg-background` / `bg-card` — reserve `page-hero` gradient only for marketing pages (`/`, `/how-it-works`, `/faq`).

**Color roles:**

| Role | Token | Usage |
|------|-------|-------|
| Brand | `--primary` | Titles, selected row, filter focus |
| Go / Apply | `--success` | Apply buttons (detail + featured cards) |
| Urgent | `rose-500` / `rose-600` | فوری badge (≤24h published) |
| New | `--success` tint | جدید badge (≤3 days) |
| Neutral workbench | `--background`, `--card` | Split-pane shell |

---

## Layout Structure

RTL. AppShell wraps content. Page header is **flat** (not `page-hero`).

```
+--------------------------- AppShell header ---------------------------+
|  Logo · nav · auth                                                   |
+----------------------------------------------------------------------+
|  §1 PAGE HEADER (flat)                                               |
|     badge · title · subtitle                                         |
+----------------------------------------------------------------------+
|  §2 FILTER BAR (hero variant, filter mode)                           |
|     q · location · skill · submit · clear                            |
+----------------------------------------------------------------------+
|  §3 SPLIT WORKBENCH (lg+)                                            |
|  ┌─────────────────────┬──────────────────────────────────────────┐  |
|  │ §3a JOB LIST        │ §3b JOB DETAIL PANEL                     │  |
|  │ results + sort      │ tabs · description · ApplyBar (green)    │  |
|  │ scrollable rows     │ SaveJobButton                            │  |
|  │ pagination          │                                          │  |
|  └─────────────────────┴──────────────────────────────────────────┘  |
+----------------------------------------------------------------------+
```

**Mobile:** §3a full width; §3b replaces list when `job` selected (back button).

---

## Spacing

| Property | Token / class |
|----------|---------------|
| Page main gap | `gap-4` |
| Page header | `space-y-1` (compact flat header) |
| Filter bar wrapper | `gap-4` below header |
| Workbench shell | `rounded-xl border shadow-sm`, `min-h-[640px]` desktop |
| List row padding | `px-4 py-4` |
| Detail panel padding | `p-5` header, `p-6` body |
| Dashboard page gap | `gap-6` |

---

## Typography

| Element | Size | Weight | Color |
|---------|------|--------|-------|
| Page badge | `text-sm` | medium | `text-primary` |
| Page title | `text-2xl sm:text-3xl` | bold | `text-primary` |
| Page subtitle | `text-sm` | normal | `muted-foreground` |
| Results count | `text-sm` | medium | `foreground` |
| List job title | `text-sm` | semibold | `primary` |
| Detail job title | `text-xl md:text-2xl` | bold | `primary` |
| Meta / dates | `text-xs`–`text-sm` | normal | `muted-foreground` |

---

## Page Sections

### Section: Flat Page Header

**OBJECT ID:** `browse-page-header`

| Property | Value |
|----------|-------|
| Purpose | Orient user without marketing gradient |
| Component | Inline `header` in `jobs/page.tsx` |
| Change from current | Keep flat header; **do not** wrap in `PageHero` |
| Translation Keys | `jobs.badge`, `jobs.title`, `jobs.subtitle` |

---

### Section: Filter Bar

**OBJECT ID:** `browse-filters-bar`

| Property | Value |
|----------|-------|
| Component | `JobFiltersBar` `mode="filter"` `variant="hero"` |
| Behavior | `onChange` → update URL query params |
| Maps | `q`, `location`, `skill_id` |
| Clear | Resets filters, keeps `sort` optional |
| Landing handoff | Pre-fill from URL when arriving from `/` search |

_No field label changes. Placeholder alignment with landing: consider `landing.searchJobPlaceholder` for `q` on browse v2._

---

### Section: Split Workbench Shell

**OBJECT ID:** `browse-workbench`

| Property | Value |
|----------|-------|
| Component | `JobsSplitBrowse` |
| Desktop layout | `lg:flex-row` — list `max-w-md`, detail `flex-[1.35]` |
| Mobile | List hidden when detail open; `JobDetailPanel` shows back |
| Background | `bg-background` shell, `bg-card` panels |
| Border | `border-border`, `shadow-sm` |

#### Results Header

**OBJECT ID:** `browse-results-header`

| Property | Value |
|----------|-------|
| Left | `jobs.resultsCount(count)` |
| Right | Sort `<select>`: relevant · newest · oldest |
| Style | `border-b px-4 py-3` |

#### Job List Row

**OBJECT ID:** `browse-list-item`

| Property | Value |
|----------|-------|
| Component | `JobListItem` |
| Selected state | `border-e-4 border-e-primary bg-highlight/40` |
| Avatar | Company initials square (reuse `getCompanyInitials`) |
| Badges | Green "جدید" when `isRecentlyPublished` |
| **v2 enhancement** | Optional heart save icon on row hover (Phase 2) |
| **v2 enhancement** | Pink "فوری" when `isUrgentPublished` (parity with featured cards) |

#### Pagination

**OBJECT ID:** `browse-pagination`

| Component | `Pagination` in list footer |
| Page size | 20 |

---

### Section: Job Detail Panel

**OBJECT ID:** `browse-detail-panel`

| Property | Value |
|----------|-------|
| Component | `JobDetailPanel` |
| Empty state | Building icon + `jobs.selectJobHint` |
| Tabs | About job · About company |
| Actions | `SaveJobButton` (bookmark) in header |
| Apply | `ApplyBar` — **green** primary CTA at bottom |

#### Apply Bar (emotional anchor)

**OBJECT ID:** `browse-apply-bar`

| Property | Value |
|----------|-------|
| Guest | Link to login with `next=/jobs?job={id}` |
| Seeker | Green button `ارسال درخواست` |
| Profile incomplete | Checklist dialog |
| Already applied | Status badge, muted copy |
| Style | `bg-success text-success-foreground` for primary action |
| Position | Sticky bottom on mobile; static card on desktop |

---

## Page States

| State | When | UI |
|-------|------|-----|
| Loading | Fetching list | Skeleton split layout |
| Empty filters | No results | `EmptyState` |
| Error | API fail | `ErrorState` + retry |
| No job selected (desktop) | `job` param missing | Auto-select first result |
| Mobile detail | `job` set + small screen | Hide list, show back |
| Closed job | `status === closed` | Alert banner, disable apply |

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| `<1024px` | Single column; detail overlays list |
| `≥1024px` | Split-pane; both panes visible |
| Filters | Hero bar stacks on mobile; 4-col on `lg` |

---

## Related: Dashboard Emotional Polish

Dashboards share the flat-surface rule. Implement after browse workbench refresh.

### 03-seeker-dashboard (summary — full spec pending)

**Route:** `/seeker`

| Current | Target |
|---------|--------|
| `PageHero` gradient | **Flat header band** — `bg-muted/40 py-8 rounded-xl` |
| Button row | Primary "مرور فرصت‌ها" first (green-outline or primary) |
| Recent applications | Keep `surface-card` rows; add subtle `hover:shadow` |
| Profile completeness | Keep card; align badge colors with success/primary |

**OBJECT IDs:** `seeker-dash-header`, `seeker-dash-actions`, `seeker-dash-recent`

### 04-employer-dashboard (summary — full spec pending)

**Route:** `/employer`

| Current | Target |
|---------|--------|
| `PageHero` gradient | Flat header band (match seeker) |
| Stat grid | Keep `StatCard`; ensure numbers use `text-primary` bold |
| Primary CTA | "انتشار آگهی" — primary button, first position |
| Recent applicants | Card list with status badges |

**OBJECT IDs:** `employer-dash-header`, `employer-dash-stats`, `employer-dash-applicants`

---

## Featured Card Parity (landing → browse)

`FeaturedJobCard` (landing §2) establishes browse card language:

| Element | Landing featured | Browse list (target) |
|---------|------------------|----------------------|
| Heart save | ✓ top-start | Phase 2 list row |
| فوری badge | ✓ ≤24h | Phase 2 list row |
| Company avatar | ✓ initials | ✓ already in `JobListItem` |
| Green apply | ✓ `ارسال رزومه` | Detail panel `ApplyBar` |
| Card link | `/jobs?job={id}` | Same |

---

## i18n Keys

| Key | FA | Notes |
|-----|-----|-------|
| `jobs.urgentBadge` | فوری | ≤24h published |
| `jobs.quickApply` | ارسال رزومه | Featured card CTA |
| `jobs.newBadge` | جدید | ≤3 days (existing) |
| `apply.submit` | ارسال درخواست | Detail panel (existing) |

---

## Technical Notes

1. **URL as state:** All filters + selected job in query string — preserve on refresh.
2. **Auto-select:** Desktop auto-selects first job when none specified.
3. **Sort:** Client-side on current page results (`sortJobs`).
4. **Reuse:** `build-browse-url.ts` for landing → browse navigation.
5. **Do not** add fake "X people viewing" without backend.
6. **Build order:** (1) Flat browse header confirm, (2) list badge parity, (3) ApplyBar green polish, (4) dashboard flat headers, (5) list heart save.

---

## Acceptance Criteria

- [x] `/jobs` uses flat header (no `PageHero` gradient)
- [x] Landing search params pre-fill filter bar
- [x] Split-pane works at ≥1024px; mobile back navigation works
- [x] Apply CTA uses success/green styling in detail panel
- [x] Selected list row has primary end-border accent
- [x] Featured cards on landing use v2 (`FeaturedJobCard`)
- [x] `npm run build` passes
- [x] Dashboard flat headers (seeker + employer) — Phase 2

---

## Open Questions

| # | Question | Status |
|---|----------|--------|
| 1 | Heart save on browse list rows? | 🟢 Shipped — heart on row, visible on hover (desktop) |
| 2 | Replace `PageHero` on dashboards in same PR as browse? | 🟢 Done — `FlatPageHeader` on seeker + employer |
| 3 | Company logo images when API adds `logo_url`? | 🔴 Blocked on API |

---

## Checklist

- [x] Page purpose clear
- [x] Object IDs assigned
- [x] Emotional tokens documented
- [x] Landing handoff documented
- [x] Dashboard polish scoped
- [x] States and responsive documented
- [x] Featured card parity documented

---

**Previous Step:** ← [01-landing-home](01-landing-home.md)  
**Next Step:** → [03-seeker-dashboard](03-seeker-dashboard.md) · [04-employer-dashboard](04-employer-dashboard.md)

---

_Created using Whiteport Design Studio (WDS) — Conceptual Specifications (SP)_
