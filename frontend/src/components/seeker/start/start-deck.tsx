"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma */

import { Bookmark, ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { faDigits, faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"

import type { Listing } from "./start-listing"
import { CompanyLogo } from "./start-logos"

const A = "/figma/start"
const EXIT_MS = 460
const JOB_PAGE = "/preview/job"

export type DeckOrigin = { x: number; y: number }

const POSTED = ["همین الان", "۱ ساعت پیش", "۳ ساعت پیش", "امروز", "دیروز", "۲ روز پیش"]

/** When an opening was posted (stable per opening). */
export function postedLabel(id: string) {
  return POSTED[seed(id) % POSTED.length]
}

function seed(id: string) {
  let h = 0
  for (const char of id) h = (h * 31 + char.charCodeAt(0)) % 9973
  return h
}

/**
 * The openings of one place as a calm scrolling list, under the same work-icon backdrop as the rest of the app.
 * It grows out of the pin that was tapped (that opening leads the list) and folds back into it, so the map is
 * never lost: back (button, swipe-back or Esc) lands exactly where you were. Each card opens the job page.
 */
export function StartDeck({
  open,
  items,
  startId,
  title,
  subtitle,
  origin,
  seeker,
  onClose,
}: {
  open: boolean
  items: Listing[]
  startId: string | null
  title: string
  subtitle: string
  origin: DeckOrigin | null
  seeker: boolean
  onClose: () => void
}) {
  // Stay on screen while folding away.
  const [present, setPresent] = useState(open)
  const [shown, setShown] = useState(false)
  if (open && !present) setPresent(true)
  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(raf)
    }
    setShown(false)
    const timer = window.setTimeout(() => setPresent(false), EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, open])

  if (!present) return null
  const at = origin ?? { x: typeof window === "undefined" ? 200 : window.innerWidth / 2, y: 400 }

  return (
    <div
      aria-label={title}
      aria-modal="true"
      className="start-deck fixed inset-0 z-[60] bg-grouped"
      data-shown={shown}
      role="dialog"
      style={{ "--deck-x": `${at.x}px`, "--deck-y": `${at.y}px` } as React.CSSProperties}
    >
      <List items={items} key={startId ?? "first"} onClose={onClose} seeker={seeker} startId={startId} subtitle={subtitle} title={title} />
    </div>
  )
}

function List({
  items,
  startId,
  title,
  subtitle,
  seeker,
  onClose,
}: {
  items: Listing[]
  startId: string | null
  title: string
  subtitle: string
  seeker: boolean
  onClose: () => void
}) {
  // The opening that was tapped leads; the rest follow nearest first.
  const ordered = useMemo(() => {
    const first = items.find((item) => item.id === startId)
    return first ? [first, ...items.filter((item) => item !== first)] : items
  }, [items, startId])

  // The top bar gains a glass plate (and the title) once the big title has scrolled under it.
  const [scrolled, setScrolled] = useState(false)

  return (
    <div
      className="deck-body relative h-full overflow-y-auto overscroll-contain"
      onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 72)}
    >
      <ProfileBackdrop animated className="h-[420px]" />

      {/* Always-there way back */}
      <div
        className={cn(
          "sticky top-0 z-10 transition-[background-color,box-shadow] duration-300 ease-ios",
          scrolled ? "bg-grouped/75 shadow-[0_0.5px_0_rgb(0_0_0/0.08)] backdrop-blur-xl backdrop-saturate-150" : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-[calc(56px+max(40px,env(safe-area-inset-top)))] max-w-[560px] items-end justify-between gap-3 px-4 pb-2">
          <button
            className="liquid-glass ios-press flex h-10 shrink-0 items-center gap-0.5 rounded-full ps-2 pe-4 text-[15px] text-label outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={onClose}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="size-5 text-label-secondary" strokeWidth={2.2} />
            نقشه
          </button>
          <span
            aria-hidden={!scrolled}
            className={cn(
              "min-w-0 truncate pb-2 text-[15px] font-medium text-label transition-opacity duration-300",
              scrolled ? "opacity-100" : "opacity-0"
            )}
          >
            {title}
          </span>
        </div>
      </div>

      <div className="relative mx-auto max-w-[560px] px-4 pb-[max(32px,env(safe-area-inset-bottom))]">
        <header className="px-1 pt-3 pb-5">
          <h2 className="text-[28px] leading-[1.35] font-medium tracking-[-0.01em] text-label">{title}</h2>
          <p className="mt-0.5 text-[14px] leading-[1.6] text-label/60 tabular-nums">{subtitle}</p>
        </header>

        <ul className="flex flex-col gap-2.5">
          {ordered.map((item, index) => (
            <li className="deck-card" key={item.id} style={{ animationDelay: `${120 + Math.min(index, 7) * 40}ms` }}>
              <DeckCard item={item} seeker={seeker} />
            </li>
          ))}
        </ul>

        <p className="pt-6 text-center text-[13px] text-label-tertiary">
          {seeker ? "برای فرصت‌های بیشتر، روی نقشه جابه‌جا شو" : "برای نیروهای بیشتر، روی نقشه جابه‌جا شو"}
        </p>
      </div>
    </div>
  )
}

/** One opening, compact: who and what, how far and how much. The whole card opens the job page. */
function DeckCard({ item, seeker }: { item: Listing; seeker: boolean }) {
  const [saved, setSaved] = useState(false)
  const job = item.kind === "job"

  return (
    <Link
      className="ios-press flex flex-col gap-3.5 rounded-[24px] bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_rgb(20_30_80/0.05)] outline-none transition-shadow duration-200 hover:shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_rgb(20_30_80/0.09)] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
      href={JOB_PAGE}
    >
      <span className="flex items-center gap-3">
        {job ? (
          <CompanyLogo name={item.company} size={48} />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-[#eef0fb]">
            <img alt="" className="size-6" src={`${A}/people-nearby.svg`} />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[16px] leading-[1.5] font-medium text-label">
            {job ? item.role : `${faNumber(item.people)} ${item.role}`}
          </span>
          <span className="truncate text-[13px] leading-[1.5] text-label-secondary">
            {job ? `${item.company} • ${item.area}` : `آماده‌ی کار • ${item.area}`}
          </span>
        </span>
        {job ? (
          <button
            aria-label={saved ? "حذف از نشان‌شده‌ها" : "نشان کردن"}
            aria-pressed={saved}
            className="ios-press -me-1.5 -mt-5 flex size-9 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              setSaved((value) => !value)
            }}
            type="button"
          >
            <Bookmark
              aria-hidden="true"
              className={cn("size-[18px] transition-colors duration-200", saved ? "fill-ios-blue text-ios-blue" : "text-label-tertiary")}
              strokeWidth={1.8}
            />
          </button>
        ) : null}
      </span>

      <span className="flex items-center gap-1.5 text-[12px] leading-none text-label">
        <span className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-[#f2f2f7] px-2.5">
          <img alt="" className="size-[13px]" src={item.trip.mode === "metro" ? `${A}/train.svg` : `${A}/walk.svg`} />
          {faDigits(item.trip.minutes)} دقیقه
        </span>
        {job ? <span className="flex h-7 min-w-0 items-center truncate rounded-full bg-[#f2f2f7] px-2.5">{item.salary}</span> : null}
        {item.partTime ? <span className="flex h-7 shrink-0 items-center rounded-full bg-[#f2f2f7] px-2.5">پاره‌وقت</span> : null}
        <span className="ms-auto flex shrink-0 items-center gap-0.5 text-[12px] text-label-tertiary">
          {seeker ? postedLabel(item.id) : "رزومه‌ها"}
          <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2} />
        </span>
      </span>
    </Link>
  )
}
