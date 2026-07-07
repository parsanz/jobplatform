# 01-landing-home

**Previous Step:** ← [Landing strategic spec](../landing-search-first-spec.md)  
**Next Step:** → [02-jobs-browse](02-jobs-browse.md)

**Wireframe reference:** [landing-search-first-ux-wireframes.md](../../landing-search-first-ux-wireframes.md)  
**Interactive canvas:** `jobino-landing-search-first-ux`

---

# 01-landing-home

## Page Metadata

| Property | Value |
|----------|-------|
| **Scenario** | Anonymous job seeker discovers Jobino and searches for work |
| **Page Number** | 01 |
| **Route** | `/` |
| **Platform** | Mobile web + Desktop (responsive) |
| **Page Type** | Full Page |
| **Viewport** | Mobile-first, desktop enhanced |
| **Interaction** | Touch-first; keyboard submit on search |
| **Visibility** | Public (unauthenticated primary; AppShell shows role nav when logged in) |
| **Benchmark** | JobVision.ir — hopeful · premium · energetic |
| **Emotional direction** | Search-first hero (confirmed by parsa) |

---

## Overview

**Page Purpose:** Convert first-time visitors into active job seekers by proving opportunity exists at scale and letting them search immediately — without registration friction.

**User Situation:** User lands from search, referral, or direct URL. They want to know "are there jobs for me?" and "can I find them now?"

**Success Criteria:**
- Search bar visible without scroll on desktop (1280×800)
- Submit navigates to `/jobs` with filters applied
- User feels hopeful (scale), premium (spacing/trust), energetic (clear CTA)
- Featured jobs reinforce "real opportunities" below the fold

**Entry Points:**
- Direct `/`
- Logo click from other pages
- Marketing links (future)

**Exit Points:**
- `/jobs?q=…&location=…&skill_id=…` — search submit (primary)
- `/jobs` — featured "view all", empty CTA
- `/jobs/{id}` — featured job card click (v2 → `?job=`)
- `/register/employer` — employer link / band
- `/how-it-works` — how-it-works link
- `/faq` — FAQ teaser

---

## Reference Materials

**Strategic Foundation:**
- [landing-search-first-spec.md](../../landing-search-first-spec.md)
- [landing-search-first-ux-wireframes.md](../../landing-search-first-ux-wireframes.md)
- Epic 1 retro — emotional design discovery

**Related Pages:**
- `/jobs` — browse (split-pane workbench)
- `/register/employer` — employer onboarding
- `/faq` — full FAQ

**Existing Components (reuse):**
- `AppShell` — `frontend/src/components/layout/app-shell.tsx`
- `JobFiltersBar` — `variant="hero"` — `frontend/src/components/jobs/job-filters-bar.tsx`
- `FeaturedJobsTeaser` — `frontend/src/components/marketing/featured-jobs-teaser.tsx`
- `HowItWorksSteps` — `frontend/src/components/marketing/how-it-works-steps.tsx`
- `JobCard` — `frontend/src/components/jobs/job-card.tsx`
- `SiteFooter` — `frontend/src/components/layout/site-footer.tsx`

**New Components (implement):**
- `LandingSearchHero` — scale headline + search navigate
- `EmployerCtaBand` — full-width employer CTA
- `FaqTeaser` — dark accordion teaser (3 items)

---

## Layout Structure

RTL full-page scroll. AppShell wraps all content. Main column `flex flex-col gap-10 pb-4` (match current `page.tsx` rhythm).

```
+--------------------------- AppShell header (existing) ---------------------------+
|  Logo · nav · auth                                                              |
+--------------------------------------------------------------------------------+
|  §1 LANDING SEARCH HERO (full width, neutral bg)                                |
|     scale headline · question · search form · employer text link                  |
+--------------------------------------------------------------------------------+
|  §2 FEATURED JOBS (max content width, 3-col grid desktop)                       |
+--------------------------------------------------------------------------------+
|  §3 EMPLOYER CTA BAND (full bleed primary)                                      |
+--------------------------------------------------------------------------------+
|  §4 HOW IT WORKS (compact, 3 steps)                                             |
+--------------------------------------------------------------------------------+
|  §5 FAQ TEASER (full bleed dark)                                                |
+--------------------------------------------------------------------------------+
|  SiteFooter (existing, tagline copy update)                                     |
+--------------------------------------------------------------------------------+
```

**Removed from current landing:** `StatsStrip`, `AudienceCards`, legacy `LandingHero` (triple CTA).

---

## Spacing

**Scale:** Tailwind 4 spacing (project default)

| Property | Token / class |
|----------|---------------|
| Page main gap (sections) | `gap-10` |
| Hero vertical padding | `py-12 md:py-16` |
| Hero inner max width | `max-w-5xl mx-auto` |
| Hero content stack gap | `space-y-6` |
| Featured section internal | `space-y-6` |
| Employer band padding | `px-6 py-10 md:px-10` |
| FAQ teaser padding | `px-6 py-12 md:px-10` |
| Footer | unchanged |

---

## Typography

| Element | Semantic | Size class | Weight | Color |
|---------|----------|------------|--------|-------|
| Scale headline | `p` (display) | `text-3xl md:text-4xl` | bold | numbers: `text-primary`, text: `foreground` |
| Search question | `h2` | `text-xl md:text-2xl` | semibold | `foreground` |
| Section titles | `h2` | `text-xl md:text-2xl` | bold | `text-primary` |
| Section subtitles | `p` | `text-sm` | normal | `text-muted-foreground` |
| Employer link row | `p` | `text-sm` | normal / link medium | muted + `text-primary` link |
| FAQ questions | `h3` | `text-sm` | medium | white on dark |

**Font:** Vazirmatn (existing via `globals.css`).

---

## Page Sections

### Section: AppShell Header

**OBJECT ID:** `landing-header`

| Property | Value |
|----------|-------|
| Purpose | Global navigation; unchanged for this spec |
| Component | `AppShell` |
| Behavior | Guest vs seeker vs employer nav per existing auth store |

_No changes required for landing redesign._

---

### Section: Search Hero

**OBJECT ID:** `landing-search-hero`

| Property | Value |
|----------|-------|
| Purpose | Establish hope (scale) + immediate action (search) |
| Component | **New** `LandingSearchHero` |
| Background | `bg-muted/40` or custom `landing-hero-neutral` — flat `#f5f7fa` feel; **no** heavy `page-hero` gradient |
| Padding | `py-12 md:py-16 px-6 md:px-10` |
| Element gap | `space-y-6` |
| Max width | `max-w-5xl mx-auto` |
| Decoration | Optional dot pattern, `aria-hidden`, `opacity-[0.04]` |

#### Hero Backdrop

**OBJECT ID:** `landing-hero-backdrop`

| Property | Value |
|----------|-------|
| Component | `div` decorative |
| Behavior | Non-interactive; CSS radial dots or subtle pattern |
| A11y | `aria-hidden="true"` |

#### Scale Headline

**OBJECT ID:** `landing-hero-scale`

| Property | Value |
|----------|-------|
| Component | `p` with dynamic spans |
| Translation Key | `landing.scaleJobs` / `landing.scaleCities` / `landing.scaleFallback` |
| FA (dynamic) | `{count} آگهی استخدام در {cities} شهر` |
| FA (fallback) | `هزاران فرصت شغلی در سراسر ایران` |
| Data | `useJobsList({ page: 1, page_size: 1 })` → `data.count`; cities static `۳۶۰+` until API |
| Formatting | `count.toLocaleString('fa-IR')` |
| Style | Numbers wrapped in `span.text-primary.font-bold` |
| States | Loading: skeleton line `h-10 w-64 mx-auto`; Error: show fallback copy (no error UI in hero) |

#### Search Question

**OBJECT ID:** `landing-hero-question`

| Property | Value |
|----------|-------|
| Component | `h2` |
| Translation Key | `landing.searchQuestion` |
| FA | `دنبال چه شغلی می‌گردید؟` |
| Style | `text-center text-xl md:text-2xl font-semibold` |

#### ↕ `landing-v-space-md` — between scale and question

#### Search Form Container

**OBJECT ID:** `landing-hero-search-form`

| Property | Value |
|----------|-------|
| Component | `JobFiltersBar` `variant="hero"` **or** dedicated `LandingSearchForm` |
| Wrapper | `rounded-xl border bg-card shadow-md p-4 sm:p-5` |
| Role | `search` |
| `aria-label` | `landing.searchQuestion` |
| Layout desktop | `lg:grid-cols-[1.4fr_1fr_1fr_auto]` (existing hero variant) |
| Layout mobile | Single column stack; submit full width below fields |

##### Field: Job query

**OBJECT ID:** `landing-search-q`

| Property | Value |
|----------|-------|
| Component | `Input` + `Search` icon |
| Translation Key | `jobs.searchLabel` / `jobs.searchPlaceholder` |
| FA label | `جستجو` |
| FA placeholder | `عنوان یا شرح شغل` _(update to `عنوان شغل یا شرکت` — new key `landing.searchJobPlaceholder`)_ |
| Maps to URL | `q` |

##### Field: Location

**OBJECT ID:** `landing-search-location`

| Property | Value |
|----------|-------|
| Component | `Input` |
| Translation Key | `jobs.locationLabel` / `jobs.locationPlaceholder` |
| FA | `شهر` / `مثلاً تهران` |
| Maps to URL | `location` |

##### Field: Skill

**OBJECT ID:** `landing-search-skill`

| Property | Value |
|----------|-------|
| Component | `select` via RHF `Controller` |
| Translation Key | `jobs.skillLabel` / `jobs.skillAll` |
| FA | `مهارت` / `همه مهارت‌ها` |
| Data | `useSkillsList({ page_size: 100 })` |
| Maps to URL | `skill_id` |
| Note | JobVision uses "گروه شغلی"; Jobino uses skill catalog — label stays `مهارت` unless product changes |

##### Submit Button

**OBJECT ID:** `landing-search-submit`

| Property | Value |
|----------|-------|
| Component | `Button` `type="submit"` `size="lg"` `className="h-11"` |
| Translation Key | `jobs.searchInJobs` |
| FA | `جستجو در مشاغل` |
| Behavior | On valid submit → `router.push(buildJobsUrl(values))` |
| Loading | `disabled` + spinner while navigating |
| Keyboard | Enter in any field submits form |

**URL builder:**

```ts
function buildJobsUrl(values: JobFilterFormValues): string {
  const params = new URLSearchParams()
  const q = values.q.trim()
  const location = values.location.trim()
  if (q) params.set("q", q)
  if (location) params.set("location", location)
  if (values.skill_id) params.set("skill_id", values.skill_id)
  const query = params.toString()
  return query ? `/jobs?${query}` : "/jobs"
}
```

#### ↕ `landing-v-space-sm` — between form and employer link

#### Employer Text Link

**OBJECT ID:** `landing-hero-employer-link`

| Property | Value |
|----------|-------|
| Component | `p` + `Link` |
| Translation Key | `landing.employerPrompt` / `landing.employerLink` |
| FA | `کارفرما هستید؟` + `آگهی خود را ثبت کنید` |
| Href | `/register/employer` |
| Style | `text-center text-sm text-muted-foreground`; link `font-medium text-primary hover:text-accent` |

#### Hero Motion

**OBJECT ID:** `landing-hero-motion`

| Property | Value |
|----------|-------|
| On mount | Stagger `animate-in fade-in slide-in-from-bottom-4` on scale → question → form |
| Duration | 300ms, 100ms stagger |
| Reduced motion | Respect `prefers-reduced-motion: reduce` — no animation |

---

### Section: Featured Jobs

**OBJECT ID:** `landing-featured-jobs`

| Property | Value |
|----------|-------|
| Purpose | Social proof — real openings below hero |
| Component | `FeaturedJobsTeaser` (modify copy + optional card variant) |
| Data | `useJobsList({ page: 1, page_size: 6 })` |
| Grid | `sm:grid-cols-2 xl:grid-cols-3 gap-4` |

#### Section Header

**OBJECT ID:** `landing-featured-header`

| Property | Value |
|----------|-------|
| Translation Key | `landing.featuredTitle` / `landing.featuredSubtitle` |
| FA title | `تازه‌ترین آگهی‌های شغلی برای شما` |
| FA subtitle | `نمونه‌ای از آگهی‌های باز — برای جستجوی کامل از فیلترها استفاده کنید.` |
| Trailing CTA | `landing.featuredCta` → `/jobs` |

#### Job Card (v2 — shipped)

**OBJECT ID:** `landing-featured-card`

| Property | Value |
|----------|-------|
| Component | `FeaturedJobCard` |
| Behavior | Body link → `/jobs?job={id}`; heart saves; green apply stops propagation |
| Features | Heart save, فوری badge (≤24h), company initials, green `ارسال رزومه` |

#### Featured States

| State | UI |
|-------|-----|
| Loading | 3× `JobCardSkeleton` |
| Error | `ErrorState` with retry |
| Empty | `EmptyState` → CTA `/jobs` |

---

### Section: Employer CTA Band

**OBJECT ID:** `landing-employer-band`

| Property | Value |
|----------|-------|
| Purpose | Energetic secondary audience path without competing with search |
| Component | **New** `EmployerCtaBand` |
| Background | `bg-primary` or `bg-gradient-to-l from-primary to-accent` |
| Text color | `text-primary-foreground` |
| Layout | `flex flex-col sm:flex-row items-center justify-between gap-6` |
| Full bleed | `-mx-6 sm:-mx-10 px-6 sm:px-10` or section outside padded container |

#### Band Title

**OBJECT ID:** `landing-employer-band-title`

| Translation Key | `landing.employerBandTitle` |
| FA | `کارفرما هستید؟` |

#### Band Description

**OBJECT ID:** `landing-employer-band-desc`

| Translation Key | `landing.employerBandDescription` |
| FA | `آگهی استخدام خود را ثبت کنید و متقاضیان را در یک پنل مدیریت کنید.` |

#### Band CTA

**OBJECT ID:** `landing-employer-band-cta`

| Component | `Button` `variant="secondary"` or white outline |
| Translation Key | `landing.employerBandCta` |
| FA | `ثبت آگهی` |
| Href | `/register/employer` |

#### Band Illustration (optional v1.1)

**OBJECT ID:** `landing-employer-band-illustration`

| Property | Value |
|----------|-------|
| Component | Lucide `FileText` or `Briefcase` in circle |
| Size | `size-14` |
| Hidden | `hidden sm:flex` on mobile |

---

### Section: How It Works

**OBJECT ID:** `landing-how-it-works`

| Property | Value |
|----------|-------|
| Purpose | Premium guidance for unconvinced users |
| Component | `HowItWorksSteps` |
| Props | `showFullGuideLink`, `fa.landing.steps` |
| Change | `className` add compact — reduce vertical padding if needed |
| Link | `/how-it-works` |

_No copy changes required._

---

### Section: FAQ Teaser

**OBJECT ID:** `landing-faq-teaser`

| Property | Value |
|----------|-------|
| Purpose | Premium trust anchor (JobVision dark FAQ pattern) |
| Component | **New** `FaqTeaser` |
| Background | `bg-slate-900 text-white` |
| Padding | `py-12 px-6 md:px-10` |
| Full bleed | Match employer band |

#### FAQ Header

**OBJECT ID:** `landing-faq-header`

| Translation Key | `footer.faqTitle` / `footer.viewAllFaq` |
| FA | `سوالات متداول` / `مشاهده همه سوالات` |
| Link href | `/faq` |

#### FAQ Items (3)

**OBJECT ID:** `landing-faq-item-{n}`

| Property | Value |
|----------|-------|
| Source | `fa.footer.faqItems[0..2]` |
| Component | Accordion row (shadcn `Accordion` or simplified expand) |
| Row style | `bg-slate-800/50 border border-slate-700 rounded-lg` |
| Number badge | Circle `bg-primary text-white text-xs` with ۱، ۲، ۳ |
| Default | First item expanded optional; others collapsed |
| Interaction | Click toggles answer; chevron rotates |

---

### Section: Site Footer

**OBJECT ID:** `landing-footer`

| Property | Value |
|----------|-------|
| Component | `SiteFooter` |
| Change | Replace visible `fa.footer.tagline` |

#### Footer Tagline

**OBJECT ID:** `landing-footer-tagline`

| Translation Key | `footer.brandTagline` _(new)_ |
| FA | `جابینو — دستیار شغلی شما` |
| Remove | `نسخه اولیه جابینو` from user-visible UI |

---

## Page States

| State | When | Appearance | Actions |
|-------|------|------------|---------|
| Default | API healthy | Full page per sections | Search, browse featured, employer CTA |
| Hero loading | Jobs count fetching | Scale skeleton; form still usable | Submit works without count |
| Hero count fallback | API error or count=0 | Fallback scale copy | Search still primary |
| Featured loading | Jobs list fetching | Skeleton grid | — |
| Featured empty | No jobs in DB | `EmptyState` hopeful copy | CTA → `/jobs` |
| Featured error | API failure | `ErrorState` | Retry |
| Authenticated seeker | Logged in | AppShell shows seeker nav; landing content same | Dashboard link in header |
| Authenticated employer | Logged in | AppShell shows employer nav | Post job in header |

---

## Responsive Behavior

| Breakpoint | Hero search | Featured grid | Employer band |
|------------|-------------|---------------|---------------|
| `<640px` | Stacked fields, full-width submit | 1 column | Stacked text + button |
| `640–1023px` | Stacked or 2-col partial | 2 columns | Row layout |
| `≥1024px` | 4-col inline form | 3 columns | Row with illustration |

**Above-fold test:** At 1280×800, scale + question + full search bar visible without scroll.

---

## SEO & Meta

| Property | Value |
|----------|-------|
| `title` | `جابینو — استخدام و کاریابی آنلاین` _(update root layout metadata)_ |
| `description` | `جستجو و مرور آگهی‌های شغلی، ثبت‌نام کارجو و انتشار آگهی برای کارفرمایان.` |
| `lang` | `fa` |
| `dir` | `rtl` |

---

## Accessibility

- Search form: `role="search"`, labelled by visible `h2`
- All inputs have `<Label htmlFor>` (existing in `JobFiltersBar`)
- Focus order: q → location → skill → submit → employer link
- Color contrast: primary on white ≥ 4.5:1; white on primary band ≥ 4.5:1
- FAQ accordion: `aria-expanded`, keyboard Enter/Space
- Motion: honor `prefers-reduced-motion`

---

## Technical Notes

1. **Server vs client:** `LandingSearchHero` must be `"use client"` (router, jobs count hook). `page.tsx` can remain server component wrapping client sections.
2. **Reuse `JobFiltersBar`:** Add optional prop `mode="navigate"` with `onSearch={(values) => router.push(...)}` instead of `onChange` filter state — avoids duplicating RHF+Zod.
3. **Do not** fake live activity ticker without backend.
4. **Persian digits:** Use `toLocaleString('fa-IR')` for counts.
5. **Build order:** (1) `LandingSearchHero` + `page.tsx` reorder, (2) `EmployerCtaBand`, (3) `FaqTeaser`, (4) footer tagline, (5) i18n keys.

---

## i18n Keys to Add (`fa.ts` → `landing`)

| Key | FA value |
|-----|----------|
| `searchQuestion` | دنبال چه شغلی می‌گردید؟ |
| `scaleJobs` | (function) `(count) => \`${count} آگهی استخدام\`` |
| `scaleCities` | (function) `(cities) => \`در ${cities} شهر\`` |
| `scaleFallback` | هزاران فرصت شغلی در سراسر ایران |
| `employerPrompt` | کارفرما هستید؟ |
| `employerLink` | آگهی خود را ثبت کنید |
| `searchJobPlaceholder` | عنوان شغل یا شرکت |
| `employerBandTitle` | کارفرما هستید؟ |
| `employerBandDescription` | آگهی استخدام خود را ثبت کنید و متقاضیان را در یک پنل مدیریت کنید. |
| `employerBandCta` | ثبت آگهی |
| `featuredTitle` | تازه‌ترین آگهی‌های شغلی برای شما _(update existing)_ |

**Footer:** `footer.brandTagline` = `جابینو — دستیار شغلی شما`

---

## Open Questions

| # | Question | Context | Status |
|---|----------|---------|--------|
| 1 | Featured cards v1 (link-only) or v2 (heart + green apply)? | v2 more JobVision; v1 faster | 🟢 Resolved: **v2** shipped (`FeaturedJobCard`) |
| 2 | Cities count: static `۳۶۰+` or omit until API? | JobVision shows 360; we may not have city aggregation | 🟢 Resolved: static `۳۶۰+` for v1 |
| 3 | Skill label vs JobVision "گروه شغلی"? | Taxonomy difference | 🟢 Resolved: keep `مهارت` (skill catalog) |
| 4 | Hero background: neutral only on landing or global body bg change? | Blue wash on all pages | 🔴 Open — recommend neutral hero only, keep global bg for v1 |
| 5 | FAQ teaser: accordion expand or static Q+A? | JobVision uses accordion | 🟢 Resolved: accordion, max 3 items |

---

## Acceptance Criteria (Definition of Done)

- [ ] Hero shows scale headline + search question + 3-field search + submit
- [ ] Submit navigates to `/jobs` with correct query params
- [ ] Desktop 1280×800: hero fully visible without scroll
- [ ] Mobile: stacked search, full-width submit
- [ ] `StatsStrip`, `AudienceCards`, legacy triple-CTA hero removed from `/`
- [ ] Employer band links to `/register/employer`
- [ ] FAQ teaser shows 3 items + link to `/faq`
- [ ] Footer does not show "نسخه اولیه جابینو"
- [ ] `npm run build` passes
- [ ] Reduced motion respected

---

## Checklist

- [x] Page purpose clear
- [x] All Object IDs assigned
- [x] Components reference existing design system
- [x] Translations complete (FA)
- [x] States documented
- [x] Responsive documented
- [x] API data sources documented

---

**Previous Step:** ← [landing-search-first-spec.md](../../landing-search-first-spec.md)  
**Next Step:** → [02-jobs-browse](02-jobs-browse.md) for browse workbench polish

---

_Created using Whiteport Design Studio (WDS) — Conceptual Specifications (SP)_
