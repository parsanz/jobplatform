---
title: Search-first landing redesign
type: feature
created: 2026-06-10
status: done
baseline_commit: 7725f18472bc87619c2ace984509e26b3c0bb71e
context:
  - design-artifacts/C-UX-Scenarios/page-specs/01-landing-home.md
  - design-artifacts/landing-search-first-spec.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The landing page (`/`) uses marketing CTAs instead of search, so it lacks the hopeful, premium, energetic feel benchmarked from JobVision and fails to convert visitors into immediate job discovery.

**Approach:** Replace the hero with a search-first experience (scale headline + 3-field search → `/jobs` with query params), reorder landing sections, add employer CTA band and dark FAQ teaser, and fix footer tagline. Featured job cards stay v1 (link-only).

## Boundaries & Constraints

**Always:** RTL Persian via `fa.ts`; reuse `JobFiltersBar` hero layout and RHF+Zod; search navigates to `/jobs?q&location&skill_id`; no fake live activity ticker; respect `prefers-reduced-motion`.

**Ask First:** Featured card v2 (heart + green apply); global body background change beyond hero neutral zone.

**Never:** Backend API changes; split-pane browse changes; remove `LandingHero` file if unused (may delete or leave); fake job counts when API returns 0 (use fallback copy).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Search submit | q, location, skill filled | Navigate to `/jobs?q=…&location=…&skill_id=…` | N/A |
| Search empty | All fields blank | Navigate to `/jobs` | N/A |
| Scale count loading | API pending | Skeleton or omit numbers briefly | N/A |
| Scale count error | API fails | Show `landing.scaleFallback` copy | No error banner in hero |
| Scale count zero | count=0 | Fallback copy, not "0 آگهی" | N/A |
| Featured empty | No jobs | Existing `EmptyState` → `/jobs` | N/A |

</frozen-after-approval>

## Code Map

- `frontend/src/app/page.tsx` -- landing section order; remove StatsStrip, AudienceCards, LandingHero
- `frontend/src/components/marketing/landing-search-hero.tsx` -- **new** search-first hero client component
- `frontend/src/components/jobs/job-filters-bar.tsx` -- add `onNavigate` mode for landing (submit → router.push, no onChange)
- `frontend/src/components/marketing/employer-cta-band.tsx` -- **new** primary full-bleed employer band
- `frontend/src/components/marketing/faq-teaser.tsx` -- **new** dark FAQ section (reuse accordion pattern)
- `frontend/src/components/marketing/faq-accordion.tsx` -- extend with `variant="dark"` optional or duplicate minimal dark styles in teaser
- `frontend/src/components/marketing/featured-jobs-teaser.tsx` -- update title copy keys only
- `frontend/src/components/layout/site-footer.tsx` -- replace MVP tagline with brand tagline
- `frontend/src/lib/i18n/fa.ts` -- new `landing.*` keys + `footer.brandTagline`
- `frontend/src/lib/jobs/build-browse-url.ts` -- **new** shared URL builder (optional, or inline in hero)

## Tasks & Acceptance

**Execution:**
- [x] `frontend/src/lib/i18n/fa.ts` -- add landing search copy, employer band, brand tagline; update featuredTitle -- spec copy
- [x] `frontend/src/components/jobs/job-filters-bar.tsx` -- support `mode="navigate"` + `onNavigate(values)` for hero variant -- landing search without browse state
- [x] `frontend/src/components/marketing/landing-search-hero.tsx` -- scale headline from `useJobsList`, question, hero search, employer link, neutral bg -- primary UX change
- [x] `frontend/src/components/marketing/employer-cta-band.tsx` -- primary band → `/register/employer` -- secondary audience path
- [x] `frontend/src/components/marketing/faq-teaser.tsx` -- dark section, 3 FAQ items, link to `/faq` -- premium anchor
- [x] `frontend/src/app/page.tsx` -- wire new sections; order: hero → featured → employer → how-it-works → faq -- page composition
- [x] `frontend/src/components/layout/site-footer.tsx` -- use `footer.brandTagline`; hide `نسخه اولیه` -- premium footer

**Acceptance Criteria:**
- Given desktop 1280×800, when visiting `/`, then scale headline + search bar are visible without scrolling
- Given filled search fields, when submitting hero search, then browser navigates to `/jobs` with matching query params
- Given mobile viewport, when viewing hero, then fields stack and submit button is full width
- Given landing page, when scrolling, then StatsStrip and AudienceCards are not rendered
- Given footer, when viewing copyright row, then "نسخه اولیه جابینو" is not shown

## Spec Change Log

## Design Notes

Hero uses flat neutral background (`bg-muted/40`), not `page-hero` gradient. `JobFiltersBar` hero variant already has 4-column grid — wire navigate on submit:

```ts
router.push(buildJobsUrl(values)) // q, location, skill_id only
```

FaqTeaser can wrap `FaqAccordion` with dark wrapper classes or add `variant` prop for slate-900 bg + numbered badges per WDS spec.

## Verification

**Commands:**
- `cd frontend && npm run build` -- expected: compiles without errors

**Manual checks:**
- Submit search on `/` lands on `/jobs` with filters applied
- Employer band and FAQ teaser render; footer shows new tagline

## Suggested Review Order

**Search-first hero**

- Entry point: landing page composition and section order
  [`page.tsx:12`](../../frontend/src/app/page.tsx#L12)

- Scale headline, API count fallback, and navigate-on-submit wiring
  [`landing-search-hero.tsx:14`](../../frontend/src/components/marketing/landing-search-hero.tsx#L14)

- Shared URL builder for hero → browse handoff
  [`build-browse-url.ts:3`](../../frontend/src/lib/jobs/build-browse-url.ts#L3)

**Filter bar dual mode**

- Navigate mode for landing vs filter mode for browse
  [`job-filters-bar.tsx:38`](../../frontend/src/components/jobs/job-filters-bar.tsx#L38)

**Trust & secondary paths**

- Employer full-bleed CTA band
  [`employer-cta-band.tsx:7`](../../frontend/src/components/marketing/employer-cta-band.tsx#L7)

- Dark FAQ teaser with numbered accordion variant
  [`faq-teaser.tsx:10`](../../frontend/src/components/marketing/faq-teaser.tsx#L10)

- Premium footer tagline replacement
  [`site-footer.tsx:109`](../../frontend/src/components/layout/site-footer.tsx#L109)

**Copy**

- New Persian landing strings and featured title
  [`fa.ts:49`](../../frontend/src/lib/i18n/fa.ts#L49)

