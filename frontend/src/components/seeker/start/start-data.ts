/* Sample data for the map-first start screen («صفحه‌ی اول • نسخه‌ی خلاق»). Nothing here talks to the backend. */

export type Role = "seeker" | "employer"

/** Commute steps on the slider, in minutes (index 0 sits at the reading start, right in RTL). */
export const COMMUTE_STEPS = [5, 15, 30, 45] as const
export type Commute = (typeof COMMUTE_STEPS)[number]

/** Camera zoom of the tilted city per commute step: closer for short trips, wider for long ones. */
export const ZOOM: Record<Commute, number> = { 5: 1.42, 15: 1, 30: 0.82, 45: 0.68 }

/** Ring diameters on the 640px city plane. 45 has no drawn ring; only the sweep outline reaches it. */
export const RING_SIZE: Record<Commute, number> = { 5: 200, 15: 400, 30: 600, 45: 760 }

/** A job pin standing on the city plane. ax/ay = the spot it stands on, in plane pixels (640 × 640). */
export type JobPin = {
  id: string
  role: string
  company: string
  minutes: number
  ax: number
  ay: number
}

export const JOB_PINS: JobPin[] = [
  { id: "barista", role: "باریستا", company: "کافه نارنج", minutes: 4, ax: 322, ay: 262 },
  { id: "accountant", role: "حسابدار", company: "گروه آرمان", minutes: 6, ax: 230, ay: 226 },
  { id: "developer", role: "برنامه‌نویس", company: "نوآوران پارس", minutes: 8, ax: 205, ay: 381 },
  { id: "seller", role: "فروشنده", company: "پوشاک آرین", minutes: 10, ax: 460, ay: 266 },
  { id: "warehouse", role: "انباردار", company: "ستاره پخش", minutes: 12, ax: 430, ay: 406 },
  { id: "cashier", role: "صندوقدار", company: "هایپر سبز", minutes: 14, ax: 340, ay: 116 },
  { id: "baker", role: "نانوا", company: "نان سحر", minutes: 22, ax: 170, ay: 116 },
  { id: "banker", role: "کارشناس بانک", company: "بانک آینده‌سازان", minutes: 25, ax: 500, ay: 116 },
  { id: "designer", role: "طراح گرافیک", company: "استودیو رنگ", minutes: 38, ax: 74, ay: 262 },
  { id: "driver", role: "راننده‌ی پخش", company: "ستاره پخش", minutes: 42, ax: 586, ay: 470 },
]

/** People who opted in to be found by nearby businesses (employer view). */
export type TalentPin = {
  id: string
  role: string
  count: number
  minutes: number
  ax: number
  ay: number
}

export const TALENT_PINS: TalentPin[] = [
  { id: "t-seller", role: "فروشنده", count: 142, minutes: 4, ax: 250, ay: 216 },
  { id: "t-accountant", role: "حسابدار", count: 86, minutes: 9, ax: 440, ay: 276 },
  { id: "t-cashier", role: "صندوقدار", count: 58, minutes: 11, ax: 200, ay: 396 },
  { id: "t-warehouse", role: "انباردار", count: 37, minutes: 13, ax: 420, ay: 426 },
  { id: "t-courier", role: "پیک", count: 64, minutes: 24, ax: 520, ay: 120 },
  { id: "t-designer", role: "طراح", count: 29, minutes: 40, ax: 84, ay: 250 },
]

/** Soft heat spots under the talent bubbles (plane pixels; size = diameter). */
export const DENSITY = [
  { x: 230, y: 230, size: 150, file: 1 },
  { x: 420, y: 260, size: 120, file: 2 },
  { x: 300, y: 420, size: 170, file: 3 },
  { x: 150, y: 380, size: 110, file: 4 },
]

export const COUNTS: Record<Role, Record<Commute, number>> = {
  seeker: { 5: 41, 15: 248, 30: 612, 45: 1034 },
  employer: { 5: 48, 15: 323, 30: 790, 45: 1260 },
}

export const CAPTIONS: Record<Role, Record<Commute, string>> = {
  seeker: {
    5: "همه‌شون رو پیاده می‌رسی",
    15: "نزدیک‌ترینش ۶ دقیقه پیاده از خونه‌ته",
    30: "نزدیک‌ترینش ۶ دقیقه پیاده‌ست • ۲ تا دورکاری",
    45: "با مترو و اتوبوس هم حساب کردیم",
  },
  employer: {
    5: "همه‌شون پیاده تا کسب‌وکارت می‌رسن",
    15: "نزدیک‌ترینشون ۴ دقیقه با کسب‌وکارت فاصله دارن",
    30: "نزدیک‌ترینشون ۴ دقیقه • ۱۸ نفر همین امروز آماده‌ان",
    45: "با مترو و اتوبوس هم حساب کردیم",
  },
}

export const AREAS = ["مرزداران", "صادقیه", "ونک", "تجریش", "پونک", "سعادت‌آباد", "نارمک"]

/* ---------- Results (flat map) ---------- */

export type JobType = "full" | "part" | "remote"
export type CommuteMode = "walk" | "metro" | "bus"

export type NearbyJob = {
  id: string
  title: string
  company: string
  area: string
  salary: string
  minutes: number
  mode: CommuteMode
  type: JobType
  /** Pin spot on the flat map (390 × 520 view), or null when it only lives in the list. */
  pin: { x: number; y: number; label: string } | null
}

export const NEARBY_JOBS: NearbyJob[] = [
  { id: "n1", title: "حسابدار ارشد", company: "گروه آرمان", area: "مرزداران", salary: "۲۸ تا ۳۴ میلیون", minutes: 6, mode: "walk", type: "full", pin: { x: 30, y: 150, label: "حسابدار" } },
  { id: "n2", title: "برنامه‌نویس فرانت‌اند", company: "نوآوران پارس", area: "صادقیه", salary: "۴۰ تا ۵۵ میلیون", minutes: 8, mode: "metro", type: "full", pin: { x: 34, y: 286, label: "برنامه‌نویس" } },
  { id: "n3", title: "فروشنده‌ی فروشگاه", company: "پوشاک آرین", area: "مرزداران", salary: "۱۸ تا ۲۲ میلیون", minutes: 10, mode: "walk", type: "part", pin: { x: 236, y: 120, label: "فروشنده" } },
  { id: "n4", title: "انباردار", company: "ستاره پخش", area: "شهرک غرب", salary: "۱۶ تا ۲۰ میلیون", minutes: 12, mode: "bus", type: "full", pin: { x: 250, y: 300, label: "انباردار" } },
  { id: "n5", title: "پشتیبان مشتریان", company: "فین‌تک آوا", area: "دورکاری", salary: "۱۸ تا ۲۴ میلیون", minutes: 0, mode: "walk", type: "remote", pin: null },
  { id: "n6", title: "صندوقدار", company: "هایپر سبز", area: "مرزداران", salary: "۱۴ تا ۱۷ میلیون", minutes: 14, mode: "walk", type: "part", pin: null },
  { id: "n7", title: "طراح محصول", company: "استودیو رنگ", area: "دورکاری", salary: "۳۵ تا ۴۵ میلیون", minutes: 0, mode: "walk", type: "remote", pin: null },
]

export const TOP_ROLES = [
  { role: "فروشنده", count: 142 },
  { role: "حسابدار", count: 86 },
  { role: "صندوقدار", count: 58 },
  { role: "انباردار", count: 37 },
]

export const SEARCH_SUGGESTIONS: Record<Role, string[]> = {
  seeker: ["فروشنده", "حسابدار", "برنامه‌نویس", "صندوقدار", "انباردار", "دورکاری", "پاره‌وقت"],
  employer: ["فروشنده", "حسابدار", "صندوقدار", "انباردار", "پیک", "باریستا"],
}

/** What the voice demo «hears» when the browser has no speech recognition. */
export const VOICE_DEMO: Record<Role, string> = {
  seeker: "فروشندگی پاره‌وقت نزدیک خونه",
  employer: "دو تا فروشنده برای شیفت عصر",
}

/* ---------- The real map of Tehran ---------- */

/** [longitude, latitude] */
export type LngLat = [number, number]

/** Where each neighbourhood in the picker sits on the map (its main square or street). */
export const AREA_CENTER: Record<string, LngLat> = {
  مرزداران: [51.3575, 35.7377],
  صادقیه: [51.3322, 35.7183],
  ونک: [51.4097, 35.7575],
  تجریش: [51.4337, 35.8043],
  پونک: [51.331, 35.7617],
  "سعادت‌آباد": [51.3775, 35.779],
  نارمک: [51.501, 35.742],
}

/** Quiet place names drawn on the map (Persian, in the app's own type). */
export const MAP_LABELS: { name: string; at: LngLat; landmark?: boolean }[] = [
  { name: "برج میلاد", at: [51.3753, 35.7448], landmark: true },
  { name: "میدان آزادی", at: [51.338, 35.6997], landmark: true },
  { name: "پارک ملت", at: [51.4125, 35.7792], landmark: true },
  { name: "میدان انقلاب", at: [51.3913, 35.7009], landmark: true },
  { name: "میدان ولیعصر", at: [51.4072, 35.712], landmark: true },
  { name: "شهرک غرب", at: [51.372, 35.759] },
  { name: "یوسف‌آباد", at: [51.407, 35.733] },
  { name: "مرزداران", at: [51.3575, 35.7377] },
  { name: "صادقیه", at: [51.3322, 35.7183] },
  { name: "ونک", at: [51.4097, 35.7575] },
  { name: "تجریش", at: [51.4337, 35.8043] },
  { name: "پونک", at: [51.331, 35.7617] },
  { name: "سعادت‌آباد", at: [51.3775, 35.779] },
  { name: "نارمک", at: [51.501, 35.742] },
  { name: "ستارخان", at: [51.3555, 35.7095] },
  { name: "گیشا", at: [51.379, 35.7335] },
]

/** The whole city, where the camera starts before it dives into your neighbourhood. */
export const TEHRAN_OVERVIEW = { center: [51.392, 35.725] as LngLat, zoom: 9.8 }
export const TEHRAN_BOUNDS: [LngLat, LngLat] = [
  [51.05, 35.55],
  [51.72, 35.86],
]

/** Camera zoom per commute, chosen so the chosen ring fills the phone width. */
export const MAP_ZOOM: Record<Commute, number> = { 5: 14.6, 15: 13.7, 30: 13.15, 45: 12.8 }

/** Plane pixels (the 640 design plane) to metres on the ground. */
export const METERS_PER_PX = 4

/** Commute ring radius on the ground, in metres. */
export const RING_METERS: Record<Commute, number> = { 5: 400, 15: 800, 30: 1200, 45: 1520 }

/** A point `east` / `north` metres away from `from`. */
export function offsetBy(from: LngLat, east: number, north: number): LngLat {
  const lat = from[1] + north / 111_320
  const lng = from[0] + east / (111_320 * Math.cos((from[1] * Math.PI) / 180))
  return [lng, lat]
}

/** A design-plane point (640 plane, «you» at 320,320) placed around a real centre. */
export function planeToMap(center: LngLat, ax: number, ay: number): LngLat {
  return offsetBy(center, (ax - 320) * METERS_PER_PX, -(ay - 320) * METERS_PER_PX)
}

/** How far a commute of `minutes` reaches on the ground (metres), following the rings. */
function reach(minutes: number) {
  const stops: [number, number][] = [
    [0, 0],
    [5, 400],
    [15, 800],
    [30, 1200],
    [45, 1520],
  ]
  for (let i = 1; i < stops.length; i++) {
    const [m1, r1] = stops[i]
    const [m0, r0] = stops[i - 1]
    if (minutes <= m1) return r0 + ((minutes - m0) / (m1 - m0)) * (r1 - r0)
  }
  return stops[stops.length - 1][1]
}

/**
 * A pin on the real map: the direction comes from the design plane, the distance never less than what its
 * commute time reaches, so a 40-minute job really sits out by the 45-minute ring.
 */
export function pinToMap(center: LngLat, ax: number, ay: number, minutes: number): LngLat {
  const east = (ax - 320) * METERS_PER_PX
  const north = -(ay - 320) * METERS_PER_PX
  const planeDistance = Math.hypot(east, north) || 1
  const distance = Math.max(planeDistance, reach(minutes) * 0.86)
  return offsetBy(center, (east / planeDistance) * distance, (north / planeDistance) * distance)
}
