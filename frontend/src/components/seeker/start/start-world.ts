/* Demo «world» for the start map: what is anywhere you pan. Everything is deterministic (seeded by
   position), so a place always shows the same jobs and numbers, and nothing is downloaded. */

import { COUNTS, offsetBy, type Commute, type LngLat, type Role } from "./start-data"
import { TEHRAN, type Region } from "./start-regions"

export function distance(a: LngLat, b: LngLat) {
  const east = (a[0] - b[0]) * 111_320 * Math.cos((b[1] * Math.PI) / 180)
  const north = (a[1] - b[1]) * 111_320
  return Math.hypot(east, north)
}

/** The neighbourhood under a point (landmarks only when you're right on them). */
export function placeName(region: Region, at: LngLat): string {
  let best = "این محدوده"
  let bestDistance = Infinity
  for (const place of region.places) {
    const d = distance(at, place.at) * (place.landmark ? 2.2 : 1)
    if (d < bestDistance) {
      bestDistance = d
      best = place.name
    }
  }
  return bestDistance < 2600 ? best : "این محدوده"
}

export type Trip = { minutes: number; mode: "walk" | "metro" }

/** Rough door-to-door time from home: walking nearby, metro/bus farther away. */
export function tripFrom(home: LngLat, at: LngLat): Trip {
  const d = distance(home, at)
  if (d <= 1200) return { minutes: Math.max(2, Math.round(d / 75)), mode: "walk" }
  return { minutes: Math.round(7 + d / 400), mode: "metro" }
}

export const TRIP_LABEL = { walk: "پیاده", metro: "با مترو" } as const

/* ---------- Jobs on a city-wide grid ---------- */

const CELL = 520 // metres
const ROLES = [
  "فروشنده",
  "حسابدار",
  "برنامه‌نویس",
  "باریستا",
  "انباردار",
  "صندوقدار",
  "منشی",
  "کارشناس فروش",
  "پیک",
  "آشپز",
  "پرستار",
  "تکنسین",
  "طراح گرافیک",
  "کارمند اداری",
  "نانوا",
  "مربی",
  "راننده‌ی پخش",
]
/** Who plausibly hires each role, so a close-up map reads true: a bakery hires a baker, not a designer. */
const COMPANIES: Record<string, string[]> = {
  فروشنده: ["پوشاک آرین", "فروشگاه شهر", "هایپر سبز"],
  حسابدار: ["گروه آرمان", "نوآوران پارس", "ستاره پخش", "فن‌آوران نیک", "کلینیک آرام"],
  برنامه‌نویس: ["نوآوران پارس", "فن‌آوران نیک", "استودیو رنگ", "گروه آرمان"],
  باریستا: ["کافه نور", "کافه نارنج"],
  انباردار: ["ستاره پخش", "هایپر سبز", "فروشگاه شهر"],
  صندوقدار: ["هایپر سبز", "فروشگاه شهر", "نان سحر", "کافه نور"],
  منشی: ["کلینیک آرام", "گروه آرمان", "آموزشگاه مهر"],
  "کارشناس فروش": ["گروه آرمان", "ستاره پخش", "نوآوران پارس", "پوشاک آرین"],
  پیک: ["ستاره پخش", "هایپر سبز", "نان سحر", "کافه نور"],
  آشپز: ["رستوران سرو", "کافه نور", "کافه نارنج"],
  پرستار: ["کلینیک آرام", "درمانگاه امید"],
  تکنسین: ["فن‌آوران نیک", "کلینیک آرام", "درمانگاه امید"],
  "طراح گرافیک": ["استودیو رنگ", "نوآوران پارس", "پوشاک آرین"],
  "کارمند اداری": ["گروه آرمان", "آموزشگاه مهر", "ستاره پخش"],
  نانوا: ["نان سحر", "نان داغ"],
  مربی: ["آموزشگاه مهر", "باشگاه پویا"],
  "راننده‌ی پخش": ["ستاره پخش", "هایپر سبز", "نان سحر"],
}

/** Every hiring company on the map, for search by name. */
export const WORLD_COMPANIES = [...new Set(Object.values(COMPANIES).flat())]

export type WorldJob = { id: string; role: string; company: string; at: LngLat; people: number }

// Keep the grid fixed so a job keeps its id across neighbouring cities.
const ORIGIN = TEHRAN.bounds[0]
const LAT_STEP = CELL / 111_320
const LNG_STEP = CELL / (111_320 * Math.cos((35.72 * Math.PI) / 180))

function hash(x: number, y: number, salt = 0) {
  let h = (x * 374761393 + y * 668265263 + salt * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

/** Busier toward the centre of the city. */
function busyness(region: Region, at: LngLat) {
  return Math.max(0.25, 1.2 - distance(at, region.center) / 14000)
}

/**
 * Jobs around `center` within `radius` metres, nearest first. `avoid` keeps the hand-placed pins around home
 * on their own (no doubles there).
 */
export function jobsAround(
  region: Region,
  center: LngLat,
  radius: number,
  limit: number,
  avoid?: { at: LngLat; radius: number }
): WorldJob[] {
  const cx = Math.floor((center[0] - ORIGIN[0]) / LNG_STEP)
  const cy = Math.floor((center[1] - ORIGIN[1]) / LAT_STEP)
  const span = Math.ceil(radius / CELL) + 1
  const found: { job: WorldJob; d: number }[] = []
  function add(at: LngLat, x: number, y: number, i: number, id: string) {
    const d = distance(at, center)
    if (d > radius || (avoid && distance(at, avoid.at) < avoid.radius)) return
    const role = ROLES[Math.floor(hash(x, y, i + 21) * ROLES.length)]
    const hirers = COMPANIES[role] ?? ["گروه آرمان"]
    found.push({
      d,
      job: {
        id,
        role,
        at,
        company: hirers[Math.floor(hash(x, y, i + 31) * hirers.length)],
        people: 12 + Math.floor(hash(x, y, i + 41) * 120),
      },
    })
  }
  // Use actual nearby sites inside the opening view, where a random cell can put a job in the river.
  const nearby = region.nearby ?? []
  const localRadius = nearby.reduce((max, at) => Math.max(max, distance(region.landmark.at, at) * 2), 0)
  for (const at of nearby) {
    const x = Math.round(at[0] * 10000)
    const y = Math.round(at[1] * 10000)
    add(at, x, y, 0, `near-${x}-${y}`)
  }
  for (let x = cx - span; x <= cx + span; x++) {
    for (let y = cy - span; y <= cy + span; y++) {
      const cellCenter: LngLat = [ORIGIN[0] + (x + 0.5) * LNG_STEP, ORIGIN[1] + (y + 0.5) * LAT_STEP]
      // Preserve the original Tehran pins. Elsewhere even the outskirts need a searchable grid.
      const seeded = Math.floor(hash(x, y) * 2.4 * busyness(region, cellCenter))
      const count = region === TEHRAN ? seeded : Math.max(1, seeded)
      for (let i = 0; i < count; i++) {
        const at = offsetBy(cellCenter, (hash(x, y, i + 1) - 0.5) * CELL * 0.8, (hash(x, y, i + 11) - 0.5) * CELL * 0.8)
        if (localRadius && distance(at, region.landmark.at) < localRadius) continue
        add(at, x, y, i, `w${x}_${y}_${i}`)
      }
    }
  }
  return found
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((item) => item.job)
}

/** How many openings (or people) a place has for the chosen commute. */
export function countAround(region: Region, at: LngLat, role: Role, commute: Commute) {
  const variation = 0.75 + hash(Math.round(at[0] * 400), Math.round(at[1] * 400), role === "seeker" ? 3 : 5) * 0.5
  return Math.round(COUNTS[role][commute] * busyness(region, at) * variation)
}
