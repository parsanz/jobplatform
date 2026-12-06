"use client"

import { cn } from "@/lib/utils"

/**
 * Filter / choice capsule. Unselected = flat white with a hairline; selected = soft blue tint.
 * One recipe for the whole app so selection always reads the same (never black).
 */
export function chipClasses(selected: boolean, surface: "white" | "gray" = "white") {
  return cn(
    "ios-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] whitespace-nowrap outline-none",
    "transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
    selected
      ? "bg-tint-blue font-medium text-ios-blue shadow-[inset_0_0_0_1px_rgb(0_122_255/0.28)]"
      : surface === "white"
        ? "bg-white font-normal text-label shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-[#fafafc]"
        : "bg-grouped font-normal text-label hover:bg-[#ebebf0]"
  )
}

export function Chip({
  selected,
  onClick,
  surface = "white",
  className,
  children,
}: {
  selected: boolean
  onClick: () => void
  surface?: "white" | "gray"
  className?: string
  children: React.ReactNode
}) {
  return (
    <button aria-pressed={selected} className={cn(chipClasses(selected, surface), className)} onClick={onClick} type="button">
      {children}
    </button>
  )
}
