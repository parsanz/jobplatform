"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Banknote,
  Bell,
  BellRing,
  BookOpen,
  Bus,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Factory,
  Flag,
  Gift,
  Globe,
  KeyRound,
  Link2,
  Map,
  MapPin,
  MoreHorizontal,
  Pencil,
  Share,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Users,
  Utensils,
} from "lucide-react"
import { DropdownMenu } from "radix-ui"

import { Expand } from "@/components/ios/form"
import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import {
  ASKED_QUESTION,
  BENEFITS,
  COMPANY,
  COMPANY_JOBS,
  HIRING_STEPS,
  INTERVIEW_STATS,
  LOCATIONS,
  PAST_JOBS,
  PAST_JOBS_COUNT,
  RATING_CATEGORIES,
  REVIEWS,
  SALARIES,
  SALARY_REPORTS,
  SALARY_SCALE_MAX,
  SIMILAR_COMPANIES,
} from "./company-data"
import { FollowSheet, ReportSheet, ShareSheet, copyCompanyLink } from "./company-sheets"
import { useCompanyPreviewStore } from "./company-store"
import {
  Card,
  CompanyMark,
  Dot,
  JobList,
  PendingReviewCard,
  ReviewCard,
  SectionHeader,
  Stars,
  faRating,
  salaryText,
} from "./company-ui"

export const COMPANY_BASE = "/preview/company"

type TabKey = "overview" | "jobs" | "reviews" | "interview"
const TABS: { value: TabKey; label: string }[] = [
  { value: "overview", label: "مرور کلی" },
  { value: "jobs", label: "فرصت‌ها" },
  { value: "reviews", label: "نظرات" },
  { value: "interview", label: "مصاحبه" },
]
const SECTION_ID: Record<TabKey, string> = {
  overview: "company-about",
  jobs: "company-jobs",
  reviews: "company-reviews",
  interview: "company-interview",
}

export function useBack() {
  const router = useRouter()
  return () => {
    if (window.history.length > 1) router.back()
    else router.push("/")
  }
}

/* ---------------------------------------------------------------- More menu */

function MoreMenu({ onReport, trigger }: { onReport: () => void; trigger: React.ReactNode }) {
  const hidden = useCompanyPreviewStore((state) => state.hiddenJobs)
  const setHidden = useCompanyPreviewStore((state) => state.setHiddenJobs)
  const itemClass =
    "flex h-12 cursor-pointer items-center justify-between gap-6 rounded-[14px] px-3.5 text-[15px] font-normal text-label outline-none data-[highlighted]:bg-black/[0.05] [&_svg]:size-[18px] [&_svg]:text-label-secondary"
  return (
    <DropdownMenu.Root dir="rtl">
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          className="z-50 min-w-[250px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-[22px] bg-white/90 p-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14)] backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
          sideOffset={8}
        >
          <DropdownMenu.Item className={itemClass} onSelect={copyCompanyLink}>
            کپی لینک صفحه
            <Link2 aria-hidden="true" strokeWidth={1.9} />
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={itemClass}
            onSelect={() => document.getElementById("company-locations")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            نمایش محل‌ها روی نقشه
            <Map aria-hidden="true" strokeWidth={1.9} />
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={itemClass}
            onSelect={() => {
              setHidden(!hidden)
              showToast(hidden ? "آگهی‌هاش دوباره نشونت داده می‌شه" : "آگهی‌های این شرکت دیگه توی جستجوت نمیاد", "default", {
                action: { label: "واگرد", onClick: () => setHidden(hidden) },
              })
            }}
          >
            {hidden ? "آگهی‌هاش رو دوباره نشونم بده" : "آگهی‌هاش رو نشونم نده"}
            <EyeOff aria-hidden="true" strokeWidth={1.9} />
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="mx-1.5 my-1 h-1.5 rounded-full bg-black/[0.04]" />
          <DropdownMenu.Item className={cn(itemClass, "text-ios-red [&_svg]:text-ios-red")} onSelect={onReport}>
            گزارش مشکل
            <Flag aria-hidden="true" strokeWidth={1.9} />
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/* --------------------------------------------------------------------- Hero */

function Identity() {
  return (
    <div className="flex items-center gap-3.5">
      <CompanyMark name={COMPANY.name} radius={21} size={76} tone="white" />
      <div className="min-w-0">
        <h1 className="flex items-center gap-1.5 text-[22px] leading-8 font-semibold tracking-[-0.01em] text-label">
          {COMPANY.name}
          {COMPANY.verified ? (
            <img alt="تأییدشده" className="size-[18px]" height={18} src="/figma/home/verified.svg" width={18} />
          ) : null}
        </h1>
        <p className="text-[13px] leading-[21px] font-normal text-label-secondary">{COMPANY.tagline}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-normal text-label-tertiary">
          {COMPANY.industry}
          <Dot />
          {COMPANY.city}
        </p>
      </div>
    </div>
  )
}

function StatStrip({ onReviews, onJobs, jobCount }: { onReviews: () => void; onJobs: () => void; jobCount: number }) {
  const stats = [
    {
      caption: `${faDigits(COMPANY.reviewCount)} نظر`,
      value: `★ ${faRating(COMPANY.rating)}`,
      label: "امتیاز",
      onClick: onReviews,
    },
    { caption: "فعال", value: faDigits(jobCount), label: "آگهی", onClick: onJobs },
    { caption: "پاسخ به رزومه", value: `${faDigits(COMPANY.responseRate)}٪`, label: "پاسخ‌گویی" },
    { caption: "نفر", value: COMPANY.sizeShort, label: "اندازه" },
  ]
  return (
    <div className="flex items-stretch rounded-[18px] border border-white/90 bg-white/70 px-1 py-3 backdrop-blur-md">
      {stats.map((stat, index) => {
        const content = (
          <>
            <span className="text-[10px] leading-4 font-normal text-label-quaternary">{stat.caption}</span>
            <span className="text-[17px] leading-6 font-semibold text-label">{stat.value}</span>
            <span className="text-[10px] leading-4 font-normal text-label-tertiary">{stat.label}</span>
          </>
        )
        return (
          <div className="flex flex-1 items-center" key={stat.label}>
            {index > 0 ? <span aria-hidden="true" className="h-[30px] w-px bg-[rgb(60_60_67/0.12)]" /> : null}
            {stat.onClick ? (
              <button
                className="ios-press flex flex-1 flex-col items-center gap-0.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                onClick={stat.onClick}
                type="button"
              >
                {content}
              </button>
            ) : (
              <div className="flex flex-1 flex-col items-center gap-0.5">{content}</div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function FollowButton({ onOpen, size = "md" }: { onOpen: () => void; size?: "md" | "xs" }) {
  const following = useCompanyPreviewStore((state) => state.following)
  if (size === "xs") {
    return (
      <IosButton
        className="gap-1 px-3 font-medium [&_svg]:size-3.5"
        onClick={onOpen}
        size="xs"
        variant={following ? "gray" : "primary"}
      >
        {following ? <Check aria-hidden="true" strokeWidth={2.6} /> : <Bell aria-hidden="true" strokeWidth={2.2} />}
        {following ? "دنبال می‌کنی" : "دنبال کردن"}
      </IosButton>
    )
  }
  return (
    <IosButton className="flex-1 text-[15px]" onClick={onOpen} variant={following ? "gray" : "primary"}>
      {following ? <Check aria-hidden="true" strokeWidth={2.6} /> : <Bell aria-hidden="true" strokeWidth={2.2} />}
      {following ? "دنبال می‌کنی" : "دنبال کردن"}
    </IosButton>
  )
}

/* ----------------------------------------------------------------- Sections */

const FACT_ICONS = [Factory, Users, CalendarDays, KeyRound, MapPin, Globe]

function AboutSection() {
  const [expanded, setExpanded] = useState(false)
  const facts = [
    { label: "صنعت", value: COMPANY.industry },
    { label: "اندازه", value: COMPANY.size },
    { label: "سال تأسیس", value: COMPANY.founded },
    { label: "مالکیت", value: COMPANY.ownership },
    { label: "دفتر مرکزی", value: COMPANY.headquarters },
    { label: "وب‌سایت", value: COMPANY.website, href: `https://${COMPANY.website}` },
  ]
  return (
    <section aria-label="درباره‌ی شرکت" className="flex scroll-mt-[136px] flex-col gap-3 lg:scroll-mt-[150px]" id="company-about">
      <SectionHeader title={`درباره‌ی ${COMPANY.name}`} />
      <Card className="p-4">
        <p className="text-[14px] leading-[25px] font-normal text-label-secondary">{COMPANY.about}</p>
        <Expand open={expanded}>
          <p className="pt-2 text-[14px] leading-[25px] font-normal text-label-secondary">{COMPANY.aboutMore}</p>
        </Expand>
        <button
          aria-expanded={expanded}
          className="ios-press mt-1.5 inline-flex h-8 items-center gap-1 text-[13px] font-medium text-ios-blue outline-none hover:opacity-70"
          onClick={() => setExpanded((value) => !value)}
          type="button"
        >
          {expanded ? "بستن" : "بیشتر بخوان"}
          <ChevronDown
            aria-hidden="true"
            className={cn("size-4 transition-transform duration-300 ease-ios", expanded && "rotate-180")}
            strokeWidth={2.2}
          />
        </button>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-separator pt-4">
          {facts.map((fact, index) => {
            const Icon = FACT_ICONS[index]
            return (
              <div className="flex min-w-0 items-center gap-2.5" key={fact.label}>
                <span className="inline-flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-grouped text-label-secondary">
                  <Icon aria-hidden="true" className="size-[17px]" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-normal text-label-quaternary">{fact.label}</p>
                  {fact.href ? (
                    <a
                      className="block truncate font-sans text-[14px] font-medium text-ios-blue hover:underline"
                      dir="ltr"
                      href={fact.href}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {fact.value}
                    </a>
                  ) : (
                    <p className="truncate text-[14px] font-medium text-label">{fact.value}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </section>
  )
}

type JobFilter = "all" | "tehran" | "karaj" | "fresh"

function JobsSection({ noJobs }: { noJobs: boolean }) {
  const hidden = useCompanyPreviewStore((state) => state.hiddenJobs)
  const setHidden = useCompanyPreviewStore((state) => state.setHiddenJobs)
  const [filter, setFilter] = useState<JobFilter>("all")
  const [pastOpen, setPastOpen] = useState(false)

  const filters: { value: JobFilter; label: string; count: number }[] = [
    { value: "all", label: "همه", count: COMPANY_JOBS.length },
    { value: "tehran", label: "تهران", count: COMPANY_JOBS.filter((job) => job.city === "تهران").length },
    { value: "karaj", label: "کرج", count: COMPANY_JOBS.filter((job) => job.city === "کرج").length },
    { value: "fresh", label: "بدون سابقه", count: COMPANY_JOBS.filter((job) => job.noExperience).length },
  ]
  const visible = COMPANY_JOBS.filter((job) =>
    filter === "tehran"
      ? job.city === "تهران"
      : filter === "karaj"
        ? job.city === "کرج"
        : filter === "fresh"
          ? job.noExperience
          : true,
  ).slice(0, 3)
  const filterQuery = filter === "all" ? "" : `&filter=${filter}`

  return (
    <section aria-label="فرصت‌های شغلی" className="flex scroll-mt-[136px] flex-col gap-3 lg:scroll-mt-[150px]" id="company-jobs">
      <SectionHeader
        action={noJobs ? undefined : { label: `همه‌ی ${faDigits(COMPANY_JOBS.length)} آگهی`, href: `${COMPANY_BASE}?view=jobs` }}
        title={noJobs ? "فرصت‌های شغلی" : "فرصت‌های شغلی فعال"}
      />

      {hidden ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-6 text-center">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-grouped text-label-tertiary">
            <EyeOff aria-hidden="true" className="size-5" strokeWidth={1.9} />
          </span>
          <p className="text-[15px] font-medium text-label">آگهی‌های این شرکت رو پنهان کردی</p>
          <p className="text-[13px] leading-[21px] font-normal text-label-tertiary">توی جستجو و خانه نشونت نمی‌دیم.</p>
          <IosButton onClick={() => setHidden(false)} size="sm" variant="tinted">
            دوباره نشونم بده
          </IosButton>
        </Card>
      ) : noJobs ? (
        <>
          <Card className="flex flex-col items-center px-6 pt-7 pb-7 text-center">
            <img alt="" className="-me-[3px] h-[69px] w-[67px]" height={69} src="/figma/company/briefcase-3d.svg" width={67} />
            <p className="mt-3 text-[17px] leading-6 font-semibold text-label">الان فرصت فعالی نداره</p>
            <p className="mt-2 text-[14px] leading-6 font-normal text-label-tertiary">
              دنبالش کن تا وقتی آگهی تازه گذاشت، جزو اولین نفرها باشی. معمولاً هر ماه ۴ تا ۶ آگهی منتشر می‌کنه.
            </p>
          </Card>
          <button
            aria-expanded={pastOpen}
            className="ios-press mt-1 flex h-10 items-center justify-between rounded-xl px-1 text-[13px] font-normal text-label-tertiary outline-none"
            onClick={() => setPastOpen((value) => !value)}
            type="button"
          >
            <span className="flex items-center gap-1.5">
              آگهی‌های قبلی
              <Dot />
              {faDigits(PAST_JOBS_COUNT)}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn("size-4 transition-transform duration-300 ease-ios", pastOpen && "rotate-180")}
              strokeWidth={2.2}
            />
          </button>
          <Expand open={pastOpen}>
            <JobList expired jobs={PAST_JOBS} />
          </Expand>
        </>
      ) : (
        <>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none] lg:mx-0 lg:px-0">
            {filters.map((item) => (
              <button
                aria-pressed={filter === item.value}
                className={cn(
                  "ios-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  filter === item.value
                    ? "bg-tint-blue font-medium text-ios-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]"
                    : "bg-white font-normal text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-[#fafafc]",
                )}
                key={item.value}
                onClick={() => setFilter(item.value)}
                type="button"
              >
                {item.label}
                <span className={filter === item.value ? "text-ios-blue" : "text-label-tertiary"}>{faDigits(item.count)}</span>
              </button>
            ))}
          </div>
          <JobList
            footer={
              <Link
                className="ios-press flex h-[52px] items-center justify-between text-[15px] font-normal text-ios-blue outline-none"
                href={`${COMPANY_BASE}?view=jobs${filterQuery}`}
              >
                مشاهده‌ی همه‌ی {faDigits(filters.find((item) => item.value === filter)?.count ?? 0)} آگهی
                <ChevronLeft aria-hidden="true" className="size-4 text-label-faint" strokeWidth={2.2} />
              </Link>
            }
            jobs={visible}
          />
        </>
      )}
    </section>
  )
}

const BENEFIT_ICONS = {
  insurance: ShieldCheck,
  lunch: Utensils,
  shuttle: Bus,
  loan: Banknote,
  bonus: Gift,
  training: BookOpen,
} as const

function BenefitsSection() {
  return (
    <section aria-label="مزایا و امکانات" className="flex flex-col gap-3">
      <SectionHeader title="مزایا و امکانات" />
      <Card className="grid grid-cols-3 gap-y-5 px-2 py-5">
        {BENEFITS.map((benefit) => {
          const Icon = BENEFIT_ICONS[benefit.key]
          return (
            <div className="flex flex-col items-center gap-2 text-center" key={benefit.key}>
              <span className="inline-flex size-11 items-center justify-center rounded-[13px] bg-tint-blue text-ios-blue">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <span className="text-[12px] leading-4 font-normal text-label-secondary">{benefit.label}</span>
            </div>
          )
        })}
      </Card>
    </section>
  )
}

export function RatingSummaryCard({ compact = false }: { compact?: boolean }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-5">
        <div className="flex w-[92px] shrink-0 flex-col items-center gap-1">
          <span className="text-[46px] leading-[52px] font-semibold tracking-[-0.02em] text-label">
            {faRating(COMPANY.rating)}
          </span>
          <Stars size={11} value={COMPANY.rating} />
          <span className="text-[11px] font-normal text-label-quaternary">{faDigits(COMPANY.reviewCount)} نظر</span>
        </div>
        <ul className="flex min-w-0 flex-1 flex-col gap-2">
          {RATING_CATEGORIES.map((category) => (
            <li className="flex items-center gap-2.5" key={category.key}>
              <span className="w-[96px] shrink-0 truncate text-[12px] font-normal text-label-secondary">{category.label}</span>
              <span className="relative h-[5px] flex-1 overflow-hidden rounded-full bg-[#ececf0]">
                <span
                  className="absolute inset-y-0 start-0 rounded-full bg-ios-blue"
                  style={{ width: `${(category.value / 5) * 100}%` }}
                />
              </span>
              <span className="w-6 shrink-0 text-end text-[12px] font-medium text-label">{faRating(category.value)}</span>
            </li>
          ))}
        </ul>
      </div>
      {compact ? null : (
        <div className="mt-4 flex items-center gap-3 border-t border-separator pt-4">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-tint-green text-[#248a3d]">
            <ThumbsUp aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] leading-[20px] font-medium text-label">
              {faDigits(COMPANY.recommend)}٪ کارکنان اینجا رو به دوستاشون پیشنهاد می‌دن
            </p>
            <p className="text-[12px] font-normal text-label-quaternary">بر اساس نظر کارکنان فعلی و سابق در یک سال اخیر</p>
          </div>
        </div>
      )}
    </Card>
  )
}

function ReviewsSection() {
  const router = useRouter()
  const myReview = useCompanyPreviewStore((state) => state.myReview)
  return (
    <section
      aria-label="امتیاز و نظر کارکنان"
      className="flex scroll-mt-[136px] flex-col gap-3 lg:scroll-mt-[150px]"
      id="company-reviews"
    >
      <SectionHeader
        action={{ label: `همه‌ی ${faDigits(COMPANY.reviewCount)} نظر`, href: `${COMPANY_BASE}?view=reviews` }}
        title="امتیاز کارکنان"
      />
      <RatingSummaryCard />
      {myReview ? (
        <PendingReviewCard
          onEdit={() => router.push(`${COMPANY_BASE}?view=write`)}
          rating={myReview.rating}
          relation={myReview.relation}
          role={myReview.role}
          title={myReview.title}
          years={myReview.years}
        />
      ) : null}
      {REVIEWS.slice(0, 2).map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
      <div className="flex gap-2.5">
        <IosButton asChild className="flex-1 text-[15px]" variant="gray">
          <Link href={`${COMPANY_BASE}?view=write`}>
            <Pencil aria-hidden="true" strokeWidth={2} />
            {myReview ? "ویرایش نظرت" : "نوشتن نظر"}
          </Link>
        </IosButton>
        <IosButton asChild className="flex-1 text-[15px]" variant="gray">
          <Link href={`${COMPANY_BASE}?view=reviews`}>همه‌ی نظرها</Link>
        </IosButton>
      </div>
    </section>
  )
}

export function InterviewStatTiles({ className, onGray = false }: { className?: string; onGray?: boolean }) {
  const tiles = [
    { caption: "سختی", value: INTERVIEW_STATS.difficulty, note: `${faDigits(INTERVIEW_STATS.difficultyScore)} از ۵` },
    { caption: "مدت فرایند", value: INTERVIEW_STATS.duration, note: "میانگین" },
    {
      caption: "تجربه‌ی مثبت",
      value: `${faDigits(INTERVIEW_STATS.positive)}٪`,
      note: `از ${faDigits(INTERVIEW_STATS.total)} نفر`,
      positive: true,
    },
  ]
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {tiles.map((tile) => (
        <div
          className={cn("flex flex-col gap-1 rounded-[16px] px-3 py-3", onGray ? "bg-white shadow-ios-card" : "bg-grouped")}
          key={tile.caption}
        >
          <span className="text-[11px] font-normal text-label-quaternary">{tile.caption}</span>
          <span className={cn("text-[16px] leading-6 font-semibold", tile.positive ? "text-[#248a3d]" : "text-label")}>
            {tile.value}
          </span>
          <span className="text-[11px] font-normal text-label-tertiary">{tile.note}</span>
        </div>
      ))}
    </div>
  )
}

function InterviewSection() {
  return (
    <section
      aria-label="تجربه‌ی مصاحبه"
      className="flex scroll-mt-[136px] flex-col gap-3 lg:scroll-mt-[150px]"
      id="company-interview"
    >
      <SectionHeader
        action={{ label: `${faDigits(INTERVIEW_STATS.total)} تجربه`, href: `${COMPANY_BASE}?view=interviews` }}
        title="تجربه‌ی مصاحبه"
      />
      <Card className="p-4">
        <InterviewStatTiles />
        <h3 className="mt-5 text-[14px] font-semibold text-label">مراحل معمول استخدام</h3>
        <ol className="mt-3">
          {HIRING_STEPS.map((step, index) => (
            <li className="relative flex gap-3 pb-4 last:pb-0" key={step.title}>
              {index < HIRING_STEPS.length - 1 ? (
                <span aria-hidden="true" className="absolute start-[11.5px] top-7 bottom-1 w-px bg-[#d8e6fb]" />
              ) : null}
              <span
                className={cn(
                  "relative inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-medium",
                  index === 0 ? "bg-ios-blue text-white" : "bg-tint-blue text-ios-blue",
                )}
              >
                {faDigits(index + 1)}
              </span>
              <div className="min-w-0 pt-px">
                <p className="text-[15px] leading-[22px] font-medium text-label">{step.title}</p>
                <p className="text-[12px] font-normal text-label-quaternary">{step.meta}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-4 border-t border-separator pt-4">
          <p className="text-[12px] font-normal text-label-quaternary">سؤالی که از من پرسیدن</p>
          <p className="mt-1.5 text-[15px] leading-[26px] font-medium text-label">«{ASKED_QUESTION.text}»</p>
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] font-normal text-label-quaternary">
            {ASKED_QUESTION.meta.map((item, index) => (
              <span className="flex items-center gap-1.5" key={item}>
                {index > 0 ? <Dot /> : null}
                {item}
              </span>
            ))}
          </p>
        </div>
      </Card>
    </section>
  )
}

function SalarySection() {
  return (
    <section aria-label="حقوق" className="flex flex-col gap-3">
      <SectionHeader subtitle={`ماهانه، بر اساس ${faDigits(SALARY_REPORTS)} گزارش کارکنان`} title={`حقوق در ${COMPANY.name}`} />
      <Card className="px-4 py-0.5">
        <ul className="divide-y divide-separator">
          {SALARIES.map((salary) => (
            <li className="py-3.5" key={salary.role}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-[15px] font-normal text-label">{salary.role}</span>
                <span className="shrink-0 text-[14px] font-semibold text-label">{salaryText(salary.range)}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-3">
                <span className="relative h-[5px] flex-1 overflow-hidden rounded-full bg-[#ececf0]">
                  <span
                    className="absolute inset-y-0 rounded-full bg-ios-blue"
                    style={{
                      insetInlineEnd: `${(salary.range[0] / SALARY_SCALE_MAX) * 100}%`,
                      width: `${((salary.range[1] - salary.range[0]) / SALARY_SCALE_MAX) * 100}%`,
                    }}
                  />
                </span>
                <span
                  className={cn(
                    "w-[96px] shrink-0 text-end text-[11px] font-normal",
                    salary.above ? "text-[#248a3d]" : "text-label-quaternary",
                  )}
                >
                  {salary.market}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}

function LocationsSection() {
  return (
    <section
      aria-label="محل‌های کار"
      className="flex scroll-mt-[136px] flex-col gap-3 lg:scroll-mt-[150px]"
      id="company-locations"
    >
      <SectionHeader title="محل‌های کار" />
      <Card className="px-4 py-0.5">
        <ul className="divide-y divide-separator">
          {LOCATIONS.map((location) => (
            <li key={location.title}>
              <Link
                className="ios-press flex items-center gap-3 py-3.5 outline-none"
                href={`${COMPANY_BASE}?view=jobs&filter=${location.address.startsWith("کرج") ? "karaj" : location.address.startsWith("تهران") ? "tehran" : "all"}`}
              >
                <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-[11px] bg-grouped text-label-secondary">
                  <MapPin aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-label">{location.title}</span>
                  <span className="block truncate text-[12px] font-normal text-label-quaternary">{location.address}</span>
                </span>
                <span className="shrink-0 text-[13px] font-normal text-ios-blue">{faDigits(location.jobs)} آگهی</span>
                <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-faint" strokeWidth={2.2} />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}

function SimilarSection() {
  return (
    <section aria-label="شرکت‌های مشابه" className="flex flex-col gap-3">
      <SectionHeader title="شرکت‌هایی که کارجوها کنارش دیدن" />
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:scroll-px-0 lg:px-0">
        {SIMILAR_COMPANIES.map((company) => (
          <Link
            className="ios-press flex w-[154px] shrink-0 snap-start flex-col rounded-[22px] bg-white p-4 shadow-ios-card outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            href={COMPANY_BASE}
            key={company.id}
          >
            <CompanyMark name={company.name} radius={13} size={46} />
            <span className="mt-3 truncate text-[15px] font-semibold text-label">{company.name}</span>
            <span className="mt-0.5 truncate text-[12px] font-normal text-label-quaternary">{company.industry}</span>
            <span className="mt-3 flex items-center gap-1.5 text-[12px] font-normal text-label-secondary">
              ★ {faRating(company.rating)}
              <Dot />
              <span className="text-ios-blue">{faDigits(company.jobs)} آگهی</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- Screen */

export function CompanyOverview({ noJobs = false }: { noJobs?: boolean }) {
  const back = useBack()
  const following = useCompanyPreviewStore((state) => state.following)
  const [followOpen, setFollowOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [tab, setTab] = useState<TabKey>("overview")
  const sentinelRef = useRef<HTMLDivElement>(null)
  const scrollingTo = useRef<number | null>(null)

  const matchCount = useMemo(() => COMPANY_JOBS.filter((job) => job.match).length, [])

  // Compact header once the identity + actions scroll away (phones only).
  useEffect(() => {
    const node = sentinelRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setCollapsed(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      {
        rootMargin: "-60px 0px 0px 0px",
      },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Scroll-spy: highlight the tab of the section under the sticky header.
  useEffect(() => {
    const onScroll = () => {
      if (scrollingTo.current !== null) return
      let current: TabKey = "overview"
      for (const item of TABS) {
        const element = document.getElementById(SECTION_ID[item.value])
        if (element && element.getBoundingClientRect().top <= 160) current = item.value
      }
      setTab(current)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const goTo = (key: TabKey) => {
    setTab(key)
    const element = document.getElementById(SECTION_ID[key])
    if (!element) return
    if (scrollingTo.current !== null) window.clearTimeout(scrollingTo.current)
    scrollingTo.current = window.setTimeout(() => (scrollingTo.current = null), 700)
    element.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const moreButton = (glass: boolean) => (
    <button
      aria-label="گزینه‌های بیشتر"
      className={cn(
        "ios-press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-label outline-none focus-visible:ring-4 focus-visible:ring-ios-blue/25 data-[state=open]:bg-white",
        glass
          ? "ios-glass shadow-[0_6px_9px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.06)] hover:bg-white/80"
          : "bg-grouped hover:bg-[#ebebf0]",
      )}
      type="button"
    >
      <MoreHorizontal aria-hidden="true" className="size-5" strokeWidth={1.9} />
    </button>
  )

  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-32 lg:pb-16">
      <ProfileBackdrop />

      {/* Compact header (phones) */}
      <div
        aria-hidden={!collapsed}
        className={cn(
          "ios-material fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[opacity,translate] duration-300 ease-ios lg:hidden",
          collapsed ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
        inert={!collapsed}
      >
        <div className="mx-auto flex h-[60px] max-w-[560px] items-center gap-2.5 px-5">
          <button
            aria-label="بازگشت"
            className="ios-press inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-grouped text-label outline-none hover:bg-[#ebebf0]"
            onClick={back}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="size-5" strokeWidth={2} />
          </button>
          <CompanyMark name={COMPANY.name} radius={9} size={30} tone="white" />
          <span className="min-w-0 flex-1 truncate text-[16px] font-semibold text-label">{COMPANY.name}</span>
          <FollowButton onOpen={() => setFollowOpen(true)} size="xs" />
          <MoreMenu onReport={() => setReportOpen(true)} trigger={moreButton(false)} />
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1080px] lg:px-8 lg:pt-8">
        <div className="ios-enter flex h-11 items-center justify-between">
          <GlassIconButton label="بازگشت" onClick={back}>
            <ChevronRight strokeWidth={2} />
          </GlassIconButton>
          <div className="flex items-center gap-2.5">
            <GlassIconButton label="اشتراک‌گذاری" onClick={() => setShareOpen(true)}>
              <Share strokeWidth={1.8} />
            </GlassIconButton>
            <MoreMenu onReport={() => setReportOpen(true)} trigger={moreButton(true)} />
          </div>
        </div>

        <div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <aside className="ios-stagger flex flex-col gap-4 lg:sticky lg:top-[104px]">
            <Identity />
            <StatStrip
              jobCount={noJobs ? 0 : COMPANY_JOBS.length}
              onJobs={() => goTo("jobs")}
              onReviews={() => goTo("reviews")}
            />
            <div className="flex gap-2.5">
              <FollowButton onOpen={() => setFollowOpen(true)} />
              <IosButton className="flex-1 text-[15px] font-medium" onClick={() => goTo("jobs")} variant="gray">
                {noJobs ? "آگهی‌های قبلی" : `${faDigits(COMPANY_JOBS.length)} فرصت شغلی`}
              </IosButton>
            </div>
            <div aria-hidden="true" className="-mt-4 h-0" ref={sentinelRef} />
            {noJobs ? null : (
              <Link
                className="ios-press flex items-center gap-2 rounded-[14px] bg-tint-blue px-3 py-2.5 text-[13px] font-medium text-[#0062cc] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                href={`${COMPANY_BASE}?view=jobs&filter=match`}
              >
                <Sparkles aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
                <span className="flex-1">{faDigits(matchCount)} آگهی این شرکت با پروفایلت جوره</span>
                <ChevronLeft aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.2} />
              </Link>
            )}
            {following ? (
              <p className="hidden items-center gap-1.5 px-1 text-[12px] font-normal text-label-quaternary lg:flex">
                <BellRing aria-hidden="true" className="size-3.5" strokeWidth={2} />
                آگهی‌های تازه‌ش رو خبرت می‌کنیم
              </p>
            ) : null}
          </aside>

          <div className="mt-5 lg:mt-0">
            <div className="sticky top-[calc(60px+env(safe-area-inset-top))] z-30 -mx-5 bg-grouped/90 px-5 py-2 backdrop-blur-xl lg:top-[73px] lg:mx-0 lg:rounded-b-2xl lg:px-0">
              <SegmentedControl label="بخش‌های صفحه‌ی شرکت" onValueChange={goTo} options={TABS} value={tab} />
            </div>

            <div className="ios-stagger mt-4 flex flex-col gap-8">
              <AboutSection />
              <JobsSection noJobs={noJobs} />
              <BenefitsSection />
              <ReviewsSection />
              <InterviewSection />
              <SalarySection />
              <LocationsSection />
              <SimilarSection />

              <footer className="flex flex-col items-center gap-1.5 pt-2 pb-4 text-center">
                <button
                  className="ios-press inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-normal text-label-tertiary outline-none hover:text-label"
                  onClick={() => setReportOpen(true)}
                  type="button"
                >
                  <Flag aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  اطلاعات این صفحه اشتباهه؟ <span className="text-ios-blue">گزارش بده</span>
                </button>
                <p className="text-[11px] font-normal text-label-faint">آخرین به‌روزرسانی: {COMPANY.updatedAt}</p>
              </footer>
            </div>
          </div>
        </div>
      </div>

      <FollowSheet onOpenChange={setFollowOpen} open={followOpen} />
      <ShareSheet onOpenChange={setShareOpen} open={shareOpen} />
      <ReportSheet onOpenChange={setReportOpen} open={reportOpen} />
    </div>
  )
}

/* ------------------------------------------------------------------ Loading */

export function CompanySkeleton() {
  return (
    <div aria-busy="true" aria-label="در حال بارگذاری" className="relative isolate min-h-full flex-1 bg-grouped pb-32">
      <ProfileBackdrop />
      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1080px] lg:px-8 lg:pt-8">
        <div className="flex h-11 items-center justify-between">
          <div className="ios-skeleton size-11 rounded-full" />
          <div className="flex gap-2.5">
            <div className="ios-skeleton size-11 rounded-full" />
            <div className="ios-skeleton size-11 rounded-full" />
          </div>
        </div>
        <div className="mt-5 lg:mt-6 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div className="ios-skeleton size-[76px] rounded-[21px]" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="ios-skeleton h-6 w-36 rounded-lg" />
                <div className="ios-skeleton h-4 w-full max-w-[220px] rounded-md" />
                <div className="ios-skeleton h-3.5 w-28 rounded-md" />
              </div>
            </div>
            <div className="ios-skeleton h-[78px] rounded-[18px]" />
            <div className="flex gap-2.5">
              <div className="ios-skeleton h-[46px] flex-1 rounded-full" />
              <div className="ios-skeleton h-[46px] flex-1 rounded-full" />
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-4 lg:mt-0">
            <div className="ios-skeleton h-9 rounded-[18px]" />
            <div className="ios-skeleton mt-2 h-6 w-44 rounded-lg" />
            <div className="ios-skeleton h-[260px] rounded-[22px]" />
            <div className="ios-skeleton mt-2 h-6 w-36 rounded-lg" />
            <div className="ios-skeleton h-[200px] rounded-[22px]" />
          </div>
        </div>
      </div>
    </div>
  )
}
