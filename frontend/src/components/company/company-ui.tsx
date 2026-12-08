"use client"

import Link from "next/link"
import { Bookmark, Check, ChevronLeft, Clock, Minus, Pencil, Plus, Star, ThumbsUp } from "lucide-react"

import { faDigits } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { JOB_BASE } from "@/components/job/job-data"

import type { CompanyJob, CompanyReview } from "./company-data"
import { useCompanyPreviewStore } from "./company-store"

/** "4.8" → "۴٫۸" */
export function faRating(value: number) {
  return faDigits(value.toFixed(1)).replace(".", "٫")
}

export function salaryText([min, max]: readonly [number, number]) {
  return `${faDigits(min)} تا ${faDigits(max)} میلیون`
}

/** Fictional company mark: the first letter on a quiet tile (no real logos). */
export function CompanyMark({
  name,
  size = 36,
  radius,
  tone = "gray",
  className,
}: {
  name: string
  size?: number
  radius?: number
  tone?: "gray" | "white"
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold",
        tone === "white"
          ? "border border-black/[0.06] bg-white text-ios-blue shadow-[0_1px_3px_rgb(0_0_0/0.06)]"
          : "bg-[#f0f1f5] text-label-tertiary",
        className,
      )}
      style={{ width: size, height: size, borderRadius: radius ?? Math.round(size * 0.28), fontSize: size * 0.38 }}
    >
      {name
        .replace(/^(گروه|صنایع)\s+/, "")
        .trim()
        .charAt(0)}
    </span>
  )
}

export function Stars({ value, size = 12, className }: { value: number; size?: number; className?: string }) {
  return (
    <span aria-label={`${faRating(value)} از ۵`} className={cn("inline-flex items-center gap-[2px]", className)} role="img">
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          aria-hidden="true"
          className={index <= Math.round(value) ? "fill-[#ff9f0a] text-[#ff9f0a]" : "fill-[#e5e5ea] text-[#e5e5ea]"}
          key={index}
          style={{ width: size, height: size }}
          strokeWidth={0}
        />
      ))}
    </span>
  )
}

export function Card({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("rounded-[22px] bg-white shadow-ios-card", className)} {...props}>
      {children}
    </div>
  )
}

/** Section title at the start, optional blue "see all" link at the end. */
export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: { label: string; href?: string; onClick?: () => void }
}) {
  const actionClasses =
    "ios-press inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full text-[14px] font-normal text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
  return (
    <div className="flex items-end justify-between gap-3 px-1">
      <div className="min-w-0">
        <h2 className="text-[20px] leading-7 font-semibold tracking-[-0.01em] text-label">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-[13px] font-normal text-label-quaternary">{subtitle}</p> : null}
      </div>
      {action ? (
        action.href ? (
          <Link className={actionClasses} href={action.href}>
            {action.label}
            <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </Link>
        ) : (
          <button className={actionClasses} onClick={action.onClick} type="button">
            {action.label}
            <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </button>
        )
      ) : null}
    </div>
  )
}

export function Dot() {
  return (
    <span aria-hidden="true" className="text-label-faint">
      •
    </span>
  )
}

function Badge({ tone, children }: { tone: "blue" | "red" | "gray"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center rounded-[7px] px-2 text-[11px] font-medium",
        tone === "blue" && "bg-tint-blue text-[#0062cc]",
        tone === "red" && "bg-tint-red text-ios-red",
        tone === "gray" && "bg-grouped text-label-tertiary",
      )}
    >
      {children}
    </span>
  )
}

export function SaveJobButton({ id, title }: { id: string; title: string }) {
  const saved = useCompanyPreviewStore((state) => Boolean(state.saved[id]))
  const toggle = useCompanyPreviewStore((state) => state.toggleSaved)
  return (
    <button
      aria-label={saved ? `حذف ${title} از ذخیره‌شده‌ها` : `ذخیره‌ی ${title}`}
      aria-pressed={saved}
      className={cn(
        "ios-press relative inline-flex size-9 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
        "before:absolute before:-inset-1",
        saved ? "bg-tint-blue text-ios-blue" : "bg-grouped text-label hover:bg-[#ebebf0]",
      )}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        const next = toggle(id)
        showToast(next ? "آگهی ذخیره شد" : "از ذخیره‌شده‌ها برداشته شد", next ? "success" : "default", {
          action: next ? undefined : { label: "واگرد", onClick: () => toggle(id) },
        })
      }}
      type="button"
    >
      <Bookmark aria-hidden="true" className={cn("size-[18px]", saved && "fill-current")} strokeWidth={1.9} />
    </button>
  )
}

/** One job inside a white list card: text on the start side, save button on the end side. */
export function JobRow({
  job,
  expired = false,
  showCompany = false,
}: {
  job: CompanyJob
  expired?: boolean
  showCompany?: boolean
}) {
  return (
    <div className="relative flex items-start gap-3 py-3.5">
      {showCompany && job.company ? <CompanyMark name={job.company} radius={10} size={36} /> : null}
      <Link
        className="min-w-0 flex-1 rounded-xl outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ios-blue/40"
        href={JOB_BASE}
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={cn("text-[16px] leading-[23px] font-medium", expired ? "text-label-tertiary" : "text-label")}>
            {job.title}
          </span>
          {expired ? <Badge tone="gray">منقضی‌شده</Badge> : null}
          {!expired && job.match ? <Badge tone="blue">مناسب تو</Badge> : null}
          {!expired && job.urgent ? <Badge tone="red">فوری</Badge> : null}
          {!expired && job.noExperience ? <Badge tone="gray">بدون سابقه</Badge> : null}
        </span>
        <span className="mt-1.5 flex items-center gap-2 text-[13px] font-normal text-label-tertiary">
          {showCompany && job.company ? (
            <>
              <span>{job.type}</span>
              <Dot />
              <span>{job.company}</span>
            </>
          ) : (
            <>
              <span>{job.area}</span>
              <Dot />
              <span>{job.type}</span>
            </>
          )}
        </span>
        <span className="mt-1.5 flex items-center gap-2 text-[12px] font-normal text-label-quaternary">
          {expired ? (
            <span>مهلت تمام شد • {job.posted}</span>
          ) : (
            <>
              <span className="font-medium text-[#248a3d]">{salaryText(job.salary)}</span>
              <Dot />
              <span>{job.posted}</span>
            </>
          )}
        </span>
        {job.applied && !expired ? (
          <span className="mt-2 inline-flex h-6 items-center gap-1 rounded-[7px] bg-tint-green px-2 text-[11px] font-medium text-[#248a3d]">
            <Check aria-hidden="true" className="size-3" strokeWidth={2.6} />
            درخواست دادی
            <Dot />
            دیده شد
          </span>
        ) : null}
      </Link>
      <div className="relative z-10">
        <SaveJobButton id={job.id} title={job.title} />
      </div>
    </div>
  )
}

export function JobList({
  jobs,
  expired,
  showCompany,
  footer,
  className,
}: {
  jobs: CompanyJob[]
  expired?: boolean
  showCompany?: boolean
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <Card className={cn("px-4 py-0.5", expired && "bg-white/70 shadow-none", className)}>
      <ul className="divide-y divide-separator">
        {jobs.map((job) => (
          <li key={job.id}>
            <JobRow expired={expired} job={job} showCompany={showCompany} />
          </li>
        ))}
      </ul>
      {footer ? <div className="border-t border-separator">{footer}</div> : null}
    </Card>
  )
}

export function HelpfulButton({ id, count, label = "مفید بود" }: { id: string; count: number; label?: string }) {
  const voted = useCompanyPreviewStore((state) => Boolean(state.helpful[id]))
  const toggle = useCompanyPreviewStore((state) => state.toggleHelpful)
  return (
    <button
      aria-pressed={voted}
      className={cn(
        "ios-press inline-flex h-8 items-center gap-1.5 rounded-[14px] px-2.5 text-[12px] font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
        voted ? "bg-tint-blue text-ios-blue" : "bg-grouped text-label-secondary hover:bg-[#ebebf0]",
      )}
      onClick={() => toggle(id)}
      type="button"
    >
      <ThumbsUp aria-hidden="true" className={cn("size-3.5", voted && "fill-current")} strokeWidth={2} />
      {label}
      {count > 0 || voted ? <span>{faDigits(count + (voted ? 1 : 0))}</span> : null}
    </button>
  )
}

const RELATION_LABEL = { current: "کارمند فعلی", former: "کارمند سابق", intern: "کارآموز" } as const

export function relationLabel(relation: keyof typeof RELATION_LABEL) {
  return RELATION_LABEL[relation]
}

function ProCon({ kind, children }: { kind: "pro" | "con"; children: React.ReactNode }) {
  const Icon = kind === "pro" ? Plus : Minus
  return (
    <p className="flex items-start gap-2 text-[13px] leading-[21px] font-normal text-label-secondary">
      <span
        aria-label={kind === "pro" ? "نقطه‌ی قوت" : "نقطه‌ی ضعف"}
        className={cn(
          "mt-[1.5px] inline-flex size-[18px] shrink-0 items-center justify-center rounded-[9px]",
          kind === "pro" ? "bg-tint-green text-[#248a3d]" : "bg-[#fff1f0] text-ios-red",
        )}
        role="img"
      >
        <Icon aria-hidden="true" className="size-3" strokeWidth={2.6} />
      </span>
      <span>{children}</span>
    </p>
  )
}

export function ReviewCard({ review }: { review: CompanyReview }) {
  return (
    <Card className="flex flex-col gap-2.5 px-4 pt-4 pb-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[14px] leading-[21px] font-semibold text-label">{review.role}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-normal text-label-quaternary">
            {relationLabel(review.relation)}
            <Dot />
            {review.years}
          </p>
        </div>
        <Stars className="mt-1" value={review.rating} />
      </div>
      <p className="text-[14px] leading-[22px] font-medium text-label">«{review.title}»</p>
      <div className="flex flex-col gap-1.5">
        <ProCon kind="pro">{review.pros}</ProCon>
        <ProCon kind="con">{review.cons}</ProCon>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <HelpfulButton count={review.helpful} id={review.id} />
        <span className="text-[12px] font-normal text-label-quaternary">{review.date}</span>
      </div>
    </Card>
  )
}

/** The user's own just-submitted review, waiting for moderation. */
export function PendingReviewCard({
  role,
  relation,
  years,
  rating,
  title,
  onEdit,
}: {
  role: string
  relation: "current" | "former" | "intern"
  years: string
  rating: number
  title: string
  onEdit: () => void
}) {
  return (
    <Card className="ios-enter flex flex-col gap-2.5 px-4 pt-4 pb-3.5 shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28),0_8px_12px_rgb(0_0_0/0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[14px] leading-[21px] font-semibold text-label">
            نظر تو
            <Dot />
            {role}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-normal text-label-quaternary">
            {relationLabel(relation)}
            <Dot />
            {years}
          </p>
        </div>
        <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-[7px] bg-tint-yellow px-2 text-[11px] font-medium text-[#b25000]">
          <Clock aria-hidden="true" className="size-3" strokeWidth={2.2} />
          در انتظار بررسی
        </span>
      </div>
      <Stars value={rating} />
      <p className="text-[14px] leading-[22px] font-medium text-label">«{title}»</p>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-normal text-label-quaternary">معمولاً تا ۲۴ ساعت منتشر می‌شه</span>
        <button
          className="ios-press inline-flex h-8 items-center gap-1 rounded-full text-[13px] font-medium text-ios-blue outline-none hover:opacity-70"
          onClick={onEdit}
          type="button"
        >
          <Pencil aria-hidden="true" className="size-3.5" strokeWidth={2} />
          ویرایش
        </button>
      </div>
    </Card>
  )
}

/** A floating primary pill above the tab bar (e.g. "write a review"). */
export function FloatingAction({ children, onClick, href }: { children: React.ReactNode; onClick?: () => void; href?: string }) {
  const classes =
    "ios-press pointer-events-auto inline-flex h-[52px] items-center gap-2 rounded-[26px] bg-ios-blue px-7 text-[16px] font-semibold text-white shadow-[0_8px_24px_rgb(0_0_0/0.16),0_1px_3px_rgb(0_0_0/0.08)] outline-none hover:bg-[#0a84ff] focus-visible:ring-4 focus-visible:ring-ios-blue/30"
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom))] z-30 flex justify-center lg:bottom-8">
      {href ? (
        <Link className={classes} href={href}>
          {children}
        </Link>
      ) : (
        <button className={classes} onClick={onClick} type="button">
          {children}
        </button>
      )}
    </div>
  )
}
