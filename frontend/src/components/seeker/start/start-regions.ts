import type { LngLat } from "./start-data"

export type Place = { name: string; at: LngLat; landmark?: boolean }
export type CityInfo = { name: string; center: LngLat; bounds: [LngLat, LngLat] }
export type CityDetails = {
  areas: Place[]
  nearby?: LngLat[]
  landmark: Place & {
    model?: import("./landmarks/layer").LandmarkModel
    view?: { zoom: number; bearing: number; footprint?: [number, number] }
  }
  places: Place[]
}
export type Region = CityInfo &
  CityDetails & {
    overview: { center: LngLat; zoom: number }
    landmark: Place & { subtitle: string }
    mapLabels: Place[]
  }

export function regionFor(city: CityInfo, details: CityDetails): Region {
  const { landmark, areas } = details
  const places = [{ ...landmark, landmark: true }, ...details.places, ...areas]
  const [[west, south], [east, north]] = city.bounds
  const span = Math.max(east - west, (north - south) / Math.cos((city.center[1] * Math.PI) / 180))
  return {
    ...city,
    overview: { center: city.center, zoom: Math.floor(Math.log2((360 * 320) / (512 * span)) * 10) / 10 },
    landmark: { ...landmark, subtitle: `نماد ${city.name}` },
    nearby: details.nearby,
    areas,
    places,
    mapLabels: places,
  }
}

// Keep the original label order and the square's separate picker name.
const tajrish: Place = { name: "تجریش", at: [51.4337, 35.8043] }
const places: Place[] = [
  { name: "برج میلاد", at: [51.3753, 35.7448], landmark: true },
  { name: "میدان آزادی", at: [51.338, 35.6997], landmark: true },
  { name: "پارک ملت", at: [51.4125, 35.7792], landmark: true },
  { name: "میدان انقلاب", at: [51.3913, 35.7009], landmark: true },
  { name: "میدان ولیعصر", at: [51.4072, 35.712], landmark: true },
  { name: "میدان تجریش", at: tajrish.at, landmark: true },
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
const byName = new Map([...places, tajrish].map((place) => [place.name, place]))
const named = (name: string) => byName.get(name)!

export const TEHRAN: Region = {
  name: "تهران",
  center: [51.405, 35.715],
  bounds: [
    [51.05, 35.55],
    [51.72, 35.86],
  ],
  overview: { center: [51.392, 35.725], zoom: 9.8 },
  landmark: { ...named("برج میلاد"), subtitle: "نماد تهران" },
  areas: ["مرزداران", "صادقیه", "ونک", "تجریش", "پونک", "سعادت‌آباد", "نارمک"].map(named),
  places,
  mapLabels: [
    "برج میلاد",
    "میدان آزادی",
    "پارک ملت",
    "میدان انقلاب",
    "میدان ولیعصر",
    "شهرک غرب",
    "یوسف‌آباد",
    "مرزداران",
    "صادقیه",
    "ونک",
    "تجریش",
    "پونک",
    "سعادت‌آباد",
    "نارمک",
    "ستارخان",
    "گیشا",
  ].map(named),
}
