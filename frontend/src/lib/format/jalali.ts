import { faDigits } from "./fa"

export const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const

export type YearMonth = { year: number; month: number }

/** Today's year and month in the Persian calendar. */
export function currentYearMonth(now: Date = new Date()): YearMonth {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    year: "numeric",
    month: "numeric",
  }).formatToParts(now)
  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
  }
}

export function monthIndex(value: YearMonth) {
  return value.year * 12 + (value.month - 1)
}

export function compareYearMonth(a: YearMonth, b: YearMonth) {
  return monthIndex(a) - monthIndex(b)
}

/** "مهر ۱۴۰۲" */
export function formatYearMonth(value: YearMonth) {
  return `${PERSIAN_MONTHS[value.month - 1]} ${faDigits(value.year)}`
}

/** "مهر ۱۴۰۲ تا اکنون" */
export function formatPeriod(start: YearMonth, end: YearMonth | null) {
  return `${formatYearMonth(start)} تا ${end ? formatYearMonth(end) : "اکنون"}`
}

/** Inclusive length, e.g. "۲ سال و ۲ ماه". */
export function formatDuration(start: YearMonth, end: YearMonth | null, now: YearMonth = currentYearMonth()) {
  const months = monthIndex(end ?? now) - monthIndex(start) + 1
  if (months <= 0) return "کمتر از یک ماه"
  const years = Math.floor(months / 12)
  const rest = months % 12
  if (years === 0) return `${faDigits(rest)} ماه`
  if (rest === 0) return `${faDigits(years)} سال`
  return `${faDigits(years)} سال و ${faDigits(rest)} ماه`
}
