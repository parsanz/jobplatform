# 03-seeker-dashboard

**Previous Step:** ← [02-jobs-browse](02-jobs-browse.md)  
**Next Step:** → [04-employer-dashboard](04-employer-dashboard.md)

**Strategic reference:** [02-jobs-browse.md](02-jobs-browse.md) — emotional design system  
**Emotional direction:** hopeful · premium · energetic (flat surfaces)

---

# 03-seeker-dashboard

## Page Metadata

| Property | Value |
|----------|-------|
| **Scenario** | Logged-in job seeker checks profile readiness and application status |
| **Page Number** | 03 |
| **Route** | `/seeker` |
| **Platform** | Mobile web + Desktop |
| **Page Type** | Dashboard (authenticated) |
| **Visibility** | Job seeker role only (`AppShell` seeker nav) |
| **Benchmark** | JobVision seeker hub — clarity, progress, next action |
| **Emotional direction** | Hopeful progress ring; energetic green browse CTA |

---

## Overview

**Page Purpose:** Give seekers a home base — profile completeness, quick paths to browse/saved/recommended, and recent application status.

**User Situation:** Returns after login, apply flow, or nav click. Wants to know "am I ready?" and "what's happening with my applications?"

**Success Criteria:**
- Flat header (no marketing gradient)
- Profile completeness visible above fold on desktop
- Primary action is browse jobs (green CTA)
- Recent applications scannable with status badges
- Empty state guides to `/jobs` without dead ends

**Entry Points:**
- Post-login redirect (seeker)
- Nav "داشبورد"
- Apply success toast → manual nav

**Exit Points:**
- `/jobs` — browse (primary)
- `/seeker/profile` — complete profile
- `/seeker/applications` — all applications
- `/seeker/saved` — saved jobs
- `/seeker/recommended` — skill-matched jobs
- `/seeker/applications/{id}` — application detail

---

## Emotional Design (seeker dashboard)

| Emotion | Expression on this page |
|---------|-------------------------|
| **Hopeful** | Completeness % ring; "آماده برای ارسال" when 100% |
| **Premium** | `FlatPageHeader` + `surface-card` rows; restrained shadows |
| **Energetic** | Green browse CTA first in action row |

**Surface rule:** No `PageHero` gradient. Use `FlatPageHeader` (`bg-muted/40 rounded-xl`).

---

## Layout Structure

```
+--------------------------- AppShell (seeker nav) ---------------------------+
|  Logo · داشبورد · فرصت‌ها · درخواست‌ها · پروفایل · خروج                    |
+-----------------------------------------------------------------------------+
|  §1 FLAT PAGE HEADER                                                        |
|     badge · title · description                                             |
+-----------------------------------------------------------------------------+
|  §2 PROFILE COMPLETENESS CARD                                               |
|     ring % · checklist · profile CTA                                        |
+-----------------------------------------------------------------------------+
|  §3 QUICK ACTIONS (button row)                                              |
|     [browse green] [applications] [saved] [recommended]                     |
+-----------------------------------------------------------------------------+
|  §4 RECENT APPLICATIONS                                                     |
|     section title · view-all link · card list or empty state                |
+-----------------------------------------------------------------------------+
```

---

## Spacing

| Property | Class |
|----------|-------|
| Page gap | `gap-6` |
| Action row | `flex flex-wrap gap-3` |
| Recent list | `flex flex-col gap-3` |
| Card padding | `p-5` (application rows), `p-6` (completeness) |

---

## Page Sections

### Section: Flat Header

**OBJECT ID:** `seeker-dash-header`

| Property | Value |
|----------|-------|
| Component | `FlatPageHeader` |
| Keys | `seekerDashboard.badge`, `.title`, `.description` |
| FA title | `خوش آمدید` |
| FA description | `وضعیت پروفایل و درخواست‌های اخیر خود را یک‌جا ببینید.` |
| Status | ✅ Shipped |

---

### Section: Profile Completeness

**OBJECT ID:** `seeker-dash-profile`

| Property | Value |
|----------|-------|
| Component | `ProfileCompletenessCard` |
| Data | `useMeProfileQuery()` |
| Ring | Conic gradient `--primary` / `--highlight`; center shows `٪` in FA digits |
| Complete copy | `seekerDashboard.profileComplete` |
| Incomplete copy | `seekerDashboard.profileIncomplete` + `ProfileCompletenessChecklist` |
| CTA | `seekerDashboard.profileCta` → `/seeker/profile` |
| Status | ✅ Shipped |

**Completeness rules** (from `lib/applications/helpers`):
- Full name required
- ≥1 skill
- Resume PDF uploaded

---

### Section: Quick Actions

**OBJECT ID:** `seeker-dash-actions`

| Button | Variant | Href | Priority |
|--------|---------|------|----------|
| Browse jobs | `bg-success` green | `/jobs` | **1 — primary** |
| All applications | `outline` | `/seeker/applications` | 2 |
| Saved jobs | `outline` | `/seeker/saved` | 3 |
| Recommended | `secondary` | `/seeker/recommended` | 4 |

| Property | Value |
|----------|-------|
| Icons | `ArrowLeft` on browse CTA (RTL) |
| Status | ✅ Shipped |

---

### Section: Recent Applications

**OBJECT ID:** `seeker-dash-recent`

| Property | Value |
|----------|-------|
| Data | `useMeApplicationsQuery()` — slice first 5 |
| Title | `seekerDashboard.recentApplicationsTitle` |
| View all | Shown when `applications.length > 5` → `/seeker/applications` |
| Row component | Link `surface-card` with hover shadow |
| Row content | Job title, company name, `ApplicationStatusBadge`, chevron |
| Row href | `/seeker/applications/{id}` |
| Status | ✅ Shipped |

#### Empty State

**OBJECT ID:** `seeker-dash-recent-empty`

| Property | Value |
|----------|-------|
| Component | `EmptyState` |
| Icon | `Briefcase` |
| CTA | `/jobs` — `seekerDashboard.browseCta` |

---

## Page States

| State | UI |
|-------|-----|
| Loading | `surface-card` centered `seekerDashboard.loading` |
| Error | `ErrorState` — retry refetches profile + applications |
| Profile incomplete | Ring &lt; 100%, checklist visible |
| Profile complete | Ring 100%, positive copy |
| No applications | Empty state with browse CTA |
| Has applications | Up to 5 recent cards |

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Mobile | Stacked sections; action buttons wrap |
| `md+` | Completeness card: ring left, content right (`md:flex-row`) |
| Application rows | Column on mobile; row on `sm+` |

---

## Accessibility

- Completeness ring: `role="img"` + `aria-label` from `completenessLabel(percent)`
- Application rows: semantic links with visible title
- Button row: keyboard tab order left-to-right (RTL visual)

---

## Technical Notes

1. **Client page:** `"use client"` — React Query hooks.
2. **Auth:** Route should be behind seeker guard (AppShell / layout).
3. **No fake stats:** Application count from real API only.
4. **Persian digits:** `toLocaleString('fa-IR')` on percent and counts.

---

## Future Enhancements (v2)

| Item | Notes |
|------|-------|
| Welcome name | `خوش آمدید، {full_name}` when profile loaded |
| Recommended teaser | 2–3 cards below actions from `/seeker/recommended` API |
| Application timeline | Relative dates on recent rows |

---

## Acceptance Criteria

- [x] `FlatPageHeader` — no `PageHero` gradient
- [x] Profile completeness card with ring and checklist
- [x] Green browse CTA first in action row
- [x] Recent applications list (max 5) with status badges
- [x] Empty state → `/jobs`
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

**Previous Step:** ← [02-jobs-browse](02-jobs-browse.md)  
**Next Step:** → [04-employer-dashboard](04-employer-dashboard.md)

---

_Created using Whiteport Design Studio (WDS) — Conceptual Specifications (SP)_
