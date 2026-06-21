---
name: JobPlatform
description: Two-sided job marketplace — seekers apply, employers post and triage. shadcn/ui on Next.js 15 + Tailwind 4; brand-layer deltas only.
status: final
sources:
  - docs/planning-artifacts/prds/prd-jobplatform-2026-05-30/prd.md
  - docs/planning-artifacts/architecture.md
updated: 2026-06-10
validation_fixes: 2026-06-10
colors:
  primary: '#2563EB'
  primary-foreground: '#FFFFFF'
  accent: '#0EA5E9'
  accent-foreground: '#FFFFFF'
  highlight: '#DBEAFE'
  surface-tint: '#F4F8FF'
  primary-dark: '#60A5FA'
  primary-foreground-dark: '#0B1220'
  accent-dark: '#38BDF8'
  accent-foreground-dark: '#082F49'
  highlight-dark: '#1E3A5F'
  surface-tint-dark: '#0F172A'
  success: '#059669'
  success-foreground: '#FFFFFF'
  success-dark: '#34D399'
  success-foreground-dark: '#022C22'
typography:
  display:
    fontFamily: 'Vazirmatn'
    fontSize: 30px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  display-sm:
    fontFamily: 'Vazirmatn'
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.3'
rounded:
  sm: 8px
  md: 10px
  lg: 14px
spacing:
  page-padding-x: 24px
  page-padding-y: 32px
  section-gap: 24px
components:
  button-primary:
    background: '{colors.primary}'
    foreground: '{colors.primary-foreground}'
    radius: '{rounded.md}'
    shadow: '0 8px 24px color-mix(in oklch, {colors.primary} 22%, transparent)'
  page-hero:
    background: 'linear-gradient(135deg, {colors.surface-tint}, #FFFFFF 55%, color-mix(in oklch, {colors.accent} 14%, #FFFFFF))'
    border: '1px solid color-mix(in oklch, {colors.primary} 12%, transparent)'
    radius: '{rounded.lg}'
  status-badge-applied:
    variant: secondary
    background: '{colors.highlight}'
    foreground: '{colors.primary}'
  status-badge-under-review:
    variant: default
    background: '{colors.accent}'
    foreground: '{colors.accent-foreground}'
  status-badge-accepted:
    background: '{colors.success}'
    foreground: '{colors.success-foreground}'
  status-badge-rejected:
    variant: destructive
  empty-state:
    icon: muted-foreground
    title: display-sm
    body: text-sm text-muted-foreground
  error-state:
    variant: destructive
    border: destructive/20
---

## Brand & Style

JobPlatform connects job seekers and employers in a straightforward marketplace. The visual posture is **polished, inviting, and confident** — blue-forward surfaces with soft depth, not playful clutter and not enterprise-cold. Seekers should feel energy when browsing; employers should feel control without dryness.

**UI system:** shadcn/ui on Next.js 15 + Tailwind CSS 4 + **Vazirmatn** (Persian, RTL default). Inherit shadcn primitives; this DESIGN.md defines brand tokens and **named compositions** only.

**Fancy, not graphical:** use color washes, subtle gradients, tinted borders, and soft shadows — **no** illustration assets, mascots, or heavy background art in MVP.

**Do not** customize shadcn primitives beyond theme tokens unless listed in Components below.

## Colors

- **Primary (`#2563EB` / dark `#60A5FA`)** — Primary buttons, active nav, links, focus rings, key headings.
- **Accent (`#0EA5E9` / dark `#38BDF8`)** — Secondary CTAs, highlights, gradient accents, **Under review** badge emphasis.
- **Highlight (`#DBEAFE` / dark `#1E3A5F`)** — Soft chips, Applied status badge wash, icon wells.
- **Surface tint (`#F4F8FF` / dark `#0F172A`)** — Page background wash; pairs with white cards for depth.
- **Success (`#059669` / dark `#34D399`)** — **Accepted** status badge.
- **Semantic (shadcn inherited)** — `destructive` for rejected/errors; `muted` for metadata.

### Surface & depth

| Token | Usage |
|-------|--------|
| `{colors.surface-tint}` | App background, hero gradient start |
| `{colors.highlight}` | Empty-state icon well, secondary badges |
| Card `border-primary/10` + `shadow-primary/5` | Elevated panels without heavy chrome |
| `{components.page-hero}` | Landing/auth hero bands — **subtle** gradient only |

### Contrast (WCAG 2.1 AA targets)

Verified design intent for MVP implementation — re-check if tokens change:

| Combination | Target | Notes |
|-------------|--------|-------|
| `{colors.primary}` on `#FFFFFF` | ≥ 4.5:1 | Primary buttons, nav active |
| `{colors.primary-foreground}` on `{colors.primary}` | ≥ 4.5:1 | Button label |
| `{colors.accent}` on `#FFFFFF` | ≥ 4.5:1 | Accent chips on white cards |
| `{colors.success}` on `#FFFFFF` | ≥ 4.5:1 | Accepted badge |
| Body `foreground` on `background` | ≥ 4.5:1 | Verify dark mode |
| `display-sm` job titles | ≥ 3:1 large text | Job cards, page headers |

**Gradients:** allowed only as **subtle** linear washes on `{components.page-hero}`, header bands, and card tops — max two hues (primary + accent), low saturation mix. No full-bleed photographic backgrounds.

## Typography

- **Body / UI:** Vazirmatn — 14px base, 16px on job description body (RTL default).
- **Display:** Vazirmatn bold/semibold per `{typography.display}` / `{typography.display-sm}`; primary headings may use `text-primary` or gradient text (primary → accent) on hero only.
- **Monospace:** Not MVP user-facing.

## Layout & Spacing

- **Max content width:** `max-w-6xl` browse/dashboards; `max-w-3xl` auth and job editor.
- **Page padding:** `{spacing.page-padding-x}` × `{spacing.page-padding-y}` on authenticated shells.
- **Section gap:** `{spacing.section-gap}` between major blocks.
- **Density:** Applicant rows min height 56px.

## Elevation & Depth

- **Cards:** `Card` with `shadow-md shadow-primary/5`, `border-primary/10` for job cards, profile blocks, EmptyState.
- **Buttons:** Primary buttons use soft primary-tinted shadow (`{components.button-primary.shadow}`).
- **Modals:** `Dialog` apply confirm, reject confirm, incomplete profile; `Sheet` mobile nav/filters only.
- **Sticky:** ApplyBar on `<md` — must not trap focus (see EXPERIENCE Interaction Primitives).

## Shapes

- Radius `{rounded.sm|md|lg}` — cards `lg`, inputs `md`, badges full.

## Components

### shadcn Primitives (use as-is)

| Primitive | JobPlatform usage |
|-----------|-------------------|
| `Button` | Primary/secondary/ghost/destructive/outline |
| `Input`, `Textarea` | Forms |
| `Label`, `Form` + RHF | All forms including AuthForm |
| `Card` | Job cards, profile, empty/error states |
| `Badge` | Skills, application status |
| `Table` | Applicant inbox (desktop) |
| `Select` | Employment type, filters; status with `aria-label` (see ApplicantRow) |
| `Dialog` / `Sheet` | Modals; mobile nav |
| `Toast` | Feedback |
| `Skeleton` | Loading |
| `Alert` | Closed job, apply gate, ErrorState variant |
| `Command`, `Popover`, `Checkbox` | SkillPicker |
| `Link` | Resume download, nav, card titles |

**Navigation note:** Employer uses **Applicants** nav → company inbox (`/employer/applicants`). Per-job list reached from **My Jobs** row action → `/employer/jobs/[id]/applicants`. No global Tabs switching between them in MVP.

### Brand Compositions

#### `AppShell`

- **Parts:** `SiteHeader` (logo, `MainNav`, `AuthMenu` | `UserDropdown`), `Main`, `SiteFooter` (public only).
- **Header:** subtle primary→surface gradient band; logo may use primary→accent gradient text; nav links use rounded hover wash (`{colors.highlight}`).

#### `AuthForm`

- **Layout:** Single `Card`, `max-w-md`, centered; top accent strip `border-t-4 border-primary`; `{spacing.page-padding-y}` vertical breathing room.
- **Fields:** `FormField` + `Label` + `Input` / `Textarea`; inline `FormMessage` for Zod/API errors (`text-destructive`, `text-sm`).
- **Submit:** Full-width `{components.button-primary}`; disabled + `Spinner` during submit.
- **Footer links:** `text-sm` muted links (register alternate role, forgot password) — warn when switching seeker/employer registration.

#### `JobCard`

- `Card` → linked title, company `muted`, location + employment type, up to 3 skill `Badge`s (+N).

#### `JobFiltersBar`

- Search + location `Input`, skill `Select`/`Command`, ghost Clear. Horizontal `≥lg`; `Sheet` on `<md`.

#### `JobDetailHeader` + `JobSkillsBadges`

- **Header:** `{typography.display-sm}` title; metadata line `text-muted-foreground`.
- **Skills:** horizontal `Badge` wrap under header.

#### `SkillPicker`

- `Popover` trigger (count label) → `Command` + `Checkbox` rows; selected chips below trigger.

#### `ResumeUploadZone`

- Dashed `Card`, PDF 5 MB copy, Choose file `Button`; states: idle, uploading, success, error.

#### `ApplicationStatusBadge`

| Status | Token / variant |
|--------|-----------------|
| applied | `{components.status-badge-applied}` |
| under_review | `{components.status-badge-under-review}` |
| accepted | `{components.status-badge-accepted}` |
| rejected | `{components.status-badge-rejected}` |

Always include visible text label inside badge (e.g. "Under review").

#### `ApplicantRow`

- **Desktop:** `Table` row — seeker name, headline, skills truncated, `ApplicationStatusBadge`, date, actions.
- **Actions:** `Button` ghost **View resume** (see EXPERIENCE — link semantics); `Select` for status with `aria-label="Application status for {seeker name}"`.
- **Mobile:** `Card` stack, same fields.

#### `ApplicationListRow` (seeker)

- Desktop row: job title (link), company, date, `ApplicationStatusBadge`. Distinct name from `ApplicantRow` (employer view).

#### `ApplyBar`

- Sticky bottom `<md`; uses `{colors.primary}` button when active.

#### `ProfileCompletenessChecklist`

- `Alert` + checklist lines with links to profile sections.

#### `EmptyState`

- **Parts:** centered in content area — optional `lucide` icon inside circular `{colors.highlight}` well with `text-primary`, `{typography.display-sm}` title, body `text-sm text-muted-foreground`, single primary CTA.
- **Container:** soft gradient `from-card to-secondary/40`, `border-primary/15`, `py-12` minimum; no illustration assets MVP.

#### `ErrorState`

- **Parts:** dedicated `Card` with `AlertCircle` icon, title, body, optional outline retry — destructive tint without harsh flat red blocks.
- **Use:** Full-page fetch failure (jobs list); inline block on form when non-field API error.

#### `Pagination`

- Prev/Next `Button` outline + page indicator `text-sm muted`; 20 per page.

## Do's and Don'ts

**Do:** Form errors under fields; skeletons on lists; confirm Reject; named resume links; contrast-check theme overrides.

**Don't:** Color-only status; hover-only mobile actions; employer nav on seeker sessions; unlabeled status `Select`.
