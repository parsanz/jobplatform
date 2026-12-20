"use client"

import { LocateFixed, LocateOff, MapPinned } from "lucide-react"
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import type { LngLat } from "./start-data"
import { TEHRAN, type Place, type Region } from "./start-regions"
import { distance } from "./start-world"

export type Home = { city: string; at: LngLat; name: string; source: "gps" | "picked" }

const KEY = "karjoor.home"
const CITY = "karjoor.city"
const SKIP = "karjoor.home.skip"
const EVENT = "karjoor-home"

let temporary: string | null = null
function read(): string {
  if (temporary !== null) return temporary
  try {
    return [localStorage.getItem(KEY), localStorage.getItem(CITY), sessionStorage.getItem(SKIP)].join("|")
  } catch {
    return "||"
  }
}
function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback)
  window.addEventListener("storage", callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener("storage", callback)
  }
}

function parseHome(stored: string): Home | null {
  if (!stored) return null
  try {
    const home: Home = JSON.parse(stored)
    if (!Array.isArray(home.at) || home.at.length !== 2 || !home.at.every(Number.isFinite) || typeof home.name !== "string") return null
    return { ...home, city: home.city || TEHRAN.name }
  } catch {
    return null
  }
}

export function loadRegion(name: string) {
  if (name === TEHRAN.name) return Promise.resolve(TEHRAN)
  return import("./start-places").then(({ loadCity }) => loadCity(name))
}

function save(region: Region, next: Home | null) {
  try {
    if (next) {
      localStorage.setItem(KEY, JSON.stringify(next))
      localStorage.removeItem(CITY)
    } else {
      // A whole-city visit remembers the city without claiming to know where home is.
      localStorage.removeItem(KEY)
      localStorage.setItem(CITY, region.name)
    }
    sessionStorage.removeItem(SKIP)
    temporary = null
  } catch {
    // Private storage may be blocked. Keep the choice in this tab.
    temporary = next ? JSON.stringify(next) + "||" : "|" + region.name + "|"
  }
  window.dispatchEvent(new Event(EVENT))
}

export function useHome() {
  const raw = useSyncExternalStore(subscribe, read, () => "")
  const [stored, whole, skip] = raw.split("|")
  const home = useMemo(() => parseHome(stored), [stored])
  const city = home?.city ?? (whole || TEHRAN.name)
  const [region, setRegion] = useState(TEHRAN)
  const [failed, setFailed] = useState("")

  useEffect(() => {
    if (!home || home.city !== TEHRAN.name) return
    // Homes saved before the city picker all belonged to Tehran.
    try {
      if (!JSON.parse(stored).city && localStorage.getItem(KEY) === stored) localStorage.setItem(KEY, JSON.stringify(home))
    } catch {
      /* read-only storage */
    }
  }, [stored, home])

  useEffect(() => {
    if (!raw || region.name === city) return
    let ignore = false
    loadRegion(city)
      .then((next) => {
        if (!ignore) setRegion(next)
      })
      .catch(() => {
        if (!ignore) setFailed(city)
      })
    return () => {
      ignore = true
    }
  }, [city, region.name, raw])

  const select = (next: Region, value: Home | null) => {
    setRegion(next)
    save(next, value)
  }
  const skipForNow = () => {
    try {
      sessionStorage.setItem(SKIP, "1")
    } catch {
      temporary = "||1"
    }
    window.dispatchEvent(new Event(EVENT))
  }

  return {
    ready: !!raw && region.name === city,
    failed: failed === city,
    city,
    region,
    home,
    skipped: skip === "1" || !!whole,
    select,
    skipForNow,
  }
}

export function pickedHome(region: Region, area: Place): Home {
  return { city: region.name, at: area.at, name: area.name, source: "picked" }
}

type LocateResult = { ok: true; region: Region; home: Home | null } | { ok: false; reason: "denied" | "unavailable" }

export async function locate(): Promise<LocateResult> {
  if (!navigator.geolocation) return { ok: false, reason: "unavailable" }
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 9000, maximumAge: 0 })
    )
    const at: LngLat = [position.coords.longitude, position.coords.latitude]
    const { cityAt, loadCity } = await import("./start-places")
    const { city, inside } = cityAt(at)
    const region = await loadCity(city.name)
    if (!inside) {
      showToast("این‌جا هنوز روی نقشه نیست؛ نزدیک‌ترین شهر رو نشونت دادیم")
      return { ok: true, region, home: null }
    }
    const nearest = region.areas.reduce((a, b) => (distance(at, a.at) <= distance(at, b.at) ? a : b))
    return { ok: true, region, home: { city: region.name, at, name: nearest.name, source: "gps" } }
  } catch (error) {
    return { ok: false, reason: (error as GeolocationPositionError)?.code === 1 ? "denied" : "unavailable" }
  }
}

const CTA =
  "ios-press flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-medium text-white outline-none transition-colors duration-200 hover:bg-brand-deep focus-visible:ring-4 focus-visible:ring-brand/30 disabled:opacity-80"

/**
 * The first thing a new visitor is asked: where home is. One clear reason, one primary action; if location
 * is off the same card turns into a neighbourhood picker, so nobody hits a dead end.
 */
export function LocateCard({
  open,
  seeker,
  region,
  onChoose,
  onHome,
  onSkip,
}: {
  open: boolean
  seeker: boolean
  region: Region
  onChoose: () => void
  onHome: (region: Region, home: Home | null) => void
  onSkip: () => void
}) {
  const [step, setStep] = useState<"ask" | "locating" | "pick">("ask")
  const [why, setWhy] = useState<"choice" | "denied" | "unavailable">("choice")

  const useMine = async () => {
    setStep("locating")
    const result = await locate()
    if (result.ok) {
      setStep("ask")
      onHome(result.region, result.home)
      return
    }
    setWhy(result.reason)
    setStep("pick")
  }

  const picking = step === "pick"
  const title = !picking
    ? seeker
      ? "کارهای نزدیک خونه‌ت رو نشونت بدیم؟"
      : "نیروهای نزدیک کسب‌وکارت رو نشونت بدیم؟"
    : why === "choice"
      ? seeker
        ? "خونه‌ت کدوم محله‌ست؟"
        : "کسب‌وکارت کدوم محله‌ست؟"
      : "به موقعیتت دسترسی نداریم"
  const body = !picking
    ? `با موقعیتت، فاصله‌ی هر ${seeker ? "کار" : "نیرو"} رو دقیق حساب می‌کنیم. موقعیتت فقط روی همین گوشی می‌مونه.`
    : why === "choice"
      ? "فاصله‌ها رو از همین محله حساب می‌کنیم."
      : "اشکالی نداره؛ محله‌ت رو انتخاب کن تا فاصله‌ها رو از همون‌جا حساب کنیم."

  return (
    <section
      aria-labelledby="locate-title"
      className={cn(
        "absolute inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[464px] rounded-[34px] bg-white px-5 pt-6 pb-5",
        "shadow-[0_0_1px_rgb(0_0_0/0.12),0_24px_60px_rgb(20_30_80/0.18)] transition-[opacity,transform] duration-500 ease-ios",
        "lg:start-6 lg:end-auto lg:bottom-6 lg:mx-0 lg:w-[430px]",
        open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+40px)] opacity-0"
      )}
      inert={!open}
      role="dialog"
    >
      <div className="animate-in fade-in duration-300" key={picking ? "pick" : "ask"}>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-14 items-center justify-center rounded-[18px]",
            picking && why !== "choice" ? "bg-[#f2f2f7] text-label-secondary" : "bg-ios-blue/10 text-ios-blue"
          )}
        >
          {picking ? (
            why === "choice" ? (
              <MapPinned className="size-7" strokeWidth={1.8} />
            ) : (
              <LocateOff className="size-7" strokeWidth={1.8} />
            )
          ) : (
            <LocateFixed className={cn("size-7", step === "locating" && "animate-pulse")} strokeWidth={1.8} />
          )}
        </span>
        <h2 className="mt-4 text-[20px] leading-[1.4] font-semibold text-label" id="locate-title">
          {title}
        </h2>
        <p className="mt-1 text-[14px] leading-[1.7] text-label-secondary">{body}</p>

        {picking ? (
          <>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {region.areas.slice(0, 6).map((area) => (
                <button
                  className="ios-press h-11 rounded-[14px] bg-[#f2f2f7] text-[14px] text-label outline-none transition-colors hover:bg-[#ebebf0] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  key={area.name}
                  onClick={() => onHome(region, pickedHome(region, area))}
                  type="button"
                >
                  {area.name}
                </button>
              ))}
            </div>
            <button className="mt-2 h-10 w-full text-[14px] text-ios-blue outline-none" onClick={onChoose} type="button">
              بقیه‌ی شهرها و محله‌ها
            </button>
            <div className="flex items-center justify-between">
              <button className="h-10 text-[14px] text-ios-blue outline-none" onClick={useMine} type="button">
                {why === "choice" ? "استفاده از موقعیت من" : "دوباره امتحان کن"}
              </button>
              <button className="h-10 text-[14px] text-label-secondary outline-none" onClick={onSkip} type="button">
                فعلاً کل شهر رو ببینم
              </button>
            </div>
          </>
        ) : (
          <>
            <button className={cn(CTA, "mt-5")} disabled={step === "locating"} onClick={useMine} type="button">
              {step === "locating" ? "در حال پیدا کردن…" : "استفاده از موقعیت من"}
            </button>
            <button
              className="mt-1 h-11 w-full text-[15px] text-ios-blue outline-none"
              onClick={() => {
                setWhy("choice")
                setStep("pick")
              }}
              type="button"
            >
              خودم محله رو انتخاب می‌کنم
            </button>
          </>
        )}
      </div>
    </section>
  )
}
