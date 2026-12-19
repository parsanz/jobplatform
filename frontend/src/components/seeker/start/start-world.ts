/* Demo «world» for the start map: what is anywhere you pan to in Tehran. Everything is deterministic (seeded by
   position), so a place always shows the same jobs and numbers, and nothing is downloaded. */

import { COUNTS, offsetBy, type Commute, type LngLat, type Role } from "./start-data"

/** Neighbourhoods and landmarks (approximate centres), used to name the place under the camera. */
export const PLACES: { name: string; at: LngLat; landmark?: boolean }[] = [
  { name: "برج میلاد", at: [51.3753, 35.7448], landmark: true },
  { name: "میدان آزادی", at: [51.338, 35.6997], landmark: true },
  { name: "پارک ملت", at: [51.4125, 35.7792], landmark: true },
  { name: "میدان انقلاب", at: [51.3913, 35.7009], landmark: true },
  { name: "میدان ولیعصر", at: [51.4072, 35.712], landmark: true },
  { name: "میدان تجریش", at: [51.4337, 35.8043], landmark: true },
  { name: "فرودگاه مهرآباد", at: [51.313, 35.689], landmark: true },
  { name: "بازار تهران", at: [51.42, 35.675], landmark: true },
  { name: "مرزداران", at: [51.3575, 35.7377] },
  { name: "صادقیه", at: [51.3322, 35.7183] },
  { name: "ونک", at: [51.4097, 35.7575] },
  { name: "پونک", at: [51.331, 35.7617] },
  { name: "سعادت‌آباد", at: [51.3775, 35.779] },
  { name: "نارمک", at: [51.501, 35.742] },
  { name: "شهرک غرب", at: [51.372, 35.759] },
  { name: "یوسف‌آباد", at: [51.407, 35.733] },
  { name: "ستارخان", at: [51.3555, 35.7095] },
  { name: "گیشا", at: [51.379, 35.7335] },
  { name: "جنت‌آباد", at: [51.305, 35.752] },
  { name: "شهران", at: [51.3, 35.775] },
  { name: "اکباتان", at: [51.305, 35.705] },
  { name: "تهرانپارس", at: [51.525, 35.738] },
  { name: "پاسداران", at: [51.465, 35.77] },
  { name: "نیاوران", at: [51.47, 35.815] },
  { name: "زعفرانیه", at: [51.405, 35.805] },
  { name: "الهیه", at: [51.425, 35.79] },
  { name: "جردن", at: [51.416, 35.773] },
  { name: "میرداماد", at: [51.43, 35.76] },
  { name: "امیرآباد", at: [51.39, 35.735] },
  { name: "فاطمی", at: [51.398, 35.72] },
  { name: "هفت‌تیر", at: [51.425, 35.716] },
  { name: "سهروردی", at: [51.435, 35.73] },
  { name: "دروس", at: [51.455, 35.785] },
  { name: "اقدسیه", at: [51.485, 35.8] },
  { name: "مجیدیه", at: [51.48, 35.74] },
  { name: "پیروزی", at: [51.47, 35.695] },
  { name: "نازی‌آباد", at: [51.405, 35.645] },
  { name: "طرشت", at: [51.355, 35.708] },
  { name: "شهرآرا", at: [51.37, 35.716] },
]

export function distance(a: LngLat, b: LngLat) {
  const east = (a[0] - b[0]) * 111_320 * Math.cos((b[1] * Math.PI) / 180)
  const north = (a[1] - b[1]) * 111_320
  return Math.hypot(east, north)
}

/** The neighbourhood under a point (landmarks only when you're right on them). */
export function placeName(at: LngLat): string {
  let best = "این محدوده"
  let bestDistance = Infinity
  for (const place of PLACES) {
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

const ORIGIN: LngLat = [51.05, 35.55]
const LAT_STEP = CELL / 111_320
const LNG_STEP = CELL / (111_320 * Math.cos((35.72 * Math.PI) / 180))

function hash(x: number, y: number, salt = 0) {
  let h = (x * 374761393 + y * 668265263 + salt * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

/** Busier toward the centre of the city. */
function busyness(at: LngLat) {
  return Math.max(0.25, 1.2 - distance(at, [51.405, 35.715]) / 14000)
}

/**
 * Jobs around `center` within `radius` metres, nearest first. `avoid` keeps the hand-placed pins around home
 * on their own (no doubles there).
 */
export function jobsAround(center: LngLat, radius: number, limit: number, avoid?: { at: LngLat; radius: number }): WorldJob[] {
  const cx = Math.floor((center[0] - ORIGIN[0]) / LNG_STEP)
  const cy = Math.floor((center[1] - ORIGIN[1]) / LAT_STEP)
  const span = Math.ceil(radius / CELL) + 1
  const found: { job: WorldJob; d: number }[] = []
  for (let x = cx - span; x <= cx + span; x++) {
    for (let y = cy - span; y <= cy + span; y++) {
      const cellCenter: LngLat = [ORIGIN[0] + (x + 0.5) * LNG_STEP, ORIGIN[1] + (y + 0.5) * LAT_STEP]
      const count = Math.floor(hash(x, y) * 2.4 * busyness(cellCenter))
      for (let i = 0; i < count; i++) {
        const at = offsetBy(cellCenter, (hash(x, y, i + 1) - 0.5) * CELL * 0.8, (hash(x, y, i + 11) - 0.5) * CELL * 0.8)
        if (avoid && distance(at, avoid.at) < avoid.radius) continue
        const d = distance(at, center)
        if (d > radius) continue
        const role = ROLES[Math.floor(hash(x, y, i + 21) * ROLES.length)]
        const hirers = COMPANIES[role] ?? ["گروه آرمان"]
        found.push({
          d,
          job: {
            id: `w${x}_${y}_${i}`,
            role,
            company: hirers[Math.floor(hash(x, y, i + 31) * hirers.length)],
            at,
            people: 12 + Math.floor(hash(x, y, i + 41) * 120),
          },
        })
      }
    }
  }
  return found
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((item) => item.job)
}

/** How many openings (or people) a place has for the chosen commute. */
export function countAround(at: LngLat, role: Role, commute: Commute) {
  const variation = 0.75 + hash(Math.round(at[0] * 400), Math.round(at[1] * 400), role === "seeker" ? 3 : 5) * 0.5
  return Math.round(COUNTS[role][commute] * busyness(at) * variation)
}
