"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowUpDown,
  Bell,
  BellRing,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pencil,
  Search,
  Sparkles,
  X,
} from "lucide-react"
import { DropdownMenu } from "radix-ui"

import { FormDivider, FormGroup, ToggleRow } from "@/components/ios/form"
import { GlassIconButton, IosButton } from "@/components/ios/ios-button"
import { SegmentedControl } from "@/components/ios/segmented-control"
import { Spinner } from "@/components/ios/sheet"
import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import {
  COMPANY,
  COMPANY_JOBS,
  type CompanyInterview,
  INTERVIEW_STATS,
  INTERVIEWS,
  RATING_CATEGORIES,
  REVIEW_DEPARTMENTS,
  REVIEWS,
  SIMILAR_REMOTE_JOBS,
} from "./company-data"
import { COMPANY_BASE, InterviewStatTiles, useBack } from "./company-overview"
import { FollowSheet, InterviewSheet, OutcomeBadge } from "./company-sheets"
import { type MyReview, useCompanyPreviewStore } from "./company-store"
import {
  Card,
  CompanyMark,
  Dot,
  FloatingAction,
  HelpfulButton,
  JobList,
  PendingReviewCard,
  ReviewCard,
  Stars,
  faRating,
} from "./company-ui"

/* ------------------------------------------------------------------ Shared */

function SubpageHeader({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  const back = useBack()
  return (
    <header className="ios-enter">
      <div className="flex h-11 items-center justify-between gap-3">
        <GlassIconButton label="بازگشت" onClick={back}>
          <ChevronRight strokeWidth={2} />
        </GlassIconButton>
        <span className="flex min-w-0 items-center gap-2">
          <CompanyMark name={COMPANY.name} radius={7} size={26} tone="white" />
          <span className="truncate text-[16px] font-semibold text-label">{COMPANY.name}</span>
        </span>
        <span className="flex size-11 shrink-0 items-center justify-center">{trailing}</span>
      </div>
      <h1 className="mt-3.5 text-[30px] leading-[38px] font-bold tracking-[-0.02em] text-label">{title}</h1>
    </header>
  )
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-40 lg:pb-24">
      <div className="mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[720px] lg:px-8 lg:pt-8">
        {children}
      </div>
    </div>
  )
}

function ChipButton({
  selected,
  onClick,
  children,
  className,
  ...props
}: React.ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "ios-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
        selected
          ? "bg-tint-blue font-medium text-ios-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]"
          : "bg-white font-normal text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-[#fafafc]",
        className,
      )}
      onClick={onClick}
      type="button"
      {...props}
    >
      {children}
    </button>
  )
}

const menuContentClass =
  "z-50 min-w-[200px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-[20px] bg-white/90 p-1.5 shadow-[0_12px_36px_rgb(0_0_0/0.14)] backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:duration-300"
const menuItemClass =
  "flex h-11 cursor-pointer items-center justify-between gap-6 rounded-[14px] px-3.5 text-[15px] font-normal text-label outline-none data-[highlighted]:bg-black/[0.05]"

function PickerMenu<T extends string>({
  value,
  options,
  onChange,
  trigger,
  align = "end",
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  trigger: React.ReactNode
  align?: "start" | "end"
}) {
  return (
    <DropdownMenu.Root dir="rtl">
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} className={menuContentClass} sideOffset={8}>
          <DropdownMenu.RadioGroup onValueChange={(next) => onChange(next as T)} value={value}>
            {options.map((option) => (
              <DropdownMenu.RadioItem className={menuItemClass} key={option.value} value={option.value}>
                {option.label}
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

/* -------------------------------------------------------------------- Jobs */

type JobsFilter = "all" | "tehran" | "karaj" | "remote" | "fresh"
type JobsSort = "newest" | "salary" | "relevant"

const SORT_OPTIONS: { value: JobsSort; label: string }[] = [
  { value: "newest", label: "جدیدترین" },
  { value: "salary", label: "بیشترین حقوق" },
  { value: "relevant", label: "مرتبط‌ترین" },
]

export function CompanyJobsView({ initialFilter }: { initialFilter: string | null }) {
  const following = useCompanyPreviewStore((state) => state.following)
  const alerts = useCompanyPreviewStore((state) => state.alerts)
  const setAlert = useCompanyPreviewStore((state) => state.setAlert)
  const [followOpen, setFollowOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<JobsFilter>(
    initialFilter === "tehran" || initialFilter === "karaj" || initialFilter === "remote" || initialFilter === "fresh"
      ? initialFilter
      : "all",
  )
  const [sort, setSort] = useState<JobsSort>("newest")

  const filters: { value: JobsFilter; label: string; count?: number }[] = [
    { value: "all", label: "همه" },
    { value: "tehran", label: "تهران", count: COMPANY_JOBS.filter((job) => job.city === "تهران").length },
    { value: "karaj", label: "کرج", count: COMPANY_JOBS.filter((job) => job.city === "کرج").length },
    { value: "remote", label: "دورکاری" },
    { value: "fresh", label: "بدون سابقه", count: COMPANY_JOBS.filter((job) => job.noExperience).length },
  ]

  const results = useMemo(() => {
    const term = query.trim()
    const list = COMPANY_JOBS.filter((job) => {
      if (filter === "tehran" && job.city !== "تهران") return false
      if (filter === "karaj" && job.city !== "کرج") return false
      if (filter === "remote" && !job.remote) return false
      if (filter === "fresh" && !job.noExperience) return false
      return term ? job.title.includes(term) || job.area.includes(term) : true
    })
    if (sort === "salary") return [...list].sort((a, b) => b.salary[1] - a.salary[1])
    if (sort === "relevant") return [...list].sort((a, b) => Number(Boolean(b.match)) - Number(Boolean(a.match)))
    return list
  }, [filter, query, sort])

  const matching = results.filter((job) => job.match)
  const others = results.filter((job) => !job.match)
  const filterLabel = filters.find((item) => item.value === filter)?.label ?? ""
  const alertKey = `jobs-${filter}`
  const alertOn = Boolean(alerts[alertKey])

  return (
    <Screen>
      <SubpageHeader
        title="فرصت‌های شغلی"
        trailing={
          <GlassIconButton
            className={following ? "text-ios-blue" : undefined}
            label={following ? "تنظیمات دنبال کردن" : "دنبال کردن شرکت"}
            onClick={() => setFollowOpen(true)}
          >
            {following ? <BellRing strokeWidth={1.9} /> : <Bell strokeWidth={1.9} />}
          </GlassIconButton>
        }
      />

      <label className="mt-3.5 flex h-11 items-center gap-2 rounded-full bg-ios-fill px-4 focus-within:ring-2 focus-within:ring-ios-blue/30">
        <Search aria-hidden="true" className="size-[18px] shrink-0 text-label-quaternary" strokeWidth={2} />
        <span className="sr-only">جستجو</span>
        <input
          className="min-w-0 flex-1 bg-transparent text-[16px] font-normal text-label caret-ios-blue outline-none placeholder:text-label-quaternary"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`جستجو در ${faDigits(COMPANY_JOBS.length)} آگهی ${COMPANY.shortName}`}
          type="search"
          value={query}
        />
        {query ? (
          <button
            aria-label="پاک کردن جستجو"
            className="ios-press inline-flex size-6 items-center justify-center rounded-full bg-label-faint text-white"
            onClick={() => setQuery("")}
            type="button"
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={2.6} />
          </button>
        ) : null}
      </label>

      <div className="-mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none] lg:mx-0 lg:px-0">
        {filters.map((item) => (
          <ChipButton key={item.value} onClick={() => setFilter(item.value)} selected={filter === item.value}>
            {item.label}
            {item.count ? (
              <span className={filter === item.value ? "text-ios-blue" : "text-label-tertiary"}>{faDigits(item.count)}</span>
            ) : null}
          </ChipButton>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="ios-enter mt-5 flex flex-col gap-3">
          <Card className="flex flex-col items-center px-6 pt-7 pb-6 text-center">
            <img alt="" className="h-[71px] w-[76px]" height={71} src="/figma/company/laptop-3d.svg" width={76} />
            <p className="mt-2.5 text-[17px] leading-[26px] font-semibold text-label">
              {query.trim() ? `برای «${query.trim()}» آگهی‌ای پیدا نشد` : `${COMPANY.shortName} فعلاً آگهی ${filterLabel} نداره`}
            </p>
            <p className="mt-2 text-[14px] leading-[23px] font-normal text-label-tertiary">
              {query.trim()
                ? "یه کلمه‌ی کلی‌تر امتحان کن یا فیلترها رو بردار."
                : `هر وقت آگهی ${filterLabel} منتشر کنه، اولین نفر خبرت می‌کنیم.`}
            </p>
            <div className="mt-5 flex w-full gap-2.5">
              {query.trim() ? null : (
                <IosButton
                  className="flex-1 text-[15px]"
                  disabled={alertOn}
                  onClick={() => {
                    setAlert(alertKey)
                    showToast("خبرت می‌کنیم", "success", {
                      description: `اولین آگهی ${filterLabel} ${COMPANY.shortName} رو بهت می‌گیم`,
                    })
                  }}
                  variant="gray"
                >
                  {alertOn ? <Check aria-hidden="true" strokeWidth={2.6} /> : <Bell aria-hidden="true" strokeWidth={2.2} />}
                  {alertOn ? "خبرت می‌کنیم" : "خبرم کن"}
                </IosButton>
              )}
              <IosButton
                className="flex-1 text-[15px]"
                onClick={() => {
                  setFilter("all")
                  setQuery("")
                }}
                variant="plain"
              >
                پاک کردن فیلتر
              </IosButton>
            </div>
          </Card>
          {filter === "remote" && !query.trim() ? (
            <>
              <p className="mt-3 px-1 text-[13px] font-medium text-label-secondary">دورکاری در شرکت‌های مشابه</p>
              <JobList jobs={SIMILAR_REMOTE_JOBS} showCompany />
            </>
          ) : null}
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between px-1">
            <span className="text-[13px] font-normal text-label-tertiary">{faDigits(results.length)} آگهی</span>
            <PickerMenu
              value={sort}
              onChange={setSort}
              options={SORT_OPTIONS}
              trigger={
                <button
                  className="ios-press inline-flex h-9 items-center gap-1 rounded-full text-[13px] font-normal text-ios-blue outline-none hover:opacity-70"
                  type="button"
                >
                  <ArrowUpDown aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
                  {SORT_OPTIONS.find((option) => option.value === sort)?.label}
                  <ChevronDown aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
                </button>
              }
            />
          </div>
          {matching.length > 0 && others.length > 0 && sort !== "salary" ? (
            <div className="ios-stagger mt-2 flex flex-col gap-3">
              <p className="flex items-center gap-1.5 px-1 pt-1 text-[13px] font-medium text-label-secondary">
                <Sparkles aria-hidden="true" className="size-3.5 text-ios-blue" strokeWidth={2.2} />
                مناسب تو
              </p>
              <JobList jobs={matching} />
              <p className="px-1 pt-3 text-[13px] font-medium text-label-secondary">بقیه‌ی آگهی‌ها</p>
              <JobList jobs={others} />
            </div>
          ) : (
            <JobList className="ios-enter mt-2" jobs={results} />
          )}
        </>
      )}

      <FollowSheet onOpenChange={setFollowOpen} open={followOpen} />
    </Screen>
  )
}

/* ----------------------------------------------------------------- Reviews */

type ReviewAudience = "all" | "current" | "former"
type ReviewSort = "relevant" | "newest" | "helpful"
type RatingFilter = "any" | "5" | "4" | "3"

export function CompanyReviewsView() {
  const router = useRouter()
  const myReview = useCompanyPreviewStore((state) => state.myReview)
  const [audience, setAudience] = useState<ReviewAudience>("all")
  const [sort, setSort] = useState<ReviewSort>("relevant")
  const [rating, setRating] = useState<RatingFilter>("any")
  const [department, setDepartment] = useState<string | null>("sales")

  const list = useMemo(() => {
    const filtered = REVIEWS.filter((review) => {
      if (audience !== "all" && review.relation !== audience) return false
      if (department && review.department !== department) return false
      if (rating !== "any" && review.rating !== Number(rating)) return false
      return true
    })
    if (sort === "helpful") return [...filtered].sort((a, b) => b.helpful - a.helpful)
    return filtered
  }, [audience, department, rating, sort])

  const dept = REVIEW_DEPARTMENTS.find((item) => item.value === department)
  const countLabel = dept ? `${faDigits(dept.count)} نظر از ${dept.label}` : `${faDigits(COMPANY.reviewCount)} نظر`
  const sortLabel = { relevant: "مرتبط‌ترین", newest: "جدیدترین", helpful: "مفیدترین" }[sort]
  const ratingLabel = rating === "any" ? "امتیاز" : `${faDigits(rating)} ستاره`

  return (
    <Screen>
      <SubpageHeader title="نظرات کارکنان" />

      <Card className="mt-3.5 flex items-center justify-between gap-4 px-5 py-4">
        <div className="flex flex-col gap-1.5">
          <Stars size={13} value={COMPANY.rating} />
          <p className="flex items-center gap-1.5 text-[12px] font-normal text-label-tertiary">
            {faDigits(COMPANY.reviewCount)} نظر
            <Dot />
            {faDigits(COMPANY.recommend)}٪ پیشنهاد می‌کنن
          </p>
        </div>
        <span className="text-[40px] leading-none font-semibold tracking-[-0.02em] text-label">{faRating(COMPANY.rating)}</span>
      </Card>

      <SegmentedControl<ReviewAudience>
        className="mt-4"
        label="نویسنده‌ی نظر"
        onValueChange={setAudience}
        options={[
          { value: "all", label: "همه" },
          { value: "current", label: "کارکنان فعلی" },
          { value: "former", label: "کارکنان سابق" },
        ]}
        value={audience}
      />

      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none] lg:mx-0 lg:px-0">
        <PickerMenu
          align="start"
          onChange={setSort}
          options={[
            { value: "relevant", label: "مرتبط‌ترین" },
            { value: "newest", label: "جدیدترین" },
            { value: "helpful", label: "مفیدترین" },
          ]}
          trigger={
            <ChipButton selected={false}>
              {sortLabel}
              <ChevronDown aria-hidden="true" className="size-3.5 text-label-tertiary" strokeWidth={2.2} />
            </ChipButton>
          }
          value={sort}
        />
        <PickerMenu
          align="start"
          onChange={setRating}
          options={[
            { value: "any", label: "همه‌ی امتیازها" },
            { value: "5", label: "۵ ستاره" },
            { value: "4", label: "۴ ستاره" },
            { value: "3", label: "۳ ستاره" },
          ]}
          trigger={
            <ChipButton selected={rating !== "any"}>
              {ratingLabel}
              <ChevronDown aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
            </ChipButton>
          }
          value={rating}
        />
        {REVIEW_DEPARTMENTS.map((item) => (
          <ChipButton
            key={item.value}
            onClick={() => setDepartment((current) => (current === item.value ? null : item.value))}
            selected={department === item.value}
          >
            {item.label}
          </ChipButton>
        ))}
      </div>

      <p className="mt-4 px-1 text-[13px] font-normal text-label-tertiary">{countLabel}</p>

      <div className="ios-stagger mt-2.5 flex flex-col gap-3">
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
        {list.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
        {list.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 px-6 py-8 text-center">
            <p className="text-[16px] font-semibold text-label">نظری با این فیلترها نیست</p>
            <p className="text-[13px] font-normal text-label-tertiary">فیلتر امتیاز یا واحد رو بردار تا نظرهای بیشتری ببینی.</p>
            <IosButton
              className="mt-2"
              onClick={() => {
                setRating("any")
                setDepartment(null)
                setAudience("all")
              }}
              size="sm"
              variant="tinted"
            >
              پاک کردن فیلترها
            </IosButton>
          </Card>
        ) : null}
      </div>

      <FloatingAction href={`${COMPANY_BASE}?view=write`}>
        <Pencil aria-hidden="true" className="size-[18px]" strokeWidth={2} />
        {myReview ? "ویرایش نظرت" : "نوشتن نظر"}
      </FloatingAction>
    </Screen>
  )
}

/* ------------------------------------------------------------ Write review */

const ROLE_OPTIONS = ["کارشناس فروش", "کارشناس فروش سازمانی", "مهندس طراحی مکانیک", "تکنسین تولید", "اپراتور خط تولید", "حسابدار"]
const DEPARTMENT_OPTIONS = ["فروش", "تولید", "مهندسی", "مالی", "منابع انسانی"]
const YEARS_OPTIONS = ["کمتر از ۱ سال", "۱ تا ۳ سال", "۳ تا ۵ سال", "بیشتر از ۵ سال"]
const RATING_WORDS = ["", "خیلی بد", "ضعیف", "متوسط", "خوب", "عالی"]
const CONS_MIN = 30

function StarPicker({
  value,
  onChange,
  size,
  label,
}: {
  value: number
  onChange: (value: number) => void
  size: number
  label: string
}) {
  return (
    <div aria-label={label} className="flex items-center" dir="rtl" role="radiogroup">
      {[1, 2, 3, 4, 5].map((index) => (
        <button
          aria-checked={value === index}
          aria-label={`${faDigits(index)} ستاره`}
          className="ios-press inline-flex items-center justify-center outline-none focus-visible:rounded-full focus-visible:ring-2 focus-visible:ring-ios-blue/40"
          key={index}
          onClick={() => onChange(index)}
          role="radio"
          style={{ width: size + 12, height: Math.max(44, size + 8) }}
          type="button"
        >
          <svg
            aria-hidden="true"
            className={cn(
              "transition-[color,transform] duration-300 ease-ios-spring",
              index <= value ? "scale-100 text-[#ff9f0a]" : "scale-95 text-[#e5e5ea]",
            )}
            fill="currentColor"
            height={size}
            viewBox="0 0 24 24"
            width={size}
          >
            <path d="M12 2.6l2.83 5.9 6.47.8-4.77 4.47 1.2 6.4L12 17.06 6.27 20.17l1.2-6.4L2.7 9.3l6.47-.8L12 2.6z" />
          </svg>
        </button>
      ))}
    </div>
  )
}

function ValueMenuRow({
  title,
  value,
  options,
  onChange,
}: {
  title: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <PickerMenu
      onChange={onChange}
      options={options.map((option) => ({ value: option, label: option }))}
      trigger={
        <button
          className="relative flex w-full items-center justify-between gap-3 py-[13px] text-start outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:transition-colors hover:before:bg-black/[0.02] active:before:bg-black/[0.05] focus-visible:before:bg-ios-blue/[0.06]"
          type="button"
        >
          <span className="text-[15px] font-normal text-label">{title}</span>
          <span className={cn("flex items-center gap-1 text-[15px] font-normal", value ? "text-ios-blue" : "text-label-faint")}>
            {value || "انتخاب کن"}
            <ChevronLeft aria-hidden="true" className="size-4 text-label-faint" strokeWidth={2.2} />
          </span>
        </button>
      }
      value={value}
    />
  )
}

function Field({
  label,
  value,
  onChange,
  maxLength,
  placeholder,
  multiline,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  maxLength: number
  placeholder: string
  multiline?: boolean
  hint?: string
}) {
  const shared =
    "block w-full resize-none bg-transparent text-[15px] leading-[26px] font-normal text-label caret-ios-blue outline-none placeholder:text-[#c7c7cc]"
  return (
    <label className="flex flex-col gap-1.5 py-3">
      <span className="text-[12px] font-normal text-label-quaternary">{label}</span>
      {multiline ? (
        <textarea
          className={cn(shared, "min-h-[52px] [field-sizing:content]")}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          value={value}
        />
      ) : (
        <input
          className={shared}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          value={value}
        />
      )}
      <span className="flex items-center justify-between text-[11px] font-normal">
        <span className="text-label-faint">{hint}</span>
        <span className="text-label-faint">
          {faDigits(value.length)} / {faDigits(maxLength)}
        </span>
      </span>
    </label>
  )
}

export function WriteReviewView() {
  const router = useRouter()
  const back = useBack()
  const existing = useCompanyPreviewStore((state) => state.myReview)
  const submitReview = useCompanyPreviewStore((state) => state.submitReview)
  const [relation, setRelation] = useState<MyReview["relation"]>(existing?.relation ?? "current")
  const [role, setRole] = useState(existing?.role ?? "")
  const [department, setDepartment] = useState("")
  const [years, setYears] = useState(existing?.years ?? "")
  const [overall, setOverall] = useState(existing?.rating ?? 0)
  const [categories, setCategories] = useState<Record<string, number>>({})
  const [title, setTitle] = useState(existing?.title ?? "")
  const [pros, setPros] = useState(existing?.pros ?? "")
  const [cons, setCons] = useState(existing?.cons ?? "")
  const [recommend, setRecommend] = useState(true)
  const [sending, setSending] = useState(false)

  const missingCategory = RATING_CATEGORIES.find((category) => !categories[category.key])
  const missing: string[] = []
  if (!role || !years) missing.push("عنوان شغلی و مدت همکاری")
  if (!overall || missingCategory) missing.push("همه‌ی امتیازها")
  if (title.trim().length < 5) missing.push("عنوان")
  if (cons.trim().length < CONS_MIN) missing.push("«نقاط ضعف»")
  const valid = missing.length === 0

  const submit = () => {
    if (!valid || sending) return
    setSending(true)
    window.setTimeout(() => {
      submitReview({ relation, role, years, rating: overall, title: title.trim(), pros: pros.trim(), cons: cons.trim() })
      showToast("ممنون! نظرت ثبت شد", "success", { description: "بعد از بررسی، بدون نام منتشر می‌شه" })
      router.replace(`${COMPANY_BASE}?view=reviews`)
    }, 900)
  }

  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-40 lg:pb-24">
      <div className="mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:max-w-[620px] lg:px-8 lg:pt-8">
        <div className="ios-enter flex h-11 items-center justify-between gap-3">
          <GlassIconButton label="بستن" onClick={back}>
            <X strokeWidth={2} />
          </GlassIconButton>
          <h1 className="truncate text-[17px] font-semibold text-label">نظر درباره‌ی {COMPANY.shortName}</h1>
          <button
            aria-label="ثبت نظر"
            className={cn(
              "ios-press inline-flex size-11 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-ios-blue/30",
              valid ? "bg-ios-blue text-white" : "bg-ios-fill-strong text-label-faint",
            )}
            disabled={!valid || sending}
            onClick={submit}
            type="button"
          >
            {sending ? (
              <Spinner className="size-5 text-white" />
            ) : (
              <Check aria-hidden="true" className="size-5" strokeWidth={2.4} />
            )}
          </button>
        </div>

        <div className="ios-stagger mt-5 flex flex-col gap-6">
          <p className="flex items-start gap-2.5 rounded-[16px] bg-tint-blue px-4 py-3 text-[13px] leading-[22px] font-normal text-[#0062cc]">
            <Lock aria-hidden="true" className="mt-[3px] size-4 shrink-0" strokeWidth={2} />
            نظرت بدون نام منتشر می‌شه؛ فقط عنوان شغلی و مدت همکاری دیده می‌شه.
          </p>

          <div className="flex flex-col gap-[7px]">
            <p className="px-1 text-[13px] font-normal text-label-tertiary">رابطه‌ت با {COMPANY.shortName}</p>
            <SegmentedControl<MyReview["relation"]>
              label="رابطه با شرکت"
              onValueChange={setRelation}
              options={[
                { value: "current", label: "کارمند فعلی" },
                { value: "former", label: "کارمند سابق" },
                { value: "intern", label: "کارآموز" },
              ]}
              value={relation}
            />
          </div>

          <FormGroup>
            <ValueMenuRow onChange={setRole} options={ROLE_OPTIONS} title="عنوان شغلی" value={role} />
            <FormDivider />
            <ValueMenuRow onChange={setDepartment} options={DEPARTMENT_OPTIONS} title="واحد" value={department} />
            <FormDivider />
            <ValueMenuRow onChange={setYears} options={YEARS_OPTIONS} title="مدت همکاری" value={years} />
          </FormGroup>

          <FormGroup
            footer={missingCategory && overall ? `امتیاز «${missingCategory.label}» رو هنوز ندادی` : undefined}
            title="امتیاز تو"
          >
            <div className="flex flex-col items-center pt-3 pb-2">
              <p className="text-[12px] font-normal text-label-quaternary">امتیاز کلی</p>
              <StarPicker label="امتیاز کلی" onChange={setOverall} size={34} value={overall} />
              <p className={cn("h-6 text-[15px] font-semibold", overall ? "text-label" : "text-transparent")}>
                {RATING_WORDS[overall] || "—"}
              </p>
            </div>
            {RATING_CATEGORIES.map((category) => (
              <div key={category.key}>
                <FormDivider />
                <div className="flex items-center justify-between gap-3 py-0.5">
                  <span
                    className={cn("text-[15px] font-normal", categories[category.key] ? "text-label" : "text-label-tertiary")}
                  >
                    {category.label}
                  </span>
                  <StarPicker
                    label={category.label}
                    onChange={(value) => setCategories((current) => ({ ...current, [category.key]: value }))}
                    size={20}
                    value={categories[category.key] ?? 0}
                  />
                </div>
              </div>
            ))}
          </FormGroup>

          <FormGroup title="تجربه‌ت رو بنویس">
            <Field label="عنوان" maxLength={80} onChange={setTitle} placeholder="خلاصه‌ی تجربه‌ت در یک جمله" value={title} />
            <FormDivider />
            <Field label="نقاط قوت" maxLength={500} multiline onChange={setPros} placeholder="چی اینجا خوبه؟" value={pros} />
            <FormDivider />
            <Field
              hint={cons.trim().length < CONS_MIN ? `حداقل ${faDigits(CONS_MIN)} حرف` : undefined}
              label="نقاط ضعف"
              maxLength={500}
              multiline
              onChange={setCons}
              placeholder="چه چیزی می‌تونست بهتر باشه؟"
              value={cons}
            />
          </FormGroup>

          <FormGroup>
            <ToggleRow
              checked={recommend}
              onCheckedChange={setRecommend}
              title={`${COMPANY.shortName} رو به دوستم پیشنهاد می‌کنم`}
            />
          </FormGroup>

          <div className="flex flex-col items-center gap-3">
            <IosButton aria-busy={sending} className="w-full" disabled={!valid || sending} onClick={submit} size="lg">
              {sending ? <Spinner className="size-5 text-white" /> : existing ? "ذخیره‌ی تغییرات" : "ثبت نظر"}
            </IosButton>
            {valid ? (
              <p className="text-[12px] font-normal text-label-quaternary">قبل از انتشار بررسی می‌شه، معمولاً تا ۲۴ ساعت</p>
            ) : (
              <p className="text-center text-[12px] font-normal text-label-quaternary">برای ثبت، {missing.join("، ")} لازمه</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- Interviews */

type InterviewFilter = "all" | "offer" | "other"

function DifficultyDots({ value }: { value: number }) {
  return (
    <span aria-label={`سختی ${faDigits(value)} از ۵`} className="flex items-center gap-[3px]" role="img">
      {[1, 2, 3, 4, 5].map((index) => (
        <span className={cn("size-[7px] rounded-full", index <= value ? "bg-ios-blue" : "bg-[#e5e5ea]")} key={index} />
      ))}
    </span>
  )
}

function InterviewCard({ interview, onOpen }: { interview: CompanyInterview; onOpen: () => void }) {
  return (
    <Card className="relative flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            className="text-start text-[16px] leading-6 font-semibold text-label outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:ring-2 focus-visible:after:ring-ios-blue/40"
            onClick={onOpen}
            type="button"
          >
            {interview.role}
          </button>
          <p className="text-[12px] font-normal text-label-quaternary">{interview.date}</p>
        </div>
        <OutcomeBadge outcome={interview.outcome} />
      </div>
      <div className="flex items-center gap-2 text-[12px] font-normal text-label-tertiary">
        <span>سختی</span>
        <DifficultyDots value={interview.difficulty} />
        <Dot />
        <span>{interview.duration}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {interview.tags.map((tag) => (
          <span
            className="inline-flex h-7 items-center rounded-[9px] bg-grouped px-2.5 text-[12px] font-normal text-label-secondary"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>
      <p className="line-clamp-3 text-[14px] leading-6 font-normal text-label-secondary">{interview.text}</p>
      <div className="relative z-10 flex items-center justify-between">
        <HelpfulButton count={0} id={`iv-${interview.id}`} />
        <button
          className="ios-press inline-flex h-8 items-center gap-0.5 rounded-full text-[13px] font-normal text-ios-blue outline-none hover:opacity-70"
          onClick={onOpen}
          type="button"
        >
          {faDigits(interview.questions.length)} سؤال مصاحبه
          <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
        </button>
      </div>
    </Card>
  )
}

export function CompanyInterviewsView() {
  const [filter, setFilter] = useState<InterviewFilter>("all")
  const [selected, setSelected] = useState<CompanyInterview | null>(null)
  const [open, setOpen] = useState(false)
  const list = INTERVIEWS.filter((item) =>
    filter === "all" ? true : filter === "offer" ? item.outcome === "offer" : item.outcome !== "offer",
  )

  return (
    <Screen>
      <SubpageHeader title="تجربه‌ی مصاحبه" />
      <InterviewStatTiles className="mt-3.5" onGray />
      <SegmentedControl<InterviewFilter>
        className="mt-4"
        label="نتیجه‌ی مصاحبه"
        onValueChange={setFilter}
        options={[
          { value: "all", label: `همه ${faDigits(INTERVIEW_STATS.total)}` },
          { value: "offer", label: `پیشنهاد گرفتن ${faDigits(INTERVIEW_STATS.offers)}` },
          { value: "other", label: `رد یا بی‌جواب ${faDigits(INTERVIEW_STATS.rejected)}` },
        ]}
        value={filter}
      />
      <div className="ios-stagger mt-4 flex flex-col gap-3">
        {list.map((interview) => (
          <InterviewCard
            interview={interview}
            key={interview.id}
            onOpen={() => {
              setSelected(interview)
              setOpen(true)
            }}
          />
        ))}
      </div>

      <FloatingAction
        onClick={() =>
          showToast("فرم ثبت تجربه‌ی مصاحبه به‌زودی", "default", { description: "فعلاً می‌تونی از بخش نظرات تجربه‌ت رو بنویسی" })
        }
      >
        <Pencil aria-hidden="true" className="size-[18px]" strokeWidth={2} />
        ثبت تجربه‌ی مصاحبه
      </FloatingAction>

      <InterviewSheet interview={selected} onOpenChange={setOpen} open={open} />
    </Screen>
  )
}
