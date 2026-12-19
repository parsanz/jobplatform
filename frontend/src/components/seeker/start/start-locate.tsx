"use client"

import { LocateFixed, LocateOff, MapPinned } from "lucide-react"
import { useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

import { AREA_CENTER, AREAS, TEHRAN_BOUNDS, type LngLat } from "./start-data"
import { placeName } from "./start-world"

/** Where distances are measured from: the user's own spot, or a neighbourhood they picked. */
export type Home = { at: LngLat; name: string; source: "gps" | "picked" }

/** Before we know where home is, the city is seen around its landmark, the Milad Tower. */
export const CITY_CENTER: LngLat = [51.3753, 35.7448]

const KEY = "karjoor.home"
const SKIP = "karjoor.home.skip"
const EVENT = "karjoor-home"

function read(): string {
  try {
    return (localStorage.getItem(KEY) ?? "") + "|" + (sessionStorage.getItem(SKIP) ?? "")
  } catch {
    return "|"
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

/**
 * The saved home (kept on this device only) and whether the user chose to look around without one this
 * session. `ready` is false on the server and the first client paint, so nothing flashes before we know.
 */
export function useHome() {
  const raw = useSyncExternalStore(subscribe, read, () => "")
  const ready = raw !== ""
  const [stored, skip] = raw.split("|")
  let home: Home | null = null
  try {
    home = stored ? (JSON.parse(stored) as Home) : null
  } catch {
    home = null
  }
  const save = (next: Home | null) => {
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
      sessionStorage.removeItem(SKIP)
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
    window.dispatchEvent(new Event(EVENT))
  }
  const skipForNow = () => {
    try {
      sessionStorage.setItem(SKIP, "1")
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EVENT))
  }
  return { ready, home, skipped: skip === "1", save, skipForNow }
}

export function pickedHome(area: string): Home {
  return { at: AREA_CENTER[area] ?? CITY_CENTER, name: area, source: "picked" }
}

export type LocateResult = { ok: true; home: Home } | { ok: false; reason: "denied" | "outside" | "unavailable" }

/** Ask the browser where we are; only Tehran is on the map for now. */
export function locate(): Promise<LocateResult> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({ ok: false, reason: "unavailable" })
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const at: LngLat = [position.coords.longitude, position.coords.latitude]
        const [[west, south], [east, north]] = TEHRAN_BOUNDS
        if (at[0] < west || at[0] > east || at[1] < south || at[1] > north) {
          resolve({ ok: false, reason: "outside" })
          return
        }
        const name = placeName(at)
        resolve({ ok: true, home: { at, name: name === "این محدوده" ? "موقعیت من" : name, source: "gps" } })
      },
      (error) => resolve({ ok: false, reason: error.code === error.PERMISSION_DENIED ? "denied" : "unavailable" }),
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 10 * 60 * 1000 }
    )
  })
}

const CTA =
  "ios-press flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-medium text-white outline-none transition-colors duration-200 hover:bg-brand-deep focus-visible:ring-4 focus-visible:ring-brand/30 disabled:opacity-80"

/**
 * The first thing a new visitor is asked: where home is. One clear reason, one primary action; if location
 * is off (or outside the map) the same card turns into a neighbourhood picker, so nobody hits a dead end.
 */
export function LocateCard({
  open,
  seeker,
  onHome,
  onSkip,
}: {
  open: boolean
  seeker: boolean
  onHome: (home: Home) => void
  onSkip: () => void
}) {
  const [step, setStep] = useState<"ask" | "locating" | "pick">("ask")
  const [why, setWhy] = useState<"choice" | "denied" | "outside" | "unavailable">("choice")

  const useMine = async () => {
    setStep("locating")
    const result = await locate()
    if (result.ok) {
      onHome(result.home)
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
    : why === "outside"
      ? "فعلاً نقشه فقط برای تهرانه"
      : why === "choice"
        ? seeker
          ? "خونه‌ت کدوم محله‌ست؟"
          : "کسب‌وکارت کدوم محله‌ست؟"
        : "به موقعیتت دسترسی نداریم"
  const body = !picking
    ? `با موقعیتت، فاصله‌ی هر ${seeker ? "کار" : "نیرو"} رو دقیق حساب می‌کنیم. موقعیتت فقط روی همین گوشی می‌مونه.`
    : why === "choice"
      ? "فاصله‌ها رو از همین محله حساب می‌کنیم."
      : why === "outside"
        ? "یه محله‌ی تهران رو انتخاب کن تا فرصت‌هاش رو ببینی."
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
              {AREAS.slice(0, 6).map((area) => (
                <button
                  className="ios-press h-11 rounded-[14px] bg-[#f2f2f7] text-[14px] text-label outline-none transition-colors hover:bg-[#ebebf0] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  key={area}
                  onClick={() => onHome(pickedHome(area))}
                  type="button"
                >
                  {area}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              {why !== "outside" ? (
                <button className="h-10 text-[14px] text-ios-blue outline-none" onClick={useMine} type="button">
                  {why === "choice" ? "استفاده از موقعیت من" : "دوباره امتحان کن"}
                </button>
              ) : (
                <span />
              )}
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
