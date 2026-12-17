"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, ChevronLeft, ChevronRight, Ellipsis, Plus } from "lucide-react"

import { GlassIconButton } from "@/components/ios/ios-button"
import { ProfileBackdrop } from "@/components/seeker/profile/profile-hero"
import { cn } from "@/lib/utils"

import type { Brand } from "./applications-data"

export const HERO_BACKDROP = "h-[404px] from-[#c8d7ff] via-[#e6e4fb] via-45% lg:h-[440px]"
export const WARN = "text-[#c93400]"

/** Back that works from a cold link too. */
export function useBack(fallback: string) {
  const router = useRouter()
  return () => {
    if (window.history.length > 1) router.back()
    else router.push(fallback)
  }
}

/** Company letter on a tile tinted with its own colour (12%). */
export function LetterBadge({
  brand,
  size = 44,
  tone = "tint",
  className,
}: {
  brand: Brand
  size?: number
  tone?: "tint" | "white"
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold",
        tone === "white" && "bg-white shadow-[0_1px_3px_rgb(0_0_0/0.06)]",
        className,
      )}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        fontSize: Math.round(size * 0.4),
        color: brand.color,
        backgroundColor: tone === "tint" ? `${brand.color}1f` : undefined,
      }}
    >
      {brand.letter}
    </span>
  )
}

export type TagTone = "green" | "red" | "blue" | "gray" | "orange"

export function Tag({ tone, children, className }: { tone: TagTone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-[10px] px-2.5 py-[5px] text-[11px] leading-4 font-medium whitespace-nowrap",
        "transition-[background-color,color] duration-300 ease-ios",
        tone === "green" && "bg-tint-green text-[#248a3d]",
        tone === "red" && "bg-tint-red text-[#d70015]",
        tone === "blue" && "bg-tint-blue text-[#0062cc]",
        tone === "gray" && "bg-ios-fill text-label-tertiary",
        tone === "orange" && "bg-[#fff1e6] text-[#c93400]",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** 5 segments; filled ones grow in from the right when the row appears. */
export function StageBar({ stage, muted = false, className }: { stage: number; muted?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex gap-1", className)}>
      {Array.from({ length: 5 }, (_, index) => (
        <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-[#e5e5ea]" key={index}>
          {index < stage ? (
            <span
              className={cn("ios-fill-bar absolute inset-0 rounded-full", muted ? "bg-[#8e8e93]" : "bg-ios-blue")}
              style={{ animationDelay: `${200 + index * 70}ms` }}
            />
          ) : null}
        </span>
      ))}
    </div>
  )
}

export function Card({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("rounded-[22px] bg-white shadow-ios-card", className)} {...props}>
      {children}
    </div>
  )
}

export function SectionTitle({ title, trailing, className }: { title: string; trailing?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 px-1", className)}>
      <h2 className="text-[20px] leading-[30px] font-semibold text-label">{title}</h2>
      {trailing ? <span className="text-[13px] font-normal text-label-quaternary">{trailing}</span> : null}
    </div>
  )
}

/** Grey eyebrow used above assistant-written content ("چرا برای تو", "تحلیل دستیار"). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[12px] leading-[18px] font-normal text-label-tertiary", className)}>{children}</p>
}

/** ✓ = already true about you, + = something to add. */
export function Reason({
  kind,
  children,
  action,
}: {
  kind: "ok" | "add"
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
          kind === "ok" ? "bg-tint-green text-[#248a3d]" : "bg-tint-blue text-ios-blue",
        )}
      >
        {kind === "ok" ? <Check className="size-3" strokeWidth={3} /> : <Plus className="size-3" strokeWidth={3} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-6 font-normal text-label">
          <span className="sr-only">{kind === "ok" ? "داری: " : "پیشنهاد: "}</span>
          {children}
        </p>
        {action ? <div className="mt-1">{action}</div> : null}
      </div>
    </li>
  )
}

export function TextLink({
  children,
  onClick,
  href,
  className,
  tone = "blue",
}: {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  className?: string
  tone?: "blue" | "red" | "gray"
}) {
  const classes = cn(
    "ios-press inline-flex min-h-8 items-center rounded-md text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40",
    tone === "blue" && "text-ios-blue",
    tone === "red" && "text-[#d70015]",
    tone === "gray" && "font-normal text-label-tertiary",
    "[@media(hover:hover)]:hover:opacity-70",
    className,
  )
  if (href)
    return (
      <Link className={classes} href={href}>
        {children}
      </Link>
    )
  return (
    <button className={classes} onClick={onClick} type="button">
      {children}
    </button>
  )
}

/** List row with a leading icon tile, title, value and a chevron. */
export function NavRow({
  icon,
  title,
  value,
  href,
  onClick,
  className,
}: {
  icon?: React.ReactNode
  title: string
  value?: string
  href?: string
  onClick?: () => void
  className?: string
}) {
  const inner = (
    <>
      {icon ? (
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-grouped text-label [&_svg]:size-[18px]">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate text-[15px] leading-6 font-medium text-label">{title}</span>
      {value ? <span className="shrink-0 text-[13px] font-normal text-label-quaternary">{value}</span> : null}
      <ChevronLeft aria-hidden="true" className="size-[18px] shrink-0 text-label-faint" strokeWidth={2} />
    </>
  )
  const classes = cn(
    "ios-press flex min-h-[60px] w-full items-center gap-3 px-4 text-start outline-none transition-colors duration-200",
    "focus-visible:bg-[#f7f7fa] [@media(hover:hover)]:hover:bg-[#fafafc]",
    className,
  )
  if (href)
    return (
      <Link className={classes} href={href}>
        {inner}
      </Link>
    )
  return (
    <button className={classes} onClick={onClick} type="button">
      {inner}
    </button>
  )
}

export function Hairline({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("h-px bg-[rgb(60_60_67/0.08)]", className)} />
}

/**
 * Detail page frame: soft hero wash, glass back/more buttons and a compact
 * header that fades in once the title scrolls away.
 */
export function DetailFrame({
  title,
  subtitle,
  fallback,
  onMore,
  moreLabel = "گزینه‌های بیشتر",
  moreIcon = <Ellipsis strokeWidth={2} />,
  sentinelTop = 260,
  children,
  bar,
}: {
  title: string
  subtitle: string
  fallback: string
  onMore?: () => void
  moreLabel?: string
  moreIcon?: React.ReactNode
  /** How far down the page title sits; the compact header appears once it scrolls past */
  sentinelTop?: number
  children: React.ReactNode
  bar?: React.ReactNode
}) {
  const back = useBack(fallback)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const collapsed = useScrolledPast(sentinelRef)

  return (
    <div className="relative isolate min-h-full flex-1 bg-grouped pb-[170px]">
      <ProfileBackdrop className={HERO_BACKDROP} />

      <div
        aria-hidden={!collapsed}
        className={cn(
          "ios-material fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] lg:hidden transition-[opacity,translate] duration-300 ease-ios",
          collapsed ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
        inert={!collapsed}
      >
        <div className="mx-auto flex h-[60px] max-w-[560px] items-center gap-3 px-5">
          <GlassIconButton label="بازگشت" onClick={back}>
            <ChevronRight strokeWidth={2} />
          </GlassIconButton>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-[15px] leading-[22px] font-semibold text-label">{title}</p>
            <p className="truncate text-[11px] leading-4 font-normal text-label-quaternary">{subtitle}</p>
          </div>
          {onMore ? (
            <GlassIconButton label={moreLabel} onClick={onMore}>
              {moreIcon}
            </GlassIconButton>
          ) : (
            <span className="size-11" />
          )}
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[560px] px-5 pt-[max(12px,env(safe-area-inset-top))] lg:pt-8">
        <div className="ios-enter flex h-11 items-center justify-between">
          <GlassIconButton label="بازگشت" onClick={back}>
            <ChevronRight strokeWidth={2} />
          </GlassIconButton>
          {onMore ? (
            <GlassIconButton label={moreLabel} onClick={onMore}>
              {moreIcon}
            </GlassIconButton>
          ) : null}
        </div>
        <div aria-hidden="true" className="absolute h-px w-px" ref={sentinelRef} style={{ top: sentinelTop }} />
        {children}
      </div>

      {bar}
    </div>
  )
}

/** True once the sentinel scrolled above the top edge. */
export function useScrolledPast(ref: React.RefObject<HTMLElement | null>, margin = 60) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: `-${margin}px 0px 0px 0px` },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, margin])
  return past
}

/** Identity block at the top of a detail page. */
export function DetailHero({
  brand,
  title,
  meta,
  tags,
}: {
  brand: Brand
  title: string
  meta: readonly string[]
  tags?: React.ReactNode
}) {
  return (
    <div className="ios-stagger mt-4 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <LetterBadge brand={brand} size={64} tone="white" />
        {tags ? <div className="flex flex-wrap justify-end gap-1.5">{tags}</div> : null}
      </div>
      <h1 className="mt-4 text-[28px] leading-[40px] font-bold text-label">{title}</h1>
      <span className="mt-1 inline-flex items-center gap-1 text-[15px] leading-6 font-medium text-ios-blue">
        {brand.name}
        <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.2} />
      </span>
      <p className="mt-1.5 text-[13px] leading-5 font-normal text-label-tertiary">{meta.join(" • ")}</p>
    </div>
  )
}

/** Translucent bottom bar holding the page's actions; rises in on mount. */
export function ActionBar({ children, shown = true }: { children: React.ReactNode; shown?: boolean }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div
      className="ios-rise fixed inset-x-0 bottom-0 z-30 border-t-[0.5px] border-[rgb(60_60_67/0.12)] bg-[rgb(249_249_251/0.88)] px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur-xl backdrop-saturate-150"
      data-shown={mounted && shown}
      inert={!shown}
    >
      <div className="mx-auto flex max-w-[560px] flex-col gap-2">{children}</div>
    </div>
  )
}

export function BarInfo({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[19px] items-center justify-between gap-3 text-[12px] leading-[19px] font-normal">{children}</div>
}

/** Animated success mark (circle lands, then the tick draws). */
export function SuccessMark({ size = 72, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("ios-pop inline-flex items-center justify-center rounded-full bg-ios-green text-white", className)}
      style={{ width: size, height: size }}
    >
      <svg fill="none" style={{ width: size * 0.46, height: size * 0.46 }} viewBox="0 0 24 24">
        <path
          className="ios-draw"
          d="M5 12.5 10 17.5 19 7"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.6"
        />
      </svg>
    </span>
  )
}

/** Pick one of a few short options; selection slides like iOS. */
export function OptionPills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div aria-label={label} className="flex flex-col gap-2" role="radiogroup">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            aria-checked={selected}
            className={cn(
              "ios-press flex h-[52px] items-center justify-between rounded-[16px] px-4 text-start text-[15px] outline-none",
              "transition-[background-color,box-shadow,color] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
              selected
                ? "bg-tint-blue font-medium text-ios-blue shadow-[inset_0_0_0_1.5px_rgb(0_122_255/0.5)]"
                : "bg-white font-normal text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]",
            )}
            key={option.value}
            onClick={() => onChange(option.value)}
            role="radio"
            type="button"
          >
            {option.label}
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex size-[22px] items-center justify-center rounded-full transition-[background-color,box-shadow] duration-300 ease-ios",
                selected ? "bg-ios-blue text-white" : "shadow-[inset_0_0_0_1.5px_rgb(60_60_67/0.25)]",
              )}
            >
              <Check
                className={cn(
                  "size-3.5 transition-[opacity,scale] duration-300 ease-ios-spring",
                  selected ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
                strokeWidth={3}
              />
            </span>
          </button>
        )
      })}
    </div>
  )
}
