# Landing — Search-First Hero (JobVision Benchmark)

**Project:** Jobino (جابینو)  
**Author:** Freya (WDS Designer)  
**Date:** 2026-06-10  
**Decision:** Search-first hero (confirmed by parsa)  
**Benchmark:** [jobvision.ir](https://jobvision.ir/) — hopeful + premium + energetic  
**Status:** Ready for implementation

---

## Strategic intent

**WHY search-first:** Job seekers arrive with intent. Hope comes from *scale + immediate action*, not marketing copy. JobVision leads with numbers, then asks "what job?" with a search bar — energy before explanation.

**Jobino twist:** Keep split-pane browse on `/jobs` for power users; landing is the *hope machine*, browse is the *workbench*.

---

## Page structure (top → bottom)

| # | Section | Purpose | JobVision ref |
|---|---------|---------|---------------|
| 1 | **Search hero** | Scale + search + primary action | Screenshot 1 hero |
| 2 | **Featured jobs grid** | Trust + opportunity (3 cols) | Screenshot 1 cards |
| 3 | **Employer CTA band** | Energetic secondary audience | Screenshot 2 blue band |
| 4 | **How it works** (compact) | Premium guidance, 3 steps | Existing component, tighter |
| 5 | **Why Jobino** (optional v2) | Emotional justification | Screenshot 2 "چرا جاب‌ویژن" |
| 6 | **Dark FAQ teaser** | Premium anchor | Screenshot 3 FAQ |
| 7 | **Footer** | Trust, links | Remove MVP tagline |

**Remove or demote on landing:**
- `StatsStrip` abstract labels ("رایگان", "سریع") → merge into hero scale line
- `AudienceCards` → merge into employer band + footer paths
- Three equal hero CTAs (browse / seeker / employer) → search submit is primary

---

## Section 1 — Search hero (spec)

### Layout (RTL)

```
┌─────────────────────────────────────────────────────────────┐
│  [subtle map/texture bg — optional, aria-hidden]            │
│                                                             │
│     {scaleHeadline}          ← large, numbers in primary    │
│     دنبال چه شغلی می‌گردید؟   ← h2, human question          │
│                                                             │
│  ┌──────────┬──────────┬──────────┬────────────┐           │
│  │ عنوان/   │  شهر     │  مهارت   │  جستجو     │  ← hero   │
│  │ شرکت     │          │  (select)│  [primary] │    variant │
│  └──────────┴──────────┴──────────┴────────────┘           │
│                                                             │
│  کارفرما هستید؟ · ثبت آگهی    ← text link, not button row │
└─────────────────────────────────────────────────────────────┘
```

### Content (`fa.ts` keys to add/change)

| Key | Suggested copy | Notes |
|-----|----------------|-------|
| `landing.scaleHeadline` | `{count} آگهی استخدام در {cities} شهر` | Numbers in `<span class="text-primary font-bold">` |
| `landing.searchQuestion` | `دنبال چه شغلی می‌گردید؟` | JobVision parallel |
| `landing.employerPrompt` | `کارفرما هستید؟` | |
| `landing.employerLink` | `آگهی خود را ثبت کنید` | Links to `/register/employer` |

**Scale data (v1):**
- `count`: from `useJobsList({ page_size: 1 })` → `data.count` when API available
- `cities`: static "۳۶۰+" or derive unique locations later (Phase 2)
- Fallback when API empty: `هزاران آگهی` / `سراسر ایران` (honest, not fake precision)

### Search behavior

On submit → navigate to `/jobs` with query string:

```
/jobs?q={q}&location={location}&skill_id={skill_id}
```

**Implementation note:** `JobFiltersBar` already has `variant="hero"` and form fields `q`, `location`, `skill_id`. Landing hero should be a **client wrapper** that on submit calls `router.push(buildJobsUrl(values))` instead of inline filter state.

### Visual tokens

| Element | Spec |
|---------|------|
| Hero background | `bg-muted/30` or `#f5f5f5` feel — neutral, not heavy blue tint |
| Hero container | Full-width section, `max-w-5xl` centered content |
| Search bar | White `bg-card`, `border-border`, `shadow-md`, `rounded-xl` |
| Search button | `Button` primary, `size="lg"`, `h-11`, label `جستجو در مشاغل` |
| Optional texture | CSS dots or faint Iran silhouette, `opacity-5`, `pointer-events-none` |

### Motion (energetic, restrained)

- Hero content: `animate-in fade-in slide-in-from-bottom-4` stagger 100ms (tw-animate already imported)
- No carousel on v1

### Accessibility

- Search form: `role="search"`, `aria-label` from `fa.landing.searchQuestion`
- Scale headline: don't rely on color alone for numbers

---

## Section 2 — Featured jobs (existing, enhance)

**Component:** `FeaturedJobsTeaser` — keep 3-column grid.

**Enhancements (JobVision card richness — phased):**

| v1 (with landing) | v2 (browse parity) |
|-------------------|------------------|
| Section title: `تازه‌ترین آگهی‌های شغلی برای شما` | Add tab sparkle on active filter |
| Keep `JobCard` | Company logo on card |
| | Green apply shortcut on card |
| | Pink urgency badge |

---

## Section 3 — Employer CTA band

**New component:** `EmployerCtaBand`

- Full-width `bg-primary` or gradient `from-primary to-accent`
- White text: `کارفرما هستید؟` + button `آگهی خود را ثبت کنید` → `/register/employer`
- Optional illustration slot (Phase 6 assets)

---

## Section 6 — Dark FAQ teaser

**New component:** `FaqTeaser` or reuse `faq-accordion` with `variant="dark"`

- Background: `bg-slate-900` / `text-white`
- Show 3 questions from `fa.footer.faqItems`
- Link: `مشاهده همه سوالات` → `/faq`

---

## Footer fix (premium)

- Remove `fa.footer.tagline` = `نسخه اولیه جابینو` from visible UI
- Replace with brand line e.g. `جابینو — دستیار شغلی شما`

---

## Files to touch (implementation checklist)

| File | Action |
|------|--------|
| `components/marketing/landing-hero.tsx` | Replace with search-first hero |
| `components/marketing/landing-search-hero.tsx` | **New** — scale + `JobFiltersBar` hero navigate |
| `components/marketing/employer-cta-band.tsx` | **New** |
| `components/marketing/faq-teaser.tsx` | **New** (optional v1) |
| `app/page.tsx` | Reorder sections per structure above |
| `lib/i18n/fa.ts` | New landing copy keys |
| `components/jobs/job-filters-bar.tsx` | Add `onSubmitNavigate?: (values) => void` OR separate `LandingSearchForm` |

---

## Out of scope (v1)

- Live activity ticker ("یک رزومه ارسال شد") — needs backend/events
- JobVision Pro dark carousel
- Salary on cards — needs API field
- Fake company logos — use real data when available

---

## Success criteria

1. Landing above-the-fold is **search bar**, not three register buttons
2. Submitting search lands on `/jobs` with filters applied
3. Scale headline visible without scrolling on desktop
4. Featured jobs visible within one scroll
5. No "نسخه اولیه" visible in footer
6. Emotional target: user feels *opportunity is real and one search away*

---

## Handoff

**Next:** `bmad-wds-design-delivery` or `bmad-quick-dev` — implement `LandingSearchHero` first, then section reorder.
