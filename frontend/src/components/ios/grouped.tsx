import { Children, Fragment, isValidElement } from "react"
import { ChevronLeft } from "lucide-react"

import { cn } from "@/lib/utils"

/** White rounded card on the grouped background (iOS "inset grouped" style). */
export function IosCard({
  className,
  padding = "card",
  ...props
}: React.ComponentProps<"div"> & { padding?: "card" | "list" | "none" }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[22px] bg-white shadow-ios-card",
        padding === "card" && "p-4",
        padding === "list" && "px-4 py-1",
        className
      )}
      {...props}
    />
  )
}

type SectionProps = {
  id?: string
  title: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/** A titled group: large section heading with an optional trailing action, then content. */
export function IosSection({ id, title, subtitle, action, children, className }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined
  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col gap-3", className)} id={id}>
      <div className="flex items-end justify-between gap-3 px-1">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-[18px] font-semibold text-label" id={headingId}>
            {title}
          </h2>
          {subtitle ? <p className="text-[12px] font-normal text-label-tertiary">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Blue text action shown next to a section title ("ویرایش", "افزودن"). */
export function SectionAction({
  icon,
  children,
  ...props
}: React.ComponentProps<"button"> & { icon: React.ReactNode }) {
  return (
    <button
      className="ios-press inline-flex shrink-0 items-center gap-[3px] rounded-md text-[13px] font-medium text-ios-blue outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ios-blue/40 [&_svg]:size-[15px]"
      type="button"
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}

/** Renders children separated by inset hairlines. */
export function IosList({ children, className }: { children: React.ReactNode; className?: string }) {
  const items = Children.toArray(children).filter(isValidElement)
  return (
    <div className={cn("flex flex-col", className)}>
      {items.map((child, index) => (
        <Fragment key={child.key ?? index}>
          {index > 0 ? <div aria-hidden="true" className="h-px bg-separator" /> : null}
          {child}
        </Fragment>
      ))}
    </div>
  )
}

type ListRowProps = {
  leading?: React.ReactNode
  title: React.ReactNode
  subtitle?: React.ReactNode
  value?: React.ReactNode
  trailing?: React.ReactNode
  chevron?: boolean
  onClick?: () => void
  href?: string
  className?: string
  titleClassName?: string
}

/**
 * A tappable list row. Content flows from the start (right in RTL); value + chevron sit at the end.
 * The pressed highlight bleeds to the card edges like native iOS cells.
 */
export function ListRow({
  leading,
  title,
  subtitle,
  value,
  trailing,
  chevron = false,
  onClick,
  href,
  className,
  titleClassName,
}: ListRowProps) {
  const content = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        {leading}
        <span className="flex min-w-0 flex-col gap-0.5 text-start">
          <span className={cn("truncate text-[14px] leading-5 font-medium text-label", titleClassName)}>{title}</span>
          {subtitle ? (
            <span className="text-[12px] font-normal text-label-quaternary">{subtitle}</span>
          ) : null}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        {value ? <span className="text-[13px] leading-5 font-normal text-label-tertiary">{value}</span> : null}
        {trailing}
        {chevron ? <ChevronLeft aria-hidden="true" className="size-4 text-label-faint" strokeWidth={2.4} /> : null}
      </span>
    </>
  )

  const rowClass = cn(
    "relative flex w-full items-center justify-between gap-3 py-3 outline-none",
    (onClick || href) &&
      "cursor-pointer before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-4 before:bg-black/0 before:transition-colors before:duration-200 hover:before:bg-black/[0.025] active:before:bg-black/[0.06] focus-visible:before:bg-ios-blue/[0.06]",
    className
  )

  if (href) {
    return (
      <a className={rowClass} href={href}>
        {content}
      </a>
    )
  }
  if (onClick) {
    return (
      <button className={rowClass} onClick={onClick} type="button">
        {content}
      </button>
    )
  }
  return <div className={rowClass}>{content}</div>
}

/** Rounded square holding an icon (settings-style row icons, task icons). */
export function IconTile({
  className,
  size = 32,
  children,
}: {
  className?: string
  size?: number
  children: React.ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[10px] bg-tint-blue text-ios-blue [&_svg]:size-[17px]",
        className
      )}
      style={{ width: size, height: size }}
    >
      {children}
    </span>
  )
}

type PillTone = "blue" | "green" | "gray" | "red"

const pillTones: Record<PillTone, string> = {
  blue: "bg-tint-blue text-ios-blue",
  green: "bg-tint-green text-ios-green-deep",
  gray: "bg-grouped text-label-quaternary",
  red: "bg-tint-red text-ios-red-deep",
}

export function Pill({
  tone = "blue",
  className,
  children,
}: {
  tone?: PillTone
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-[3px] rounded-[9px] px-2 py-[3px] text-[11px] font-semibold [&_svg]:size-[11px]",
        pillTones[tone],
        className
      )}
    >
      {children}
    </span>
  )
}
