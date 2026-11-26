"use client"

/* eslint-disable @next/next/no-img-element -- static design assets */

import { useState } from "react"
import Link from "next/link"
import { Bookmark, Check, ChevronLeft, Clock, MapPin } from "lucide-react"

import { Spinner } from "@/components/ios/sheet"
import { faDigits, faRelativeTime } from "@/lib/format/fa"
import { isUrgentPublished } from "@/lib/jobs/badges"
import { formatEmploymentType } from "@/lib/jobs/format"
import { cn } from "@/lib/utils"
import { useSavedJobsStore } from "@/stores/saved-jobs-store"
import { showToast } from "@/stores/toast-store"

import type { HomeJob } from "./types"

export function CompanyBadge({ name, size = 50, radius = 14 }: { name: string; size?: number; radius?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center border border-hairline bg-gradient-to-br from-white to-[#eef2f8] font-medium text-label-tertiary shadow-[0_1px_3px_rgb(0_0_0/0.05)]"
      style={{ width: size, height: size, borderRadius: radius, fontSize: size * 0.34 }}
    >
      {name.trim().charAt(0)}
    </span>
  )
}

function SaveButton({ job }: { job: HomeJob }) {
  const saved = useSavedJobsStore((state) => Boolean(state.jobs[job.id]))
  const toggle = useSavedJobsStore((state) => state.toggleSaved)
  return (
    <button
      aria-label={saved ? "حذف از ذخیره‌شده‌ها" : "ذخیره‌ی آگهی"}
      aria-pressed={saved}
      className={cn(
        "ios-press inline-flex size-9 shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
        saved ? "bg-tint-blue text-ios-blue" : "bg-grouped text-label"
      )}
      onClick={(event) => {
        event.preventDefault()
        toggle(job.card)
        showToast(saved ? "از ذخیره‌شده‌ها حذف شد" : "آگهی ذخیره شد", "success", {
          description: saved ? undefined : job.title,
        })
      }}
      type="button"
    >
      <Bookmark
        aria-hidden="true"
        className={cn("size-[18px] transition-[fill,scale] duration-300 ease-ios-spring", saved && "scale-110 fill-current")}
        strokeWidth={1.9}
      />
    </button>
  )
}

type ApplyState = "idle" | "sending" | "sent"

function QuickApplyButton({ job, applied, onApply }: { job: HomeJob; applied: boolean; onApply: (job: HomeJob) => Promise<void> }) {
  const [state, setState] = useState<ApplyState>(applied ? "sent" : "idle")
  const current = applied ? "sent" : state

  return (
    <button
      aria-live="polite"
      className={cn(
        "ios-press inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-medium whitespace-nowrap text-white outline-none transition-[background-color,width] duration-500 ease-ios",
        "focus-visible:ring-4 focus-visible:ring-black/15 disabled:pointer-events-none",
        current === "sent" ? "bg-ios-green-deep" : "bg-label hover:bg-[#2c2c2e]"
      )}
      disabled={current !== "idle"}
      onClick={async (event) => {
        event.preventDefault()
        setState("sending")
        try {
          await onApply(job)
          setState("sent")
        } catch {
          setState("idle")
        }
      }}
      type="button"
    >
      {current === "sending" ? <Spinner className="size-4" /> : null}
      {current === "sent" ? <Check aria-hidden="true" className="size-4 animate-in zoom-in-50 duration-300" strokeWidth={2.6} /> : null}
      {current === "sent" ? "ارسال شد" : current === "sending" ? "در حال ارسال" : "درخواست سریع"}
    </button>
  )
}

/** Recommendation card from the Figma carousel. */
export function JobCarouselCard({
  job,
  applied,
  onApply,
}: {
  job: HomeJob
  applied: boolean
  onApply: (job: HomeJob) => Promise<void>
}) {
  const employment = formatEmploymentType(job.employmentType)
  return (
    <article
      className="relative flex w-[286px] shrink-0 snap-start flex-col gap-3.5 rounded-3xl bg-white p-4 shadow-ios-card transition-[transform,box-shadow] duration-500 ease-ios hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgb(0_0_0/0.07)] has-[a:active]:scale-[0.985] has-[a:focus-visible]:ring-4 has-[a:focus-visible]:ring-ios-blue/25 lg:w-auto"
    >
      <div className="flex items-start justify-between">
        <CompanyBadge name={job.company} />
        {job.match ? (
          <span className="rounded-xl bg-tint-green px-[9px] py-[5px] text-[11px] font-medium text-[#248a3d]">
            {faDigits(job.match)}٪ تطابق
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        {/* the title link stretches over the whole card; buttons sit above it */}
        <Link
          className="truncate text-[16px] font-semibold text-label outline-none after:absolute after:inset-0 after:rounded-3xl"
          href={`/jobs/${job.id}`}
        >
          {job.title}
        </Link>
        <p className="flex items-center gap-1 text-[12px] font-normal text-label-quaternary">
          {job.company}
          {job.verified ? <img alt="تأییدشده" className="size-3.5" src="/figma/home/verified.svg" /> : null}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {job.salary ? (
          <span className="rounded-[10px] bg-tint-green px-2.5 py-[5px] text-[11px] font-medium text-[#248a3d]">{job.salary}</span>
        ) : null}
        {employment ? (
          <span className="rounded-[10px] bg-grouped px-2.5 py-[5px] text-[11px] font-medium text-label-secondary">{employment}</span>
        ) : null}
        {job.remote ? (
          <span className="rounded-[10px] bg-grouped px-2.5 py-[5px] text-[11px] font-medium text-label-secondary">دورکاری</span>
        ) : null}
      </div>
      <div aria-hidden="true" className="h-px bg-[#f1f2f4]" />
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-[3px] text-[11px] font-normal text-label-tertiary">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={1.8} />
          <span className="truncate">{job.location || "نامشخص"}</span>
        </span>
        <span className="relative z-10 flex items-center gap-2">
          <QuickApplyButton applied={applied} job={job} onApply={onApply} />
          <SaveButton job={job} />
        </span>
      </div>
    </article>
  )
}

/** Polished card for the "latest jobs" grid. */
export function JobTile({ job, index = 0 }: { job: HomeJob; index?: number }) {
  const employment = formatEmploymentType(job.employmentType)
  const fresh = isUrgentPublished(job.publishedAt)
  return (
    <article
      className="group relative flex flex-col gap-3.5 overflow-hidden rounded-[22px] bg-white p-4 shadow-ios-card transition-[transform,box-shadow] duration-500 ease-ios animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgb(0_0_0/0.07)] has-[a:active]:scale-[0.985] has-[a:focus-visible]:ring-4 has-[a:focus-visible]:ring-ios-blue/25"
      style={{ animationDelay: `${index * 50}ms`, animationDuration: "500ms" }}
    >
      {/* gentle glow that wakes up on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-16 size-44 rounded-full bg-[radial-gradient(circle,rgb(0_122_255/0.10),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
      />
      <div className="flex items-start gap-3">
        <CompanyBadge name={job.company} radius={14} size={48} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            className="truncate text-[15px] font-semibold text-label outline-none after:absolute after:inset-0 after:rounded-[22px]"
            href={`/jobs/${job.id}`}
          >
            {job.title}
          </Link>
          <p className="flex items-center gap-1 truncate text-[12px] font-normal text-label-quaternary">
            <span className="truncate">{job.company}</span>
            {job.verified ? <img alt="تأییدشده" className="size-3.5 shrink-0" src="/figma/home/verified.svg" /> : null}
          </p>
        </div>
        <span className="relative z-10">
          <SaveButton job={job} />
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {fresh ? (
          <span className="inline-flex items-center gap-1 rounded-[10px] bg-tint-blue px-2.5 py-[5px] text-[11px] font-medium text-ios-blue-deep">
            <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-ios-blue" />
            تازه
          </span>
        ) : null}
        {job.salary ? (
          <span className="rounded-[10px] bg-tint-green px-2.5 py-[5px] text-[11px] font-medium text-[#248a3d]">{job.salary}</span>
        ) : null}
        {employment ? (
          <span className="rounded-[10px] bg-grouped px-2.5 py-[5px] text-[11px] font-medium text-label-secondary">{employment}</span>
        ) : null}
        {job.location ? (
          <span className="inline-flex items-center gap-[3px] rounded-[10px] bg-grouped px-2.5 py-[5px] text-[11px] font-medium text-label-secondary">
            <MapPin aria-hidden="true" className="size-3" strokeWidth={1.8} />
            {job.location}
          </span>
        ) : null}
      </div>

      <div className="flex items-center justify-between border-t border-[#f1f2f4] pt-3">
        <span className="inline-flex items-center gap-1 text-[11px] font-normal text-label-quaternary">
          <Clock aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
          {job.publishedAt ? faRelativeTime(job.publishedAt) : "به‌تازگی"}
        </span>
        <span className="inline-flex items-center gap-0.5 text-[12px] font-medium text-ios-blue">
          مشاهده‌ی آگهی
          <ChevronLeft
            aria-hidden="true"
            className="size-4 transition-transform duration-500 ease-ios group-hover:-translate-x-1"
            strokeWidth={2.2}
          />
        </span>
      </div>
    </article>
  )
}

/** Compact row for the "latest jobs" list. */
export function JobListRow({ job }: { job: HomeJob }) {
  return (
    <Link
      className="relative flex items-center justify-between gap-3 py-3 outline-none before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-3.5 before:transition-colors before:duration-200 hover:before:bg-black/[0.02] active:before:bg-black/[0.05] focus-visible:before:bg-ios-blue/[0.06]"
      href={`/jobs/${job.id}`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <CompanyBadge name={job.company} radius={13} size={44} />
        <span className="flex min-w-0 flex-col gap-[3px]">
          <span className="truncate text-[14px] font-medium text-label">{job.title}</span>
          <span className="truncate text-[12px] font-normal text-label-quaternary">
            {job.company}
            {job.location ? ` · ${job.location}` : ""}
          </span>
        </span>
      </span>
      {job.publishedAt ? (
        <span className="shrink-0 text-[11px] font-normal text-label-quaternary">{faRelativeTime(job.publishedAt)}</span>
      ) : null}
    </Link>
  )
}
