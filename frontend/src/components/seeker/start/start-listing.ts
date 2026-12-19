/* What the start screen lists: one entry per pin on the map, so the cards and the pins are always the same
   things. Near home they are the hand-placed pins; anywhere else, the jobs (or people) of that spot. */

import { COUNTS, JOB_PINS, TALENT_PINS, pinToMap, type Commute, type LngLat, type Role } from "./start-data"
import { distance, jobsAround, placeName, tripFrom, type Trip, type WorldJob } from "./start-world"

export type Listing = {
  id: string
  kind: "job" | "people"
  role: string
  /** Company (jobs) — people clusters have none. */
  company: string
  at: LngLat
  area: string
  trip: Trip
  /** Monthly pay range, jobs only. */
  salary: string
  partTime: boolean
  /** How many people (employer view). */
  people: number
}

/** The role filters under the search field. */
export const ROLE_FILTERS = ["فروشنده", "حسابدار", "برنامه‌نویس", "باریستا", "انباردار", "صندوقدار", "طراح گرافیک", "راننده‌ی پخش"]

const SALARY: Record<string, string> = {
  باریستا: "۱۲ تا ۱۵ میلیون",
  حسابدار: "۲۸ تا ۳۴ میلیون",
  برنامه‌نویس: "۴۰ تا ۵۵ میلیون",
  فروشنده: "۱۸ تا ۲۲ میلیون",
  انباردار: "۱۶ تا ۲۰ میلیون",
  صندوقدار: "۱۴ تا ۱۷ میلیون",
  نانوا: "۱۵ تا ۱۸ میلیون",
  "کارشناس بانک": "۳۰ تا ۳۸ میلیون",
  "طراح گرافیک": "۲۵ تا ۳۲ میلیون",
  "راننده‌ی پخش": "۲۲ تا ۲۸ میلیون",
  منشی: "۱۴ تا ۱۸ میلیون",
  "کارشناس فروش": "۲۲ تا ۳۰ میلیون",
  پیک: "۱۶ تا ۲۴ میلیون",
  آشپز: "۲۰ تا ۲۶ میلیون",
  پرستار: "۲۴ تا ۳۰ میلیون",
  تکنسین: "۲۰ تا ۲۷ میلیون",
  "کارمند اداری": "۱۷ تا ۲۲ میلیون",
  مربی: "۱۵ تا ۲۰ میلیون",
}
const PART_TIME = new Set(["باریستا", "فروشنده", "صندوقدار", "پیک", "مربی"])

/** Persian-friendly loose match: «حسابداری» finds «حسابدار», «فروشندگی» finds «فروشنده». */
function squash(text: string) {
  return text
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s]/g, "")
    .trim()
}
function stem(text: string) {
  return squash(text).replace(/(گی|ی|ه)$/, "")
}
export function matchesQuery(role: string, company: string, query: string) {
  const q = stem(query)
  if (!q) return true
  const r = stem(role)
  return r.includes(q) || q.includes(r) || squash(company).includes(squash(query))
}

/** Pins and cards for the current view, nearest first. */
export function listingsFor({
  role,
  home,
  focus,
  commute,
  query,
  reach = 1500,
}: {
  role: Role
  home: LngLat
  /** A spot the user panned or tapped to (null = home). */
  focus: LngLat | null
  commute: Commute
  /** What the user searched for; results come from a wider area so the map can show «all accountants». */
  query: string
  /** How far around the focus to look, in metres (wider when the map is zoomed out). */
  reach?: number
}): Listing[] {
  const searching = query.trim().length > 0
  if (focus || searching) {
    const center = focus ?? home
    const designed =
      !focus && searching
        ? listingsFor({ role, home, focus: null, commute: 45, query: "" }).filter((item) => matchesQuery(item.role, item.company, query))
        : []
    // Hand-placed pins only exist around home in the default view, so only a search needs to step around them.
    const world = jobsAround(
      center,
      searching ? 3600 : reach,
      searching ? 160 : 90,
      searching ? { at: home, radius: 1700 } : undefined
    ).filter((job) => matchesQuery(job.role, job.company, query))
    // Exploring: spread the picks over the whole view (spacing grows with the zoom-out), so every pin has room
    // for its title instead of a crowd of dots around the centre.
    const picked = searching ? world.slice(0, 16 - designed.length) : spread(world, reach * 0.3, 12)
    return [
      ...designed,
      ...picked.map((job): Listing => ({
        id: job.id,
        kind: role === "seeker" ? "job" : "people",
        role: job.role,
        company: job.company,
        at: job.at,
        area: placeName(job.at),
        trip: tripFrom(home, job.at),
        salary: SALARY[job.role] ?? "توافقی",
        partTime: PART_TIME.has(job.role),
        people: job.people,
      })),
    ]
  }

  if (role === "seeker") {
    return JOB_PINS.filter((pin) => pin.minutes <= commute && true).map((pin) => {
      const at = pinToMap(home, pin.ax, pin.ay, pin.minutes)
      return {
        id: pin.id,
        kind: "job",
        role: pin.role,
        company: pin.company,
        at,
        area: placeName(at),
        trip: { minutes: pin.minutes, mode: pin.minutes <= 14 ? "walk" : "metro" },
        salary: SALARY[pin.role] ?? "توافقی",
        partTime: PART_TIME.has(pin.role),
        people: 0,
      }
    })
  }

  return TALENT_PINS.filter((pin) => pin.minutes <= commute && true).map((pin) => {
    const at = pinToMap(home, pin.ax, pin.ay, pin.minutes)
    return {
      id: pin.id,
      kind: "people",
      role: pin.role,
      company: "",
      at,
      area: placeName(at),
      trip: { minutes: pin.minutes, mode: pin.minutes <= 14 ? "walk" : "metro" },
      salary: "",
      partTime: false,
      people: pin.count,
    }
  })
}

/** The headline number: all openings in reach, or the share of one role when a filter is on. */
export function headlineCount(base: number, query: string) {
  const key = stem(query)
  if (!key) return base
  let h = 0
  for (const char of key) h = (h * 31 + char.charCodeAt(0)) % 997
  return Math.max(3, Math.round(base * (0.06 + (h % 10) / 100)))
}

export function baseCount(role: Role, commute: Commute) {
  return COUNTS[role][commute]
}

/** Nearest first, but never two closer than `gap` metres. */
function spread(jobs: WorldJob[], gap: number, limit: number) {
  const out: WorldJob[] = []
  for (const job of jobs) {
    if (out.every((other) => distance(other.at, job.at) >= gap)) out.push(job)
    if (out.length === limit) break
  }
  return out
}
