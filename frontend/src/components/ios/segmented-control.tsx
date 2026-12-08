"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"

type SegmentedOption<T extends string> = {
  value: T
  label: string
}

type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[]
  /** null = nothing chosen yet (no thumb), e.g. an unanswered question. */
  value: T | null
  onValueChange: (value: T) => void
  label: string
  className?: string
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  label,
  className,
}: SegmentedControlProps<T>) {
  const groupRef = useRef<HTMLDivElement>(null)
  const foundIndex = options.findIndex((option) => option.value === value)
  const activeIndex = Math.max(0, foundIndex)
  const hasValue = foundIndex !== -1
  const count = options.length

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = isRtl ? "ArrowLeft" : "ArrowRight"
    const backward = isRtl ? "ArrowRight" : "ArrowLeft"
    let next = activeIndex
    if (event.key === forward) next = (activeIndex + 1) % count
    else if (event.key === backward) next = (activeIndex - 1 + count) % count
    else return
    event.preventDefault()
    onValueChange(options[next].value)
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")
    buttons?.[next]?.focus()
  }

  return (
    <div
      aria-label={label}
      className={cn("relative flex h-9 w-full items-center rounded-[18px] bg-ios-fill p-0.5", className)}
      onKeyDown={handleKeyDown}
      ref={groupRef}
      role="radiogroup"
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0.5 rounded-2xl bg-white shadow-[0_3px_5px_rgb(0_0_0/0.08),0_1px_1px_rgb(0_0_0/0.08)] transition-[inset-inline-start,opacity] duration-300 ease-ios",
          !hasValue && "opacity-0"
        )}
        style={{
          width: `calc((100% - 4px) / ${count})`,
          insetInlineStart: `calc(2px + ${activeIndex} * (100% - 4px) / ${count})`,
        }}
      />
      {options.map((option, index) => {
        const isActive = hasValue && index === activeIndex
        return (
          <button
            aria-checked={isActive}
            className={cn(
              "relative z-10 h-8 flex-1 rounded-2xl text-[12px] outline-none transition-colors duration-200",
              "focus-visible:ring-2 focus-visible:ring-ios-blue/40",
              isActive ? "font-semibold text-label" : "font-normal text-label-secondary hover:text-label"
            )}
            key={option.value}
            onClick={() => onValueChange(option.value)}
            role="radio"
            tabIndex={index === activeIndex ? 0 : -1}
            type="button"
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
