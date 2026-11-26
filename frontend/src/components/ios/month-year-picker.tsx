"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { faDigits } from "@/lib/format/fa"
import { PERSIAN_MONTHS, compareYearMonth, type YearMonth } from "@/lib/format/jalali"
import { cn } from "@/lib/utils"

type MonthYearPickerProps = {
  value: YearMonth
  onChange: (value: YearMonth) => void
  min?: YearMonth
  max: YearMonth
}

/** Inline month/year picker: a year stepper over a 4×3 grid of months. */
export function MonthYearPicker({ value, onChange, min, max }: MonthYearPickerProps) {
  const minYear = min?.year ?? max.year - 50
  const isDisabled = (month: number) => {
    const candidate = { year: value.year, month }
    return compareYearMonth(candidate, max) > 0 || (min ? compareYearMonth(candidate, min) < 0 : false)
  }

  const setYear = (year: number) => {
    const clampedYear = Math.min(max.year, Math.max(minYear, year))
    let month = value.month
    if (compareYearMonth({ year: clampedYear, month }, max) > 0) month = max.month
    if (min && compareYearMonth({ year: clampedYear, month }, min) < 0) month = min.month
    onChange({ year: clampedYear, month })
  }

  return (
    <div className="pb-3">
      <div className="flex items-center justify-between py-2">
        <button
          aria-label="سال قبل"
          className="ios-press inline-flex size-9 items-center justify-center rounded-full text-ios-blue outline-none hover:bg-tint-blue disabled:text-label-faint disabled:hover:bg-transparent"
          disabled={value.year <= minYear}
          onClick={() => setYear(value.year - 1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="size-5" strokeWidth={2.2} />
        </button>
        <span aria-live="polite" className="text-[17px] font-semibold text-label tabular-nums">
          {faDigits(value.year)}
        </span>
        <button
          aria-label="سال بعد"
          className="ios-press inline-flex size-9 items-center justify-center rounded-full text-ios-blue outline-none hover:bg-tint-blue disabled:text-label-faint disabled:hover:bg-transparent"
          disabled={value.year >= max.year}
          onClick={() => setYear(value.year + 1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={2.2} />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-1.5" role="radiogroup">
        {PERSIAN_MONTHS.map((name, index) => {
          const month = index + 1
          const selected = month === value.month
          const disabled = isDisabled(month)
          return (
            <button
              aria-checked={selected}
              className={cn(
                "h-10 rounded-xl text-[14px] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                selected
                  ? "bg-ios-blue font-medium text-white"
                  : "font-normal text-label hover:bg-grouped disabled:text-[#c7c7cc] disabled:hover:bg-transparent"
              )}
              disabled={disabled}
              key={name}
              onClick={() => onChange({ year: value.year, month })}
              role="radio"
              type="button"
            >
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Inline year picker for education dates. */
export function YearPicker({
  value,
  onChange,
  min,
  max,
}: {
  value: number
  onChange: (year: number) => void
  min: number
  max: number
}) {
  const years = Array.from({ length: max - min + 1 }, (_, index) => max - index)
  return (
    <div className="max-h-48 overflow-y-auto overscroll-contain pb-3">
      <div className="grid grid-cols-4 gap-1.5" role="radiogroup">
        {years.map((year) => (
          <button
            aria-checked={year === value}
            className={cn(
              "h-10 rounded-xl text-[14px] tabular-nums outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ios-blue/40",
              year === value ? "bg-ios-blue font-medium text-white" : "font-normal text-label hover:bg-grouped"
            )}
            key={year}
            onClick={() => onChange(year)}
            role="radio"
            type="button"
          >
            {faDigits(year)}
          </button>
        ))}
      </div>
    </div>
  )
}
