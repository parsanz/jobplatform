"use client"

/* eslint-disable @next/next/no-img-element -- static 3D design assets */

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowUpDown, Bell, BellRing, Bookmark, Check, ChevronDown, MapPin, Search, SlidersHorizontal, X } from "lucide-react"
import { DropdownMenu } from "radix-ui"

import { Chip, chipClasses } from "@/components/ios/chip"
import { IosButton } from "@/components/ios/ios-button"
import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { useSavedJobsStore } from "@/stores/saved-jobs-store"
import { showToast } from "@/stores/toast-store"

import { FilterSheet } from "./filter-sheet"
import {
  CITIES,
  EMPTY_FILTERS,
  SORT_LABELS,
  activeFilterCount,
  filterTokens,
  filtersFromParams,
  matchesFilters,
  paramsFromFilters,
  searchSummary,
  sortListings,
} from "./filters"
import { JobDetailView } from "./job-detail"
import { JobResultCard, JobResultSkeleton } from "./job-result-card"
import type { DetailState, JobFilters, JobListing, JobSort, JobsCapabilities, SeekerContext } from "./types"

const PAGE = 10
const SEEN_KEY = "jobplatform-seen-jobs"
const FOLLOW_KEY = "jobplatform-followed-searches"

export type JobsScreenProps = {
  listings: JobListing[]
  loading?: boolean
  error?: { retry: () => void } | null
  capabilities: JobsCapabilities & {
    /** The server already matched the keyword (it also searches descriptions), so don't filter it again. */
    serverQuery?: boolean
  }
  appliedIds: Set<string>
  seeker: SeekerContext
  /** Detail source for the selected job (fetched live, or sample data). */
  useDetail: (job: JobListing | null) => DetailState
  onApply: (job: JobListing) => Promise<void>
  /** Saved-search alerts are local-only; enable just in the design preview. */
  canFollowSearch?: boolean
  /** Phones open this full page instead of the in-place detail (design preview). */
  mobileDetailHref?: (job: JobListing) => string
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState<boolean | null>(null)
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")
    const update = () => setDesktop(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return desktop
}

function useStoredSet(key: string) {
  const [value, setValue] = useState<Set<string>>(new Set())
  useEffect(() => {
    try {
      setValue(new Set(JSON.parse(localStorage.getItem(key) ?? "[]") as string[]))
    } catch {
      /* ignore broken storage */
    }
  }, [key])
  const update = useCallback(
    (updater: (current: Set<string>) => Set<string>) =>
      setValue((current) => {
        const next = updater(current)
        localStorage.setItem(key, JSON.stringify([...next].slice(-300)))
        return next
      }),
    [key],
  )
  return [value, update] as const
}

/* ───────────────────────────── toolbar pieces ───────────────────────────── */

const menuContent =
  "z-50 max-h-[340px] min-w-[220px] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-y-auto rounded-[22px] bg-white/90 p-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14)] backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
const menuItem =
  "flex h-11 cursor-pointer items-center justify-between gap-6 rounded-[14px] px-3.5 text-[15px] font-normal text-label outline-none data-[highlighted]:bg-black/[0.05]"

function CityChip({ value, onChange }: { value: string; onChange: (city: string) => void }) {
  return (
    <DropdownMenu.Root dir="rtl">
      <DropdownMenu.Trigger asChild>
        <button
          aria-label={`شهر: ${value || "همه‌ی شهرها"}`}
          className={cn(chipClasses(Boolean(value)), "gap-1 ps-3 pe-2.5")}
          type="button"
        >
          <MapPin aria-hidden="true" className="size-4" strokeWidth={1.9} />
          {value || "همه‌ی شهرها"}
          <ChevronDown aria-hidden="true" className="size-3.5 opacity-60" strokeWidth={2.4} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" className={menuContent} sideOffset={8}>
          <DropdownMenu.RadioGroup onValueChange={onChange} value={value}>
            {["", ...CITIES].map((city) => (
              <DropdownMenu.RadioItem className={menuItem} key={city || "all"} value={city}>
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
  )
}

function SortMenu({ value, salary, onChange }: { value: JobSort; salary: boolean; onChange: (sort: JobSort) => void }) {
  return (
    <DropdownMenu.Root dir="rtl">
      <DropdownMenu.Trigger asChild>
        <button
          className="ios-press inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-label-secondary outline-none hover:bg-black/[0.04] focus-visible:ring-2 focus-visible:ring-ios-blue/40 data-[state=open]:bg-black/[0.05]"
          type="button"
        >
          <ArrowUpDown aria-hidden="true" className="size-4" strokeWidth={1.9} />
          {SORT_LABELS[value]}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" className={menuContent} sideOffset={6}>
          <DropdownMenu.Label className="px-3.5 pt-1.5 pb-1 text-[12px] font-normal text-label-quaternary">
            مرتب‌سازی بر اساس
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup onValueChange={(next) => onChange(next as JobSort)} value={value}>
            {(Object.keys(SORT_LABELS) as JobSort[])
              .filter((key) => key !== "salary" || salary)
              .map((key) => (
                <DropdownMenu.RadioItem className={menuItem} key={key} value={key}>
                  {SORT_LABELS[key]}
                  <DropdownMenu.ItemIndicator>
                    <Check aria-hidden="true" className="size-4 text-ios-blue" strokeWidth={2.6} />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

function EmptyResults({
  filters,
  countFor,
  onChange,
  onFollow,
}: {
  filters: JobFilters
  countFor: (filters: JobFilters) => number
  onChange: (filters: JobFilters) => void
  onFollow?: () => void
}) {
  // suggest the filters whose removal brings back the most jobs
  const suggestions = filterTokens(filters)
    .map((token) => ({ ...token, count: countFor(token.without) }))
    .filter((token) => token.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  return (
    <div className="flex flex-col items-center gap-5 rounded-[28px] bg-white px-6 py-10 text-center shadow-ios-card animate-in fade-in-0 zoom-in-95 duration-500">
      <img alt="" className="size-20 drop-shadow-[0_10px_18px_rgb(0_0_0/0.12)]" src="/figma/home/briefcase-3d.svg" />
      <div className="flex flex-col gap-1.5">
        <p className="text-[18px] font-semibold text-label">آگهی‌ای با این شرایط پیدا نکردیم</p>
        <p className="text-[13px] leading-6 font-normal text-label-tertiary">
          {suggestions.length
            ? "با برداشتن یکی از این فیلترها نتیجه می‌گیری:"
            : "یه کلمه‌ی کلی‌تر امتحان کن، مثلاً «فروش» به‌جای «کارشناس فروش حضوری»."}
        </p>
      </div>
      {suggestions.length ? (
        <div className="flex w-full max-w-[360px] flex-col rounded-[18px] bg-grouped p-1">
          {suggestions.map((token) => (
            <button
              className="ios-press flex h-12 items-center justify-between rounded-[14px] px-3.5 text-[14px] outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              key={token.key}
              onClick={() => onChange(token.without)}
              type="button"
            >
              <span className="flex items-center gap-2 font-normal text-label">
                <X aria-hidden="true" className="size-4 text-label-quaternary" strokeWidth={2.2} />
                بدون {token.label}
              </span>
              <span className="font-medium text-ios-blue">{faDigits(token.count)} آگهی</span>
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {activeFilterCount(filters) || filters.q ? (
          <IosButton onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })} size="sm" variant="gray">
            پاک کردن همه‌ی فیلترها
          </IosButton>
        ) : null}
        {onFollow ? (
          <IosButton onClick={onFollow} size="sm" variant="tinted">
            <Bell aria-hidden="true" strokeWidth={1.9} />
            آگهی جدید اومد خبرم کن
          </IosButton>
        ) : null}
      </div>
    </div>
  )
}

/* ───────────────────────────── screen ───────────────────────────── */

export function JobsScreen({
  listings,
  loading,
  error,
  capabilities,
  appliedIds,
  seeker,
  useDetail,
  onApply,
  canFollowSearch,
  mobileDetailHref,
}: JobsScreenProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams])
  const selectedId = searchParams.get("job")
  const isDesktop = useIsDesktop()

  const [query, setQuery] = useState(filters.q)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [visible, setVisible] = useState(PAGE)
  const [seen, updateSeen] = useStoredSet(SEEN_KEY)
  const [followed, updateFollowed] = useStoredSet(FOLLOW_KEY)
  const pushedDetail = useRef(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  const savedCount = useSavedJobsStore((state) => Object.keys(state.jobs).length)

  // the search bar gets its glass backing only while it's stuck to the top
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting))
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  /* URL is the single source of truth for filters + selection */
  const navigate = useCallback(
    (next: JobFilters, job?: string | null, mode: "push" | "replace" = "replace") => {
      const params = paramsFromFilters(next, { job: job ?? undefined })
      const url = params.size ? `${pathname}?${params}` : pathname
      if (mode === "push") router.push(url, { scroll: false })
      else router.replace(url, { scroll: false })
    },
    [pathname, router],
  )

  const setFilters = useCallback(
    (next: JobFilters) => {
      setVisible(PAGE)
      navigate(next, null)
    },
    [navigate],
  )

  // keep the input in step with back/forward navigation
  useEffect(() => setQuery(filters.q), [filters.q])

  // type-to-search, debounced
  useEffect(() => {
    if (query === filters.q) return
    const timer = setTimeout(() => setFilters({ ...filters, q: query }), 320)
    return () => clearTimeout(timer)
  }, [filters, query, setFilters])

  // "/" focuses search on desktop
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (event.key === "/" && !/input|textarea/i.test(target.tagName) && !target.isContentEditable) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const filterOptions = useMemo(
    () => ({ ...filters, q: capabilities.serverQuery ? "" : filters.q }),
    [capabilities.serverQuery, filters],
  )
  const results = useMemo(
    () =>
      sortListings(
        listings.filter((job) => matchesFilters(job, filterOptions)),
        filters.sort,
      ),
    [filterOptions, filters.sort, listings],
  )
  const countFor = useCallback(
    (next: JobFilters) =>
      listings.filter((job) =>
        matchesFilters(job, {
          ...next,
          q: capabilities.serverQuery ? "" : next.q,
        }),
      ).length,
    [capabilities.serverQuery, listings],
  )

  const selected = useMemo(() => listings.find((job) => job.id === selectedId) ?? null, [listings, selectedId])
  const detailState = useDetail(selected)

  // desktop always shows a job in the reading pane
  useEffect(() => {
    if (!isDesktop || loading || !results.length) return
    if (!selected || !results.some((job) => job.id === selected.id)) navigate(filters, results[0].id)
  }, [filters, isDesktop, loading, navigate, results, selected])

  useEffect(() => {
    if (selected) updateSeen((current) => (current.has(selected.id) ? current : new Set(current).add(selected.id)))
  }, [selected, updateSeen])

  // lock page scroll behind the full-screen detail on phones
  const mobileDetail = isDesktop === false && Boolean(selected)
  useEffect(() => {
    if (!mobileDetail) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileDetail])

  const select = (id: string) => {
    if (isDesktop) {
      navigate(filters, id)
      document.getElementById("job-reading-pane")?.scrollTo({ top: 0, behavior: "smooth" })
    } else if (mobileDetailHref) {
      const job = listings.find((item) => item.id === id)
      if (job) router.push(mobileDetailHref(job))
    } else {
      pushedDetail.current = !selected
      navigate(filters, id, selected ? "replace" : "push")
      document.getElementById("job-mobile-detail")?.scrollTo({ top: 0 })
    }
  }

  const closeMobileDetail = () => {
    if (pushedDetail.current) {
      pushedDetail.current = false
      router.back()
    } else navigate(filters, null)
  }

  const searchKey = searchSummary(filters)
  const following = followed.has(searchKey)
  const toggleFollow = () => {
    updateFollowed((current) => {
      const next = new Set(current)
      if (next.has(searchKey)) next.delete(searchKey)
      else next.add(searchKey)
      return next
    })
    showToast(following ? "دیگه برای این جستجو خبرت نمی‌کنیم" : "هر آگهی جدیدی بیاد خبرت می‌کنیم", "success", {
      description: searchKey,
    })
  }

  const quickToggle = (key: "remote" | "full_time" | "part_time" | "internship" | "today") => {
    if (key === "remote") return setFilters({ ...filters, remote: !filters.remote })
    if (key === "today")
      return setFilters({
        ...filters,
        posted: filters.posted === "1" ? "any" : "1",
      })
    const has = filters.types.includes(key)
    setFilters({
      ...filters,
      types: has ? filters.types.filter((type) => type !== key) : [...filters.types, key],
    })
  }

  const similar = useMemo(() => {
    if (!selected) return []
    const words = selected.title.split(/\s+/).filter((word) => word.length > 2)
    return listings
      .filter(
        (job) =>
          job.id !== selected.id &&
          (words.some((word) => job.title.includes(word)) || job.employmentType === selected.employmentType),
      )
      .slice(0, 3)
  }, [listings, selected])

  const activeCount = activeFilterCount(filters)
  const shown = results.slice(0, visible)

  const detail = selected ? (
    <JobDetailView
      applied={appliedIds.has(selected.id)}
      job={selected}
      onApply={onApply}
      onBack={isDesktop ? undefined : closeMobileDetail}
      onCompanyJobs={(company) => {
        setQuery(company)
        navigate({ ...EMPTY_FILTERS, q: company }, null)
        window.scrollTo({ top: 0, behavior: "smooth" })
      }}
      onSelect={select}
      seeker={seeker}
      showSalary={capabilities.salary}
      similar={similar}
      state={detailState}
    />
  ) : null

  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-32 lg:pb-12">
      <ProfileBackdrop animated className="h-[420px] lg:h-[460px]" />

      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[1240px] lg:px-8 lg:pt-8">
        {/* large title */}
        <header className="flex items-end justify-between gap-3 pt-2 pb-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[32px] leading-10 font-semibold tracking-tight text-label">آگهی‌ها</h1>
            <p aria-live="polite" className="text-[13px] font-normal text-label-tertiary">
              {loading ? "در حال پیدا کردن فرصت‌ها…" : `${faDigits(listings.length)} فرصت شغلی فعال`}
            </p>
          </div>
          {seeker.signedIn ? (
            <Link
              aria-label={`آگهی‌های ذخیره‌شده (${faDigits(savedCount)})`}
              className="ios-press ios-glass relative inline-flex h-11 items-center gap-1.5 rounded-full ps-3.5 pe-4 text-[13px] font-medium text-label shadow-[0_6px_9px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.06)] outline-none hover:bg-white/80 focus-visible:ring-4 focus-visible:ring-ios-blue/25"
              href="/seeker/saved"
            >
              <Bookmark aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
              <span className="max-sm:hidden">ذخیره‌شده‌ها</span>
              {savedCount && isDesktop !== null ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ios-blue px-1.5 text-[11px] font-medium text-white animate-in zoom-in-50">
                  {faDigits(savedCount)}
                </span>
              ) : null}
            </Link>
          ) : (
            <IosButton asChild className="lg:hidden" size="sm" variant="secondary">
              <Link href={seeker.loginHref}>ورود یا ثبت‌نام</Link>
            </IosButton>
          )}
        </header>

        {/* search + quick filters; once it sticks under the status bar it gets a full-width glass backing */}
        <div aria-hidden="true" className="h-px" ref={sentinelRef} />
        <div className="sticky top-0 z-30 flex flex-col gap-3 pt-2 pb-3 lg:static lg:pt-0 lg:pb-4">
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 border-b border-black/[0.05] bg-grouped/80 backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-300 lg:hidden",
              stuck ? "opacity-100" : "opacity-0",
            )}
          />
          <form
            className="flex items-center gap-2.5"
            onSubmit={(event) => {
              event.preventDefault()
              searchRef.current?.blur()
              setFilters({ ...filters, q: query })
            }}
            role="search"
          >
            <label className="flex h-[50px] min-w-0 flex-1 items-center gap-2.5 rounded-[16px] bg-white px-4 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] transition-shadow duration-300 focus-within:shadow-[inset_0_0_0_1.5px_var(--ios-blue)]">
              <Search aria-hidden="true" className="size-5 shrink-0 text-label-tertiary" strokeWidth={1.9} />
              <span className="sr-only">جستجو در عنوان شغل یا نام شرکت</span>
              <input
                className="min-w-0 flex-1 bg-transparent text-[15px] font-normal text-label caret-ios-blue outline-none placeholder:text-label-quaternary [&::-webkit-search-cancel-button]:hidden"
                enterKeyHint="search"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="عنوان شغل یا نام شرکت…"
                ref={searchRef}
                type="search"
                value={query}
              />
              {query ? (
                <button
                  aria-label="پاک کردن جستجو"
                  className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-label-faint text-white animate-in fade-in-0 zoom-in-75"
                  onClick={() => {
                    setQuery("")
                    setFilters({ ...filters, q: "" })
                  }}
                  type="button"
                >
                  <X aria-hidden="true" className="size-[11px]" strokeWidth={3} />
                </button>
              ) : (
                <kbd className="hidden h-6 items-center rounded-md border border-hairline px-1.5 font-sans text-[11px] text-label-quaternary lg:inline-flex">
                  /
                </kbd>
              )}
            </label>
            <button
              aria-label={activeCount ? `فیلترها (${faDigits(activeCount)} فعال)` : "فیلترها"}
              className={cn(
                "ios-press relative inline-flex size-[50px] shrink-0 items-center justify-center rounded-[18px] outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-ios-blue/25 lg:w-auto lg:gap-2 lg:px-4",
                activeCount
                  ? "bg-tint-blue text-ios-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]"
                  : "bg-white text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-[#fafafc]",
              )}
              onClick={() => setSheetOpen(true)}
              type="button"
            >
              <SlidersHorizontal aria-hidden="true" className="size-5" strokeWidth={1.9} />
              <span className="hidden text-[14px] font-medium lg:inline">فیلترها</span>
              {activeCount ? (
                <span className="absolute -top-1 -left-1 inline-flex size-5 items-center justify-center rounded-full border-2 border-grouped bg-ios-blue text-[10px] font-semibold text-white animate-in zoom-in-50 lg:static lg:border-0">
                  {faDigits(activeCount)}
                </span>
              ) : null}
            </button>
          </form>

          <div
            aria-label="فیلترهای سریع"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)] [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 lg:[mask-image:none] [&::-webkit-scrollbar]:hidden"
            role="toolbar"
          >
            <CityChip onChange={(city) => setFilters({ ...filters, city })} value={filters.city} />
            {(
              [
                ["remote", "دورکاری", filters.remote],
                ["full_time", "تمام‌وقت", filters.types.includes("full_time")],
                ["part_time", "پاره‌وقت", filters.types.includes("part_time")],
                ["internship", "کارآموزی", filters.types.includes("internship")],
                ["today", "۲۴ ساعت اخیر", filters.posted === "1"],
              ] as const
            ).map(([key, label, on]) => (
              <Chip key={key} onClick={() => quickToggle(key)} selected={on}>
                {label}
              </Chip>
            ))}
            {capabilities.salary ? (
              <Chip
                className="gap-1 pe-2.5"
                onClick={() => setSheetOpen(true)}
                selected={Boolean(filters.salaryMin || filters.salaryOnly)}
              >
                {filters.salaryMin ? `حقوق ${faDigits(filters.salaryMin)}+ میلیون` : "حقوق"}
                <ChevronDown aria-hidden="true" className="size-3.5 opacity-60" strokeWidth={2.4} />
              </Chip>
            ) : null}
          </div>
        </div>

        {/* results */}
        <div className="lg:grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start lg:gap-6">
          <section aria-label="نتایج جستجو" className="flex flex-col gap-3">
            <div className="flex h-9 items-center justify-between px-1">
              <p aria-live="polite" className="truncate text-[13px] font-normal text-label-tertiary">
                {loading ? (
                  "در حال جستجو…"
                ) : (
                  <>
                    <span className="font-semibold text-label">{faDigits(results.length)}</span> آگهی
                    {searchKey !== "همه‌ی آگهی‌ها" ? <span className="text-label-quaternary"> · {searchKey}</span> : null}
                  </>
                )}
              </p>
              <div className="flex shrink-0 items-center">
                {canFollowSearch && results.length ? (
                  <button
                    aria-pressed={following}
                    className={cn(
                      "ios-press inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                      following ? "text-ios-blue" : "text-label-secondary hover:bg-black/[0.04]",
                    )}
                    onClick={toggleFollow}
                    type="button"
                  >
                    {following ? (
                      <BellRing aria-hidden="true" className="size-4 animate-in zoom-in-75" strokeWidth={1.9} />
                    ) : (
                      <Bell aria-hidden="true" className="size-4" strokeWidth={1.9} />
                    )}
                    {following ? "دنبال می‌کنی" : "خبرم کن"}
                  </button>
                ) : null}
                <SortMenu
                  onChange={(sort) => setFilters({ ...filters, sort })}
                  salary={capabilities.salary}
                  value={filters.sort}
                />
              </div>
            </div>

            {loading ? Array.from({ length: 5 }, (_, index) => <JobResultSkeleton key={index} />) : null}

            {!loading && error ? (
              <div className="flex flex-col items-center gap-3 rounded-[28px] bg-white px-6 py-10 text-center shadow-ios-card">
                <p className="text-[17px] font-semibold text-label">آگهی‌ها بارگذاری نشد</p>
                <p className="text-[13px] font-normal text-label-tertiary">اتصال اینترنتت رو چک کن و دوباره امتحان کن.</p>
                <IosButton onClick={error.retry} size="sm" variant="tinted">
                  تلاش دوباره
                </IosButton>
              </div>
            ) : null}

            {!loading && !error && results.length === 0 ? (
              <EmptyResults
                countFor={countFor}
                filters={filters}
                onChange={(next) => {
                  setQuery(next.q)
                  setFilters(next)
                }}
                onFollow={canFollowSearch && !following ? toggleFollow : undefined}
              />
            ) : null}

            {!loading && !error
              ? shown.map((job, index) => (
                  <JobResultCard
                    applied={appliedIds.has(job.id)}
                    index={index % PAGE}
                    job={job}
                    key={job.id}
                    onSelect={() => select(job.id)}
                    seen={seen.has(job.id)}
                    selected={Boolean(isDesktop) && job.id === selectedId}
                    showSalary={capabilities.salary}
                  />
                ))
              : null}

            {!loading && results.length > visible ? (
              <IosButton
                className="mt-1 self-center"
                onClick={() => setVisible((count) => count + PAGE)}
                size="md"
                variant="secondary"
              >
                نمایش آگهی‌های بیشتر
                <span className="font-normal text-label-quaternary">({faDigits(results.length - visible)} آگهی دیگه)</span>
              </IosButton>
            ) : null}
            {!loading && results.length > PAGE && results.length <= visible ? (
              <p className="py-2 text-center text-[12px] font-normal text-label-faint">همه‌ی آگهی‌ها رو دیدی</p>
            ) : null}
          </section>

          {/* desktop reading pane */}
          {isDesktop && !loading && results.length ? (
            <aside
              aria-label="جزئیات آگهی"
              className="sticky top-[96px] hidden h-[calc(100dvh-120px)] overflow-y-auto overscroll-contain rounded-[28px] bg-[#f7f7fa] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] [scrollbar-width:thin] lg:block"
              id="job-reading-pane"
            >
              {detail}
            </aside>
          ) : null}
        </div>
      </div>

      {/* phone: full-screen pushed detail */}
      {mobileDetail
        ? createPortal(
            <div
              aria-label="جزئیات آگهی"
              aria-modal="true"
              className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-grouped animate-in slide-in-from-left-full duration-500 ease-ios lg:hidden"
              id="job-mobile-detail"
              role="dialog"
            >
              {detail}
            </div>,
            document.body,
          )
        : null}

      <FilterSheet
        capabilities={capabilities}
        countFor={countFor}
        onApply={(next) => setFilters({ ...next, q: filters.q })}
        onOpenChange={setSheetOpen}
        open={sheetOpen}
        pool={listings}
        value={filters}
      />
    </div>
  )
}
