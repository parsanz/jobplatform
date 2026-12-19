import { cn } from "@/lib/utils"

/**
 * Sample logos for the fictional companies on the start page: a simple mark on a soft brand colour each,
 * so job cards and pins read like real listings. Unknown names fall back to a quiet initial tile.
 */
type Mark = { bg: string; fg: string; draw: React.ReactNode }

const MARKS: Record<string, Mark> = {
  "کافه نارنج": {
    bg: "#fff1e6",
    fg: "#f07a1a",
    draw: (
      <>
        <circle cx="16" cy="18" fill="currentColor" r="8" />
        <path d="M16 10c0-3 2-5 5-5-0.3 3-2.2 5-5 5Z" fill="#3fa34d" />
      </>
    ),
  },
  "گروه آرمان": {
    bg: "#e9edfb",
    fg: "#2c47b8",
    draw: <path d="M16 6 26 25h-5l-5-10-5 10H6L16 6Z" fill="currentColor" />,
  },
  "نوآوران پارس": {
    bg: "#efeafd",
    fg: "#6b4fd8",
    draw: (
      <path
        d="m12 10-6 6 6 6M20 10l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
    ),
  },
  "پوشاک آرین": {
    bg: "#fdeaf1",
    fg: "#d6487d",
    draw: (
      <path
        d="M16 11a2.5 2.5 0 1 1 2.5-2.5M16 11v2L6 21h20L16 13"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
      />
    ),
  },
  "ستاره پخش": {
    bg: "#fff6dc",
    fg: "#e3a400",
    draw: <path d="m16 5 3.2 6.8 7.3.9-5.4 5 1.4 7.3L16 21.4 9.5 25l1.4-7.3-5.4-5 7.3-.9L16 5Z" fill="currentColor" />,
  },
  "هایپر سبز": {
    bg: "#e5f6ed",
    fg: "#1f9d5c",
    draw: <path d="M25 7C13 7 7 13 7 25c4-6 8-9 13-11-4 3-7 6-9 11 9 0 14-6 14-18Z" fill="currentColor" />,
  },
  "کافه نور": {
    bg: "#f5ede6",
    fg: "#8a5a35",
    draw: (
      <>
        <path d="M8 13h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-5Z" fill="currentColor" />
        <path d="M21 15h1.5a2.5 2.5 0 0 1 0 5H21" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M12 6c-1 1.5 1 2.5 0 4M16 6c-1 1.5 1 2.5 0 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      </>
    ),
  },
  "نان سحر": {
    bg: "#fbf0df",
    fg: "#c98a2c",
    draw: (
      <>
        <path d="M16 26V9" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" />
        <path
          d="M16 12c-3 0-5-2-5-5 3 0 5 2 5 5Zm0 0c3 0 5-2 5-5-3 0-5 2-5 5Zm0 6c-3 0-5-2-5-5 3 0 5 2 5 5Zm0 0c3 0 5-2 5-5-3 0-5 2-5 5Z"
          fill="currentColor"
        />
      </>
    ),
  },
  "بانک آینده‌سازان": {
    bg: "#e3f3f1",
    fg: "#0f7a6e",
    draw: <path d="M16 5 27 11H5l11-6ZM7 13h3v9H7v-9Zm7.5 0h3v9h-3v-9Zm7.5 0h3v9h-3v-9ZM5 24h22v3H5v-3Z" fill="currentColor" />,
  },
  "استودیو رنگ": {
    bg: "#f4f4f7",
    fg: "#e24b4b",
    draw: (
      <>
        <circle cx="12" cy="13" fill="#e24b4b" r="5" />
        <circle cx="20" cy="13" fill="#f2b705" opacity="0.9" r="5" />
        <circle cx="16" cy="20" fill="#2f7cf6" opacity="0.85" r="5" />
      </>
    ),
  },
  "فین‌تک آوا": {
    bg: "#ebeafd",
    fg: "#4a3fd1",
    draw: (
      <path
        d="M5 18c3-6 5-6 7 0s4 6 7 0 5-6 8 0"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
    ),
  },
  "فروشگاه شهر": {
    bg: "#e8f1fd",
    fg: "#2d6fd6",
    draw: (
      <>
        <path d="M6 12h20l-2 12H8L6 12Z" fill="currentColor" />
        <path d="M11 12a5 5 0 0 1 10 0" fill="none" stroke="currentColor" strokeWidth="2.4" />
      </>
    ),
  },
  "کلینیک آرام": {
    bg: "#e6f5fb",
    fg: "#1b95c9",
    draw: <path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7V6Z" fill="currentColor" />,
  },
  "آموزشگاه مهر": {
    bg: "#fff0ea",
    fg: "#e0603a",
    draw: (
      <path
        d="M16 10c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V9c-3-1-7-1-10 1Zm0 0v15"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2.4"
      />
    ),
  },
  "فن‌آوران نیک": {
    bg: "#eceff3",
    fg: "#44536a",
    draw: (
      <>
        <circle cx="16" cy="16" fill="none" r="5" stroke="currentColor" strokeWidth="2.6" />
        <path
          d="M16 5v4M16 23v4M5 16h4M23 16h4M8.2 8.2l2.8 2.8M21 21l2.8 2.8M8.2 23.8 11 21M21 11l2.8-2.8"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.6"
        />
      </>
    ),
  },
}

export function CompanyLogo({ name, size = 44, className }: { name: string; size?: number; className?: string }) {
  const mark = MARKS[name]
  const radius = Math.round(size * 0.3)
  if (!mark) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-flex shrink-0 items-center justify-center bg-[#f0f1f5] font-medium text-label-secondary", className)}
        style={{ width: size, height: size, borderRadius: radius, fontSize: size * 0.4 }}
      >
        {name.replace(/^(گروه|صنایع)\s+/, "").charAt(0)}
      </span>
    )
  }
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size, borderRadius: radius, backgroundColor: mark.bg, color: mark.fg }}
    >
      <svg height={size * 0.6} viewBox="0 0 32 32" width={size * 0.6}>
        {mark.draw}
      </svg>
    </span>
  )
}

/** The company's soft brand colour, for panels that sit behind its logo. */
export function companyTint(name: string) {
  return MARKS[name]?.bg ?? "#f0f1f5"
}
