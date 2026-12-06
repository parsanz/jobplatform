"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { Bookmark, Check, Clock, MapPin, Users, Zap } from "lucide-react"

import { CompanyBadge } from "@/components/seeker/home/job-cards"
import { faDigits, faRelativeTime } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { useSavedJobsStore } from "@/stores/saved-jobs-store"
import { showToast } from "@/stores/toast-store"

import { TYPE_LABELS, isRemote, salaryText } from "./filters"
import type { JobListing } from "./types"

export function SaveToggle({ job, size = "md", className }: { job: JobListing; size?: "md" | "lg"; className?: string }) {
  const saved = useSavedJobsStore((state) => Boolean(state.jobs[job.id]))
  const toggle = useSavedJobsStore((state) => state.toggleSaved)
  return (
    <button
      aria-label={saved ? "حذف از ذخیره‌شده‌ها" : "ذخیره‌ی آگهی"}
      aria-pressed={saved}
      className={cn(
        "ios-press relative z-10 inline-flex shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
        size === "lg" ? "size-11" : "size-9",
        saved ? "bg-tint-blue text-ios-blue" : "bg-grouped text-label hover:bg-[#ebebf0]",
        className,
      )}
      onClick={(event) => {
        event.stopPropagation()
        toggle(job.card)
        showToast(saved ? "از ذخیره‌شده‌ها حذف شد" : "آگهی ذخیره شد", "success", {
          description: saved ? undefined : job.title,
          action: saved ? undefined : { label: "برگردون", onClick: () => toggle(job.card) },
        })
      }}
      type="button"
    >
      <Bookmark
        aria-hidden="true"
        className={cn(
          "transition-[fill,scale] duration-300 ease-ios-spring",
          size === "lg" ? "size-5" : "size-[18px]",
          saved && "scale-110 fill-current",
        )}
        strokeWidth={1.9}
      />
    </button>
  )
}

export function Tag({
  tone = "gray",
  children,
}: {
  tone?: "gray" | "green" | "blue" | "red" | "faint"
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[10px] px-2.5 py-[5px] text-[11px] font-medium whitespace-nowrap",
        tone === "gray" && "bg-grouped text-label-secondary",
        tone === "faint" && "bg-grouped text-label-quaternary",
        tone === "green" && "bg-tint-green text-[#248a3d]",
        tone === "blue" && "bg-tint-blue text-ios-blue-deep",
        tone === "red" && "bg-tint-red text-[#d70015]",
      )}
    >
      {children}
    </span>
  )
}

type CardProps = {
  job: JobListing
  selected: boolean
  seen: boolean
  applied: boolean
  showSalary: boolean
  index: number
  onSelect: () => void
}

/** A result in the jobs list: everything needed to decide "open or skip" in one glance. */
export function JobResultCard({ job, selected, seen, applied, showSalary, index, onSelect }: CardProps) {
  const salary = salaryText(job.salary)
  const remote = isRemote(job)
  const city = remote && /دورکاری/.test(job.location) ? null : job.location

  return (
    <article
      aria-current={selected ? "true" : undefined}
      className={cn(
        "group relative flex flex-col gap-3 rounded-[22px] bg-white p-4 outline-none",
        "transition-[box-shadow,transform,background-color] duration-500 ease-ios animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both",
        "has-[button[data-card]:active]:scale-[0.985] has-[button[data-card]:focus-visible]:ring-4 has-[button[data-card]:focus-visible]:ring-ios-blue/25",
        selected
          ? "shadow-[0_0_0_2px_var(--ios-blue)]"
          : "shadow-ios-card",
      )}
      style={{
        animationDelay: `${Math.min(index, 8) * 40}ms`,
        animationDuration: "450ms",
      }}
    >
      <div className="flex items-start gap-3">
        <CompanyBadge name={job.company} radius={14} size={48} />
        <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
          {/* the title button stretches over the card; the save button sits above it */}
          <button
            className={cn(
              "line-clamp-2 text-start text-[15px] leading-6 font-semibold outline-none after:absolute after:inset-0 after:rounded-[22px]",
              seen && !selected ? "text-label-secondary" : "text-label",
            )}
            data-card=""
            onClick={onSelect}
            type="button"
          >
            {job.title}
          </button>
          <p className="flex items-center gap-1 text-[12px] font-normal text-label-quaternary">
            <span className="truncate">{job.company}</span>
            {job.verified ? <img alt="تأییدشده" className="size-3.5 shrink-0" src="/figma/home/verified.svg" /> : null}
          </p>
        </div>
        <SaveToggle job={job} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {job.urgent ? (
          <Tag tone="red">
            <Zap aria-hidden="true" className="size-3 fill-current" strokeWidth={0} />
            فوری
          </Tag>
        ) : null}
        {showSalary ? salary ? <Tag tone="green">{salary}</Tag> : <Tag tone="faint">حقوق توافقی</Tag> : null}
        {job.employmentType ? <Tag>{TYPE_LABELS[job.employmentType]}</Tag> : null}
        {remote ? <Tag tone="blue">دورکاری</Tag> : null}
        {city ? (
          <Tag>
            <MapPin aria-hidden="true" className="size-3" strokeWidth={1.8} />
            {city}
          </Tag>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#f1f2f4] pt-3 text-[11px] font-normal text-label-quaternary">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            {job.publishedAt ? faRelativeTime(job.publishedAt) : "به‌تازگی"}
          </span>
          {job.applicants !== undefined ? (
            <span className="inline-flex items-center gap-1 max-sm:hidden">
              <Users aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
              {job.applicants < 10 ? "کمتر از ۱۰ متقاضی" : `${faDigits(job.applicants)} متقاضی`}
            </span>
          ) : null}
          {seen && !applied && !selected ? <span className="text-label-faint">· دیدی</span> : null}
        </span>
        {applied ? (
          <span className="inline-flex items-center gap-1 font-medium text-[#248a3d]">
            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.6} />
            درخواست دادی
          </span>
        ) : job.match ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-[#248a3d]">
            <MatchDot value={job.match} />
            {faDigits(job.match)}٪ تطابق
          </span>
        ) : job.responsive ? (
          <span className="font-medium text-ios-blue-deep">کارفرمای پاسخگو</span>
        ) : null}
      </div>
    </article>
  )
}

/** Tiny ring that fills with the match percentage. */
export function MatchDot({ value, size = 14 }: { value: number; size?: number }) {
  const radius = size / 2 - 2
  const circumference = 2 * Math.PI * radius
  return (
    <svg aria-hidden="true" className="-rotate-90" height={size} width={size}>
      <circle cx={size / 2} cy={size / 2} fill="none" r={radius} stroke="#d8f3df" strokeWidth={2.5} />
      <circle
        cx={size / 2}
        cy={size / 2}
        fill="none"
        r={radius}
        stroke="#34c759"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - value / 100)}
        strokeLinecap="round"
        strokeWidth={2.5}
      />
    </svg>
  )
}

export function JobResultSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-[22px] bg-white p-4 shadow-ios-card">
      <div className="flex items-start gap-3">
        <span className="ios-skeleton size-12 rounded-[14px]" />
        <span className="flex flex-1 flex-col gap-2 pt-1">
          <span className="ios-skeleton h-4 w-3/5 rounded-md" />
          <span className="ios-skeleton h-3 w-2/5 rounded-md" />
        </span>
      </div>
      <div className="flex gap-1.5">
        <span className="ios-skeleton h-6 w-24 rounded-[10px]" />
        <span className="ios-skeleton h-6 w-16 rounded-[10px]" />
        <span className="ios-skeleton h-6 w-14 rounded-[10px]" />
      </div>
      <span className="ios-skeleton h-3 w-1/3 rounded-md" />
    </div>
  )
}
