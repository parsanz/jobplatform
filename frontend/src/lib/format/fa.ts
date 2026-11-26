const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"

/** Converts ASCII digits inside any string to Persian digits. */
export function faDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)])
}

/** Formats a number with Persian digits and Persian thousands separators. */
export function faNumber(value: number): string {
  return value.toLocaleString("fa-IR")
}

export function faFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${faNumber(Math.max(1, Math.round(bytes / 1024)))} کیلوبایت`
  }
  const megabytes = Math.round((bytes / (1024 * 1024)) * 10) / 10
  return `${megabytes.toLocaleString("fa-IR")} مگابایت`
}

const relativeFormatter = new Intl.RelativeTimeFormat("fa", { numeric: "auto" })

export function faRelativeTime(isoDate: string, now: Date = new Date()): string {
  const diffSeconds = (new Date(isoDate).getTime() - now.getTime()) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ]
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) {
      return relativeFormatter.format(Math.round(diffSeconds / seconds), unit)
    }
  }
  return "همین الان"
}

/** "مهر ۱۴۰۴" style month + year in the Persian calendar. */
export function faMonthYear(isoDate: string): string {
  // Built from parts so the order is stable across ICU versions.
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    month: "long",
    year: "numeric",
  }).formatToParts(new Date(isoDate))
  const month = parts.find((part) => part.type === "month")?.value ?? ""
  const year = parts.find((part) => part.type === "year")?.value ?? ""
  return `${month} ${year}`.trim()
}

/** Two-letter initials separated by a space, e.g. "سپهر سعیدی" -> "س س". */
export function initialsOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return "؟"
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join(" ")
}
