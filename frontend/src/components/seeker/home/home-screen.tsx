"use client"

/* eslint-disable @next/next/no-img-element -- static 3D design assets */

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, Check, ChevronDown, ChevronLeft, MapPin, Search, X } from "lucide-react"
import { DropdownMenu } from "radix-ui"

import { IosCard, IosList } from "@/components/ios/grouped"
import { GlassIconButton } from "@/components/ios/ios-button"
import { ProgressRing } from "@/components/ios/progress-ring"
import { Sheet } from "@/components/ios/sheet"
import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { faDigits, faNumber, faRelativeTime } from "@/lib/format/fa"
import { fa } from "@/lib/i18n/fa"
import { isUrgentPublished } from "@/lib/jobs/badges"
import { buildJobsBrowseUrl } from "@/lib/jobs/build-browse-url"
import { cn } from "@/lib/utils"

import { CompaniesSection } from "./companies-section"
import { CompanyBadge, JobCarouselCard, JobTile } from "./job-cards"
import type { CategoryKey, HomeJob, HomeNotification, HomeScreenProps, QuickFilter, SalaryInsight } from "./types"

/* ───────────────────────────── helpers ───────────────────────────── */

function greeting(now = new Date()) {
  const hour = now.getHours()
  if (hour < 5) return "شبت بخیر"
  if (hour < 12) return "صبحت بخیر"
  if (hour < 17) return "روزت بخیر"
  if (hour < 20) return "عصرت بخیر"
  return "شبت بخیر"
}

const QUICK_FILTERS: { key: QuickFilter; label: string; icon: string }[] = [
  { key: "urgent", label: "فوری", icon: "/figma/home/bolt-3d.svg" },
  { key: "remote", label: "دورکاری", icon: "/figma/home/laptop-3d.svg" },
  { key: "part_time", label: "پاره‌وقت", icon: "/figma/home/clock-3d.svg" },
  { key: "no_experience", label: "بدون سابقه", icon: "/figma/home/cap-3d.svg" },
  { key: "full_time", label: "تمام‌وقت", icon: "/figma/home/briefcase-3d.svg" },
]

/** Category tile art: a soft pastel panel per category, with the 3D object rising out of it. */
const CATEGORY_STYLE: Record<CategoryKey, { icon: string; from: string; to: string; art: string }> = {
  sales: { icon: "/images/home/categories/sales-megaphone.webp", from: "#fff6f0", to: "#ffe9dc", art: "-bottom-4 w-[148px]" },
  it: { icon: "/images/home/categories/technology-laptop.webp", from: "#f3f7ff", to: "#e2ecff", art: "-bottom-4 w-[148px]" },
  driving: {
    icon: "/images/home/categories/transport-hatchback.webp",
    from: "#f6f4ff",
    to: "#e9e5ff",
    art: "-bottom-7 w-[168px]",
  },
  services: {
    icon: "/images/home/categories/repairs-steel-toolbox.webp",
    from: "#f1fbf5",
    to: "#dcf3e6",
    art: "-bottom-6 w-[160px]",
  },
}

function matchesFilter(job: HomeJob, filter: QuickFilter) {
  switch (filter) {
    case "urgent":
      return isUrgentPublished(job.publishedAt)
    case "remote":
      return Boolean(job.remote) || /دورکاری|remote/i.test(job.location)
    case "part_time":
      return job.employmentType === "part_time"
    case "full_time":
      return job.employmentType === "full_time"
    case "no_experience":
      return job.employmentType === "internship"
  }
}

function SectionHeader({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 px-1">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-[18px] font-semibold text-label">{title}</h2>
        {subtitle ? <p className="text-[12px] font-normal text-label-quaternary">{subtitle}</p> : null}
      </div>
      {href ? (
        <Link
          className="ios-press inline-flex shrink-0 items-center gap-0.5 rounded-md text-[13px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          href={href}
        >
          همه
          <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
        </Link>
      ) : null}
    </div>
  )
}

/* ───────────────────────────── hero ───────────────────────────── */

const SEARCH_CITIES = ["تهران", "کرج", "اصفهان", "شیراز", "مشهد", "تبریز", "رشت", "دورکاری"]

/**
 * Search card: a filled search field on top, then a city chip and the call-to-action.
 * Everything sits on a 12px grid inside the card, so nothing hugs the edges.
 */
function SearchCard({ defaultLocation }: { defaultLocation: string }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [location, setLocation] = useState(defaultLocation)

  return (
    <form
      className="flex flex-col gap-2.5 rounded-[28px] bg-white/95 p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_16px_rgb(0_0_0/0.04)] backdrop-blur-xl"
      onSubmit={(event) => {
        event.preventDefault()
        router.push(buildJobsBrowseUrl({ q: query, location, skill_id: "" }))
      }}
      role="search"
    >
      <label className="flex h-12 items-center gap-2.5 rounded-[18px] bg-grouped px-3.5 transition-[background-color,box-shadow] duration-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-ios-blue/30">
        <Search aria-hidden="true" className="size-5 shrink-0 text-label-tertiary" strokeWidth={1.9} />
        <span className="sr-only">عنوان شغلی، مهارت یا شرکت</span>
        <input
          className="min-w-0 flex-1 bg-transparent text-[15px] font-normal text-label caret-ios-blue outline-none placeholder:text-label-quaternary"
          enterKeyHint="search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="عنوان شغلی، مهارت یا شرکت…"
          type="search"
          value={query}
        />
        {query ? (
          <button
            aria-label="پاک کردن"
            className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-label-faint text-white animate-in fade-in-0 zoom-in-75"
            onClick={() => setQuery("")}
            type="button"
          >
            <X aria-hidden="true" className="size-[11px]" strokeWidth={3} />
          </button>
        ) : null}
      </label>

      <div className="flex items-center gap-2.5">
        <DropdownMenu.Root dir="rtl">
          <DropdownMenu.Trigger asChild>
            <button
              aria-label={`شهر: ${location || "همه‌ی شهرها"}`}
              className="ios-press flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-grouped ps-3 pe-3.5 text-start outline-none hover:bg-[#ebebf0] focus-visible:ring-2 focus-visible:ring-ios-blue/40 data-[state=open]:bg-[#e6e6ec]"
              type="button"
            >
              <MapPin aria-hidden="true" className="size-[18px] shrink-0 text-label-tertiary" strokeWidth={1.9} />
              <span className="truncate text-[14px] font-medium text-label">{location || "همه‌ی شهرها"}</span>
              <ChevronDown aria-hidden="true" className="ms-auto size-4 shrink-0 text-label-quaternary" strokeWidth={2.2} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="start"
              className="z-50 max-h-[320px] min-w-[220px] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-y-auto rounded-[22px] bg-white/90 p-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14)] backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
              sideOffset={8}
            >
              <DropdownMenu.RadioGroup onValueChange={setLocation} value={location}>
                {["", ...SEARCH_CITIES].map((city) => (
                  <DropdownMenu.RadioItem
                    className="flex h-11 cursor-pointer items-center justify-between gap-6 rounded-[14px] px-3.5 text-[15px] font-normal text-label outline-none data-[highlighted]:bg-black/[0.05]"
                    key={city || "all"}
                    value={city}
                  >
                    {city || "همه‌ی شهرها"}
                    <DropdownMenu.ItemIndicator>
                      <Check aria-hidden="true" className="size-4 text-ios-blue" strokeWidth={2.6} />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                ))}
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <button
          className="ios-press inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-ios-blue px-6 text-[14px] font-medium text-white outline-none hover:bg-[#0a84ff] focus-visible:ring-4 focus-visible:ring-ios-blue/30"
          type="submit"
        >
          جستجو
          <ChevronLeft aria-hidden="true" className="-me-1 size-4" strokeWidth={2.4} />
        </button>
      </div>
    </form>
  )
}

function QuickFilters({ active, onToggle }: { active: QuickFilter | null; onToggle: (key: QuickFilter) => void }) {
  return (
    <div
      aria-label="فیلتر سریع آگهی‌ها"
      className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden"
      role="toolbar"
    >
      {QUICK_FILTERS.map((filter) => {
        const on = active === filter.key
        return (
          <button
            aria-pressed={on}
            className={cn(
              "ios-press flex shrink-0 snap-start items-center gap-1.5 rounded-full py-1.5 ps-2 pe-3 text-[12px] outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios",
              "focus-visible:ring-2 focus-visible:ring-ios-blue/40",
              on
                ? "bg-tint-blue font-medium text-ios-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]"
                : "bg-white font-normal text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-[#fafafc]",
            )}
            key={filter.key}
            onClick={() => onToggle(filter.key)}
            type="button"
          >
            <img alt="" className="size-6 object-contain" src={filter.icon} />
            {filter.label}
          </button>
        )
      })}
    </div>
  )
}

/* ───────────────────────────── sections ───────────────────────────── */

function StrengthCard({ strength }: { strength: NonNullable<HomeScreenProps["strength"]> }) {
  const next = strength.tasks.find((task) => !task.done)
  return (
    <IosCard className="flex items-center justify-between gap-4 rounded-3xl p-[18px]">
      <div className="flex min-w-0 flex-col items-start gap-1">
        <p className="text-[16px] font-semibold text-label">پروفایلت {faDigits(strength.percent)}٪ کامله</p>
        <p className="text-[12px] leading-[19px] font-normal text-label-tertiary">
          {next ? `${next.label} تا کارفرماها بیشتر ببیننت` : "همه‌چیز آماده‌ست"}
        </p>
        <Link
          className="ios-press mt-2 inline-flex h-[34px] items-center rounded-full bg-grouped px-3.5 text-[12px] font-medium text-label outline-none hover:bg-[#ebebf0] focus-visible:ring-4 focus-visible:ring-ios-blue/30"
          href="/seeker/profile"
        >
          تکمیل پروفایل
        </Link>
      </div>
      <ProgressRing label="درصد تکمیل پروفایل" size={68} strokeWidth={6.5} value={strength.percent} />
    </IosCard>
  )
}

function ApplicationsCard({ overview }: { overview: NonNullable<HomeScreenProps["applications"]> }) {
  const stats = [
    { label: "ارسال‌شده", value: overview.sent, className: "text-label" },
    { label: "دیده‌شده", value: overview.reviewed, className: "text-ios-blue" },
    { label: "پذیرفته‌شده", value: overview.accepted, className: "text-ios-green-deep" },
  ]
  return (
    <IosCard className="flex flex-col gap-3 rounded-3xl p-3.5">
      <div className="grid grid-cols-3 gap-2.5">
        {stats.map((stat) => (
          <div className="flex flex-col items-start gap-0.5 rounded-2xl bg-grouped p-3" key={stat.label}>
            <span className={cn("text-[24px] leading-tight font-semibold tabular-nums", stat.className)}>
              {faNumber(stat.value)}
            </span>
            <span className="text-[11px] font-normal text-label-tertiary">{stat.label}</span>
          </div>
        ))}
      </div>
      {overview.highlight ? (
        <Link
          className={cn(
            "ios-press flex items-center justify-between gap-3 rounded-2xl p-3 outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40",
            overview.highlight.tone === "green" ? "bg-tint-green" : "bg-tint-blue",
          )}
          href={overview.highlight.href}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <CompanyBadge name={overview.highlight.company} radius={12} size={40} />
            <span className="flex min-w-0 flex-col gap-[3px]">
              <span
                className={cn(
                  "text-[13px] font-medium",
                  overview.highlight.tone === "green" ? "text-[#248a3d]" : "text-ios-blue-deep",
                )}
              >
                {overview.highlight.title}
              </span>
              <span className="truncate text-[11px] font-normal text-label-secondary">{overview.highlight.subtitle}</span>
            </span>
          </span>
          <ChevronLeft
            aria-hidden="true"
            className={cn("size-[18px] shrink-0", overview.highlight.tone === "green" ? "text-[#248a3d]" : "text-ios-blue")}
            strokeWidth={2.2}
          />
        </Link>
      ) : null}
    </IosCard>
  )
}

function SalaryCard({ insight }: { insight: SalaryInsight }) {
  const [roleId, setRoleId] = useState(insight.roles[0]?.id)
  const role = insight.roles.find((item) => item.id === roleId) ?? insight.roles[0]
  if (!role) return null
  const peak = Math.max(...role.bars)
  return (
    <IosCard className="flex flex-col gap-4 rounded-3xl p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[12px] font-normal text-label-quaternary">میانگین حقوق ماهانه</span>
          <span className="text-[24px] font-semibold whitespace-nowrap text-label tabular-nums" key={role.id}>
            <span className="inline-block animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
              {faDigits(role.average)} میلیون تومان
            </span>
          </span>
        </div>
        <DropdownMenu.Root dir="rtl">
          <DropdownMenu.Trigger asChild>
            <button
              className="ios-press inline-flex min-w-0 max-w-[48%] items-center gap-1 rounded-full bg-grouped px-2.5 py-1.5 text-[11px] font-medium text-label outline-none hover:bg-[#e9e9ef] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              type="button"
            >
              <span className="truncate">{role.label}</span>
              <ChevronDown aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              className="z-50 min-w-[200px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-[20px] bg-white/85 p-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14)] backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
              sideOffset={8}
            >
              {insight.roles.map((item) => (
                <DropdownMenu.Item
                  className="flex h-10 cursor-pointer items-center rounded-[14px] px-3 text-[14px] font-normal text-label outline-none data-[highlighted]:bg-black/[0.05]"
                  key={item.id}
                  onSelect={() => setRoleId(item.id)}
                >
                  {item.label}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <div aria-hidden="true" className="flex h-[84px] items-end gap-2">
        {role.bars.map((value, index) => (
          <span
            className={cn(
              "flex-1 rounded-lg transition-[height,background-color] duration-700 ease-ios",
              value === peak ? "bg-ios-blue" : "bg-hairline",
            )}
            key={index}
            style={{ height: `${Math.max(14, (value / peak) * 84)}px`, transitionDelay: `${index * 35}ms` }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-normal text-label-quaternary">{faDigits(role.min)} میلیون</span>
        <span className="font-medium text-ios-blue">بیشترین حقوق‌ها حدود {faDigits(role.average)} میلیونه</span>
        <span className="font-normal text-label-quaternary">{faDigits(role.max)} میلیون</span>
      </div>
      <p className="sr-only">
        میانگین حقوق {role.label} {faDigits(role.average)} میلیون تومان است، بین {faDigits(role.min)} تا {faDigits(role.max)}{" "}
        میلیون.
      </p>
    </IosCard>
  )
}

const notificationTone: Record<HomeNotification["tone"], string> = {
  green: "bg-ios-green",
  blue: "bg-ios-blue",
  gray: "bg-label-faint",
  red: "bg-ios-red",
}

function NotificationsSheet({
  open,
  onOpenChange,
  items,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: HomeNotification[]
}) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open} title="اعلان‌ها" tone="grouped">
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white text-label-faint shadow-ios-card">
            <Bell aria-hidden="true" className="size-7" strokeWidth={1.6} />
          </span>
          <p className="mt-1 text-[15px] font-medium text-label">اعلان تازه‌ای نداری</p>
          <p className="text-[12px] font-normal text-label-quaternary">وقتی وضعیت درخواست‌هات تغییر کنه، همین‌جا خبرت می‌کنیم</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white px-4 shadow-ios-card">
          <IosList>
            {items.map((item) => {
              const content = (
                <span className="flex items-start gap-3 py-3.5">
                  <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", notificationTone[item.tone])} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[14px] font-medium text-label">{item.title}</span>
                      <span className="shrink-0 text-[11px] font-normal text-label-quaternary">{faRelativeTime(item.at)}</span>
                    </span>
                    <span className="text-[13px] leading-5 font-normal text-label-tertiary">{item.body}</span>
                  </span>
                </span>
              )
              return item.href ? (
                <Link
                  className="block outline-none hover:opacity-80"
                  href={item.href}
                  key={item.id}
                  onClick={() => onOpenChange(false)}
                >
                  {content}
                </Link>
              ) : (
                <div key={item.id}>{content}</div>
              )
            })}
          </IosList>
        </div>
      )}
    </Sheet>
  )
}

/* ───────────────────────────── skeleton ───────────────────────────── */

function HomeSkeleton() {
  return (
    <>
      <div className="ios-skeleton h-[150px] rounded-3xl lg:order-none" />
      <div className="flex flex-col gap-3.5">
        <div className="ios-skeleton h-5 w-32 rounded-md" />
        <div className="flex gap-3 overflow-hidden">
          {[0, 1].map((index) => (
            <div className="ios-skeleton h-[230px] w-[286px] shrink-0 rounded-3xl" key={index} />
          ))}
        </div>
      </div>
      <div className="ios-skeleton h-[180px] rounded-3xl" />
      <span className="sr-only" role="status">
        در حال بارگذاری…
      </span>
    </>
  )
}

/* ───────────────────────────── screen ───────────────────────────── */

export function HomeScreen({
  firstName,
  defaultLocation,
  strength,
  recommended,
  recent,
  appliedJobIds,
  applications,
  notifications,
  categories,
  companies,
  canFollowCompanies,
  salary,
  loading,
  onQuickApply,
}: HomeScreenProps) {
  const [filter, setFilter] = useState<QuickFilter | null>(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const visibleRecommended = useMemo(
    () => (filter ? recommended.filter((job) => matchesFilter(job, filter)) : recommended),
    [filter, recommended],
  )
  const visibleRecent = useMemo(
    () => (filter ? recent.filter((job) => matchesFilter(job, filter)) : recent).slice(0, 6),
    [filter, recent],
  )
  const unread = notifications.some((item) => Date.now() - new Date(item.at).getTime() < 3 * 24 * 3600 * 1000)
  const filterLabel = QUICK_FILTERS.find((item) => item.key === filter)?.label

  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-32 lg:pb-16">
      <ProfileBackdrop animated className="h-[470px] lg:h-[520px]" />
      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1120px] lg:px-8 lg:pt-8">
        {/* hero */}
        <div className="ios-stagger flex flex-col">
          <div className="flex h-11 items-center justify-between lg:justify-end">
            <span className="flex items-center gap-1.5 lg:hidden">
              <img alt="" className="h-5 w-[26px]" src="/figma/home/logo-mark.svg" />
              <span className="text-[22px] font-bold tracking-tight text-label">{fa.app.name}</span>
            </span>
            <GlassIconButton label="اعلان‌ها" onClick={() => setNotificationsOpen(true)}>
              <span className="relative">
                <Bell strokeWidth={1.8} />
                {unread ? (
                  <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-ios-red animate-in zoom-in-50 duration-500" />
                ) : null}
              </span>
            </GlassIconButton>
          </div>

          <div className="mt-[18px] flex flex-col gap-1">
            <h1 className="text-[26px] leading-9 font-semibold tracking-tight text-label">
              سلام {firstName}، {greeting()}
            </h1>
            <p className="text-[14px] font-normal text-label-secondary">
              {loading
                ? "داریم فرصت‌های مناسبت رو پیدا می‌کنیم…"
                : recommended.length
                  ? `${faDigits(recommended.length)} فرصت تازه متناسب با مهارت‌هات پیدا کردیم`
                  : "مهارت‌هات رو اضافه کن تا فرصت‌های مناسبت رو پیدا کنیم"}
            </p>
          </div>

          <div className="mt-[18px] lg:max-w-[640px]">
            <SearchCard defaultLocation={defaultLocation} />
          </div>
          <div className="mt-[18px]">
            <QuickFilters active={filter} onToggle={(key) => setFilter((current) => (current === key ? null : key))} />
          </div>
        </div>

        {/* body: one column on phones (Figma order), two columns on desktop */}
        <div className="mt-[30px] flex flex-col gap-[34px] lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
          {loading ? (
            <HomeSkeleton />
          ) : (
            <>
              <div className="contents lg:flex lg:flex-col lg:gap-[34px]">
                <section aria-labelledby="home-recommended" className="order-2 flex flex-col gap-3.5 ios-enter">
                  <div id="home-recommended">
                    <SectionHeader href="/seeker/recommended" subtitle="براساس رزومه و علاقه‌مندی‌هات" title="پیشنهاد برای تو" />
                  </div>
                  {visibleRecommended.length ? (
                    <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
                      {visibleRecommended.map((job, index) => (
                        <div
                          className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500 fill-mode-both"
                          key={`${filter}-${job.id}`}
                          style={{ animationDelay: `${index * 60}ms` }}
                        >
                          <JobCarouselCard applied={appliedJobIds.has(job.id)} job={job} onApply={onQuickApply} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <IosCard className="flex flex-col items-center gap-2 rounded-3xl py-7 text-center">
                      <p className="text-[14px] font-medium text-label">
                        {filter ? `آگهی «${filterLabel}» مناسبت پیدا نشد` : "هنوز پیشنهادی نداریم"}
                      </p>
                      <p className="text-[12px] font-normal text-label-quaternary">
                        {filter ? "فیلتر دیگه‌ای امتحان کن" : "با اضافه کردن مهارت، پیشنهادها دقیق‌تر می‌شن"}
                      </p>
                      {filter ? (
                        <button
                          className="mt-1 text-[13px] font-medium text-ios-blue hover:opacity-70"
                          onClick={() => setFilter(null)}
                          type="button"
                        >
                          حذف فیلتر
                        </button>
                      ) : (
                        <Link className="mt-1 text-[13px] font-medium text-ios-blue hover:opacity-70" href="/seeker/profile">
                          افزودن مهارت
                        </Link>
                      )}
                    </IosCard>
                  )}
                </section>

                <section aria-label="دسته‌بندی‌های پرطرفدار" className="order-4 flex flex-col gap-3.5 ios-enter">
                  <SectionHeader href="/jobs" title="دسته‌بندی‌های پرطرفدار" />
                  <div className="grid grid-cols-2 gap-3">
                    {categories.map((category) => {
                      const style = CATEGORY_STYLE[category.key]
                      return (
                        <Link
                          className={cn(
                            "group ios-press relative isolate flex h-[196px] flex-col overflow-hidden rounded-[22px] bg-white p-2 outline-none",
                            "shadow-[0_1px_1.5px_rgb(0_0_0/0.03)] transition-shadow duration-300 ease-ios",
                            "hover:shadow-ios-card focus-visible:ring-4 focus-visible:ring-ios-blue/25",
                          )}
                          href={buildJobsBrowseUrl({ q: category.query, location: "", skill_id: "" })}
                          key={category.key}
                        >
                          <span className="flex items-start justify-between gap-1 ps-2 pe-1 pt-2">
                            <span className="flex min-w-0 flex-col gap-0.5">
                              <span className="truncate text-[15px] leading-5 font-medium tracking-[-0.01em] text-label">
                                {category.label}
                              </span>
                              <span className="text-[12px] leading-4 text-label-tertiary">
                                {category.count !== undefined ? `${faNumber(category.count)} آگهی` : "مشاهده‌ی آگهی‌ها"}
                              </span>
                            </span>
                            <ChevronLeft
                              aria-hidden="true"
                              className="mt-0.5 size-4 shrink-0 text-label-tertiary transition-transform duration-300 ease-ios group-hover:-translate-x-0.5"
                              strokeWidth={2.25}
                            />
                          </span>
                          {/*
                            Tinted panel. The object is taller than the panel: it rises freely above the top edge,
                            but is clipped by the panel's sides and rounded bottom, so it sinks *into* the panel.
                          */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-2 bottom-2 -z-10 h-[96px] rounded-[16px]"
                            style={{
                              background: `linear-gradient(180deg, ${style.from} 0%, ${style.to} 100%)`,
                              clipPath: "inset(-120px 0 0 0 round 0 0 16px 16px)",
                            }}
                          >
                            <img
                              alt=""
                              className={cn(
                                "pointer-events-none absolute left-1/2 max-w-none -translate-x-[46%] object-contain transition-transform duration-500 ease-ios-spring group-hover:-translate-y-1 group-hover:scale-[1.03]",
                                style.art,
                              )}
                              src={style.icon}
                            />
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                </section>

                {companies.length ? (
                  <div className="order-5 ios-enter">
                    <CompaniesSection
                      canFollow={canFollowCompanies}
                      companies={companies}
                      header={<SectionHeader href="/jobs" subtitle="بیشترین آگهی باز رو دارن" title="شرکت‌های برتر" />}
                    />
                  </div>
                ) : null}

                <section aria-label="تازه‌ترین آگهی‌ها" className="order-7 flex flex-col gap-3.5 ios-enter">
                  <SectionHeader href="/jobs" subtitle="جدیدترین فرصت‌های منتشرشده" title="تازه‌ترین آگهی‌ها" />
                  {visibleRecent.length ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {visibleRecent.map((job, index) => (
                        <JobTile index={index} job={job} key={`${filter}-${job.id}`} />
                      ))}
                    </div>
                  ) : (
                    <IosCard className="rounded-3xl">
                      <p className="py-3 text-center text-[13px] font-normal text-label-tertiary">
                        {filter ? "با این فیلتر آگهی تازه‌ای نیست" : "هنوز آگهی‌ای منتشر نشده"}
                      </p>
                    </IosCard>
                  )}
                </section>
              </div>

              <div className="contents lg:flex lg:flex-col lg:gap-[34px]">
                {strength && strength.remaining > 0 ? (
                  <div className="order-1 ios-enter">
                    <StrengthCard strength={strength} />
                  </div>
                ) : null}

                <section aria-label="درخواست‌های من" className="order-3 flex flex-col gap-3.5 ios-enter">
                  <SectionHeader href="/seeker/applications" title="درخواست‌های من" />
                  {applications && applications.sent > 0 ? (
                    <ApplicationsCard overview={applications} />
                  ) : (
                    <IosCard className="flex flex-col items-center gap-1.5 rounded-3xl py-7 text-center">
                      <p className="text-[14px] font-medium text-label">هنوز درخواستی نفرستادی</p>
                      <p className="text-[12px] font-normal text-label-quaternary">با «درخواست سریع» روی پیشنهادها شروع کن</p>
                    </IosCard>
                  )}
                </section>

                {salary ? (
                  <section aria-label="حقوق‌سنج" className="order-6 flex flex-col gap-3.5 ios-enter">
                    <SectionHeader subtitle="قبل از درخواست، بازار رو بشناس" title="حقوق‌سنج" />
                    <SalaryCard insight={salary} />
                  </section>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>

      <NotificationsSheet items={notifications} onOpenChange={setNotificationsOpen} open={notificationsOpen} />
    </div>
  )
}
