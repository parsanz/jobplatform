"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma */

import { TowerControl } from "lucide-react"
import { useMemo, useRef, useState, useSyncExternalStore } from "react"

import { faDigits, faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"

import { postedLabel } from "./start-deck"
import { CompanyLogo } from "./start-logos"

import { COMMUTE_STEPS, DENSITY, MAP_ZOOM, RING_METERS, offsetBy, planeToMap, type Commute, type LngLat, type Role } from "./start-data"
import type { Listing } from "./start-listing"
import type { Region } from "./start-regions"
import { TRIP_LABEL, countAround, distance, placeName, tripFrom } from "./start-world"
import { TehranMap, type Camera, type MapAnchor } from "./tehran-map"

const A = "/figma/start"
const BEARING = -18
const landmarkView = ({ at, view }: Region["landmark"], boost: number, padding: ScreenPadding): Camera => ({
  center: at,
  zoom: Math.min(18, (view?.zoom ?? 14.5) + boost),
  pitch: 58,
  bearing: view?.bearing ?? BEARING,
  padding,
})
/** Closer in = steeper look, farther out = more of a bird's-eye view. */
const TILT: Record<Commute, number> = { 5: 60, 15: 56, 30: 52, 45: 48 }
/** A point this close to home is still «home». */
const HOME_RADIUS = 250

const LABEL_SHADOW = "shadow-[0_8px_24px_rgb(0_0_0/0.04),0_1px_3px_rgb(0_0_0/0.04)]"

export type ScreenPadding = { top: number; bottom: number; left: number; right: number }

/** The top-down camera the results screens open on, so the hand-off between the two maps is seamless. */
export function flatCamera(center: LngLat, commute: Commute): Camera {
  return { center, zoom: MAP_ZOOM[commute] + 0.1, pitch: 0, bearing: 0 }
}

/** Is `focus` a place of its own (not just home)? */
export function isAway(home: LngLat, focus: LngLat | null): focus is LngLat {
  return focus !== null && distance(home, focus) > HOME_RADIUS
}

/** The place in focus: its name, what it holds and how far it is from home. */
export function describePlace(region: Region, home: LngLat, at: LngLat, role: Role, commute: Commute) {
  return { name: placeName(region, at), count: countAround(region, at, role, commute), trip: tripFrom(home, at) }
}

type SceneProps = {
  region: Region
  role: Role
  commute: Commute
  home: LngLat
  /** Where the user has panned or tapped to; null = home. */
  focus: LngLat | null
  listings: Listing[]
  /** When searching: frame all these results at once. */
  fitTo: LngLat[] | null
  selected: string | null
  /** Screen space covered by the hero (top) and the sheet / side panel, so the camera frames the open part. */
  padding: ScreenPadding
  /** True while the camera is still travelling to the neighbourhood (first visit or a new area). */
  intro: boolean
  /** Levelling out on the way to the results, or pulling away to the plain list. */
  leaving: "results" | "list" | null
  recenterKey: number
  /** The user has taken the camera (panned, zoomed, turned): keep it where they left it until something asks to move. */
  free: boolean
  /** We know where home is; without it there is no «you», no reach ring, and the camera shows the whole city. */
  homeKnown: boolean
  /** Home came from the phone's location. A picked neighbourhood is only an area: no «you» dot, no reach ring. */
  located: boolean
  /** The picked neighbourhood's name, marked at its centre instead of «you». */
  homeName: string
  /** Close enough (zoomed in, a tapped neighbourhood, or a search) to name the companies behind each opening. */
  detail: boolean
  /** A spot the user tapped: the camera glides in on it. */
  target: { at: LngLat; zoom: number; key: number } | null
  onSelect: (id: string, from: { x: number; y: number }) => void
  onArrive: () => void
  onUserMove: () => void
  onExplore: (at: LngLat, tapped: boolean, zoom: number) => void
  onShowHere: (from: { x: number; y: number }) => void
}

/**
 * «کار نزدیک تو» on the real city map. Home (blue, like every map app) sits inside the commute ring;
 * every opening is an orange Karjoor pin whose card lives in the sheet below: swipe the cards and the pin
 * lights up, tap a pin and its card comes forward. Pan anywhere or tap a spot to see what that place holds.
 */
export function CityScene({
  region,
  role,
  commute,
  home,
  focus,
  listings,
  fitTo,
  selected,
  padding,
  intro,
  leaving,
  recenterKey,
  free,
  homeKnown,
  located,
  homeName,
  detail,
  target,
  onSelect,
  onArrive,
  onUserMove,
  onExplore,
  onShowHere,
}: SceneProps) {
  // A wide screen has room to come closer, so the ring keeps the same presence as on a phone.
  const boost = useSyncExternalStore(
    subscribeWide,
    () => (window.matchMedia(WIDE).matches ? 0.6 : 0),
    () => 0
  )
  const { landmark } = region
  const tilt = TILT[commute]
  const away = isAway(home, focus)
  const center = away ? focus : home

  // First arrival is a dive; later trips across the city are flights.
  const landedOnce = useRef(false)
  const [arrivedCity, setArrivedCity] = useState(region.name)
  // A direct neighbourhood choice in another city first passes its landmark.
  const viaLandmark = intro && homeKnown && arrivedCity !== region.name && !target && !fitTo && !leaving
  const arrive = () => {
    landedOnce.current = true
    setArrivedCity(region.name)
    if (viaLandmark) return
    onArrive()
  }

  const fitKey = fitTo ? fitTo.map((at) => at.join(",")).join("|") : ""
  const fit = useMemo(
    () => (fitTo && fitTo.length > 0 ? frame(fitTo, fitPadding(padding)) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fitKey, padding]
  )

  const computed: Camera = useMemo(() => {
    if (leaving === "results") return flatCamera(center, commute)
    if (fit && !leaving) return { center: fit.center, zoom: fit.zoom, pitch: 24, bearing: BEARING, padding: fitPadding(padding) }
    if (leaving === "list") return { center, zoom: MAP_ZOOM[commute] - 1.6 + boost, pitch: 0, bearing: 0, padding }
    if (viaLandmark || (!homeKnown && !target)) return landmarkView(landmark, boost, padding)
    if (target) return { center: target.at, zoom: target.zoom, pitch: tilt, bearing: BEARING, padding }
    return { center, zoom: MAP_ZOOM[commute] - 0.25 + boost, pitch: tilt, bearing: BEARING, padding }
  }, [viaLandmark, landmark, boost, center, commute, fit, homeKnown, leaving, padding, target, tilt])

  // Once the user has the camera, only a real request (a new reach, a search, recentre, a new area, leaving)
  // moves it again; opening a card or exploring never yanks the map away from their zoom.
  const trigger = `${viaLandmark}|${intro}|${leaving}|${fitKey}|${commute}|${home.join(",")}|${recenterKey}|${boost}|${target?.key ?? 0}|${homeKnown}`
  const [held, setHeld] = useState({ trigger, camera: computed })
  const keep = free && held.trigger === trigger
  if (!keep && (held.trigger !== trigger || held.camera !== computed)) setHeld({ trigger, camera: computed })
  const camera = keep ? held.camera : computed

  const move = intro ? (landedOnce.current ? "fly" : "dive") : "ease"
  const duration = intro ? undefined : leaving === "results" ? 620 : leaving === "list" ? 560 : 1000
  const settled = !intro && !leaving

  const heatPoints = useMemo(() => scatter(center), [center])
  const anchors: MapAnchor[] = []

  // Place names (quiet), except the ones under «you» and under the focus.
  for (const label of region.places) {
    if ((!homeKnown || viaLandmark) && label.name === landmark.name) continue
    if ((homeKnown && distance(label.at, home) < 420) || (away && distance(label.at, focus) < 420)) continue
    anchors.push({
      id: `label-${label.name}`,
      at: label.at,
      z: 0,
      collide: 100 + (label.landmark ? 0 : 20),
      children: (
        <span
          className={cn(
            "map-label block w-max -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] leading-none",
            // Keep the RTL text centred on the same point used to clear the building.
            landmark.view && "absolute left-0 top-0",
            label.landmark ? "font-semibold text-label-secondary" : "font-medium text-label-tertiary"
          )}
          data-label="true"
          data-shown={settled}
        >
          {label.name}
        </span>
      ),
    })
  }

  if (!homeKnown || viaLandmark)
    anchors.push({
      id: `landmark-${region.name}`,
      at: landmark.at,
      model: !!(landmark.model || landmark.view?.footprint),
      z: 5,
      collide: 0,
      children: (
        // Sits just below the tower's foot, so the 3D tower stands clear above it.
        <div className="absolute left-0 top-0 -translate-x-1/2 translate-y-1.5">
          <div className="city-pin flex flex-col items-center gap-1" data-label="true" data-shown={settled || viaLandmark}>
            <span className="flex size-9 items-center justify-center rounded-full border-[2.5px] border-white bg-[#5e5ce6] text-white shadow-[0_2px_8px_rgb(60_50_160/0.35)]">
              <TowerControl aria-hidden="true" className="size-[18px]" strokeWidth={2} />
            </span>
            <span className="landmark-name whitespace-nowrap text-[14px] leading-none font-semibold text-label">{landmark.name}</span>
            <span className="landmark-name -mt-0.5 whitespace-nowrap text-[11px] leading-none text-label-secondary">
              {landmark.model ? (
                <a
                  aria-label={`${landmark.subtitle}، منبع مدل سه‌بعدی`}
                  className="pointer-events-auto hover:underline"
                  href={`/map/landmarks/credits.html#${landmark.model}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {landmark.subtitle}
                </a>
              ) : (
                landmark.subtitle
              )}
            </span>
          </div>
        </div>
      ),
    })

  // A picked neighbourhood: just its name at the centre, like a place label, never a «you are here».
  if (homeKnown && !located)
    anchors.push({
      id: "area-name",
      at: home,
      z: 2,
      // Pins come first; the name steps back when one stands on it.
      collide: 50,
      children: (
        <span
          className="map-label landmark-name block w-max -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[15px] leading-none font-semibold text-label"
          data-label="true"
          data-shown={settled}
        >
          {homeName}
        </span>
      ),
    })

  // You (home)
  if (homeKnown && located)
    anchors.push({
      id: "you",
      at: home,
      z: 2,
      children: (
        <div className="absolute -left-8 -top-8 size-16">
          <img alt="" className="city-radar absolute inset-0 size-full max-w-none" src={`${A}/pulse.svg`} />
          <img alt="" className="absolute inset-0 size-full max-w-none" src={`${A}/pulse.svg`} />
          <img alt="" className="absolute left-[15px] top-[15px] size-[34px] max-w-none" src={`${A}/you-ring.svg`} />
          <img
            alt=""
            className="city-you absolute left-[21px] top-[21px] size-[22px] max-w-none"
            data-intro={intro}
            src={`${A}/you-dot.svg`}
          />
        </div>
      ),
    })

  // Minute label on the near edge of the chosen ring (around home)
  for (const step of COMMUTE_STEPS) {
    const active = step === commute && settled && !fit
    if (!homeKnown || !located) continue
    anchors.push({
      id: `ring-${step}`,
      at: nearEdge(home, RING_METERS[step]),
      z: 3,
      children: (
        <span
          className={cn(
            "block w-max -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[10px] bg-ios-blue px-2 py-0.5 text-[11px] leading-[1.5] font-semibold text-white",
            "transition-[opacity,transform] duration-500 ease-out-expo",
            LABEL_SHADOW,
            active ? "scale-100 opacity-100 delay-500" : "scale-90 opacity-0"
          )}
        >
          {faDigits(step)} دقیقه
        </span>
      ),
    })
  }

  // Openings (or people): orange Karjoor pins, rising in a ripple from the centre
  listings.forEach((item, index) => {
    const active = item.id === selected
    // Nearest first, a beat apart and capped, so even a wide view settles in well under a second.
    const delay = `${60 + Math.min(index, 8) * 30}ms`
    const named = detail && item.kind === "job" && item.company
    // Minutes only mean something from a real location. Around a picked neighbourhood, naming that same
    // neighbourhood on every pin says nothing, so those say how fresh the opening is instead.
    const where =
      homeKnown && located ? `${faDigits(item.trip.minutes)} دقیقه` : homeKnown && item.area === homeName ? postedLabel(item.id) : item.area
    anchors.push({
      id: item.id,
      at: item.at,
      z: active ? 6 : 4,
      depth: true,
      collide: active ? -1 : 1 + index,
      children: (
        <PinSlot active={active} delay={delay} shown={settled}>
          <button
            aria-label={
              item.kind === "job" ? `${item.company}، ${item.role}، ${faDigits(item.trip.minutes)} دقیقه` : `${item.people} ${item.role}`
            }
            aria-pressed={active}
            className={cn(
              "ios-press pointer-events-auto relative flex items-center gap-2 rounded-[20px] py-[5px] ps-[5px] pe-3 outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40",
              "transition-[background-color,color,transform] duration-300 ease-out-expo",
              active ? "bg-brand-navy text-white" : "bg-white text-label"
            )}
            onClick={(event) => onSelect(item.id, centerOf(event.currentTarget))}
            tabIndex={settled ? 0 : -1}
            type="button"
          >
            {item.kind === "job" ? (
              <CompanyLogo name={item.company} size={30} />
            ) : (
              <span className={cn("flex size-[30px] items-center justify-center rounded-full", active ? "bg-white/20" : "bg-[#eef0fb]")}>
                <img alt="" className={cn("size-4", active && "brightness-0 invert")} src={`${A}/people-nearby.svg`} />
              </span>
            )}
            <span className="flex flex-col items-start gap-px whitespace-nowrap leading-[1.35]">
              <span className="text-[12.5px] font-semibold tracking-[-0.01em]">
                {named ? item.company : item.kind === "job" ? item.role : `${faNumber(item.people)} ${item.role}`}
              </span>
              <span className={cn("text-[10.5px] transition-colors duration-300", active ? "text-white/75" : "text-label-secondary")}>
                {named ? `${item.role} • ${where}` : item.kind === "job" ? where : "آماده‌ی کار"}
              </span>
            </span>
          </button>
        </PinSlot>
      ),
    })
  })

  // «Here»: the spot you went to, named, with what it holds and how far it is from home
  if (away) {
    const here = describePlace(region, home, focus, role, commute)
    anchors.push({
      id: "here",
      at: focus,
      z: 7,
      collide: -2,
      children: (
        <>
          <span
            aria-hidden="true"
            className="here-scan pointer-events-none absolute left-0 top-0 size-[260px] rounded-full border-2 border-brand-navy/25 bg-brand-navy/[0.06]"
            key={`scan-${focus[0]},${focus[1]}`}
          />
          <span className="here-dot absolute -left-[7px] -top-[7px] size-3.5 rounded-full border-[3px] border-white bg-brand-navy shadow-[0_1px_4px_rgb(0_0_0/0.25)]" />
          <div className="map-stand pb-3">
            <div className="city-pin" data-label="true" data-shown={settled} key={`${focus[0]},${focus[1]}`}>
              <button
                className={cn(
                  "ios-press pointer-events-auto flex flex-col items-center rounded-[18px] bg-white/92 px-3.5 py-2 backdrop-blur-[8px] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  LABEL_SHADOW
                )}
                onClick={(event) => onShowHere(centerOf(event.currentTarget))}
                tabIndex={settled ? 0 : -1}
                type="button"
              >
                <span className="whitespace-nowrap text-[14px] leading-[1.4] font-semibold text-label">{here.name}</span>
                <span className="whitespace-nowrap text-[11px] leading-[1.5] text-label-secondary">
                  {faNumber(here.count)} {role === "seeker" ? "فرصت" : "نفر"} • {faDigits(here.trip.minutes)} دقیقه{" "}
                  {TRIP_LABEL[here.trip.mode]}
                </span>
              </button>
            </div>
          </div>
        </>
      ),
    })
  }

  return (
    <TehranMap
      region={region}
      anchors={anchors}
      attribution={false}
      camera={camera}
      className="inset-0"
      duration={duration}
      heat={{ points: heatPoints, visible: role === "employer" && settled }}
      // Every visit opens above the landmark, flat and a little farther out, then dives in and tilts.
      initial={{ center: landmark.at, zoom: 12.3 + boost, pitch: 0, bearing: 0, padding }}
      move={move}
      onArrive={arrive}
      onExplore={onExplore}
      onUserMove={onUserMove}
      recenterKey={recenterKey}
      rings={{
        center: home,
        // A city-wide search isn't about the commute, so the reach rings step aside.
        guides: fit || !homeKnown || !located ? [] : COMMUTE_STEPS.map((step) => RING_METERS[step]),
        active: intro || fit || !homeKnown || !located ? 0 : RING_METERS[commute],
        organic: true,
      }}
    />
  )
}

/** Ground shadow + standing pin (bubble, white stem, orange base); a crowded pin rests as a small orange dot. */
export function PinSlot({
  shown,
  active = false,
  delay,
  children,
}: {
  shown: boolean
  active?: boolean
  delay: string
  children: React.ReactNode
}) {
  return (
    <>
      {/* A soft contact shadow where the pin meets the ground. */}
      <span
        aria-hidden="true"
        className="city-shadow pin-ground pointer-events-none left-0 top-0"
        data-shown={shown}
        style={{ transitionDelay: delay, "--pin-delay": delay } as React.CSSProperties}
      />
      <span
        aria-hidden="true"
        className="city-dot pointer-events-none left-0 top-0 size-2.5 rounded-full border-2 border-white bg-brand-navy"
        data-shown={false}
        style={{ transitionDelay: delay }}
      />
      <div className="map-stand">
        {/* One callout: bubble and tail share a single soft shadow and point straight at the spot. */}
        <div
          className="city-pin pin-callout flex flex-col items-center"
          data-active={active}
          data-label="true"
          data-shown={shown}
          style={{ transitionDelay: delay, "--pin-delay": delay } as React.CSSProperties}
        >
          {children}
          <span
            aria-hidden="true"
            className={cn(
              "pin-tail -mt-[7px] size-[11px] rotate-45 rounded-[3px] transition-colors duration-300 ease-out-expo",
              active ? "bg-brand-navy" : "bg-white"
            )}
          />
          <span aria-hidden="true" className="relative mt-[3px] -mb-[5px] size-2.5">
            {active ? <span className="pin-pulse absolute inset-0 rounded-full bg-brand-navy" /> : null}
            <span className="pin-point absolute inset-0 rounded-full border-2 border-white bg-brand-navy" />
          </span>
        </div>
      </div>
    </>
  )
}

/** Deterministic «people» points around the heat spots, so the heatmap looks the same on every visit. */
export function scatter(center: LngLat): LngLat[] {
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const points: LngLat[] = []
  for (const spot of DENSITY) {
    const middle = planeToMap(center, spot.x, spot.y)
    const spread = spot.size * 2.2
    for (let i = 0; i < 40; i++) {
      const r = Math.sqrt(-2 * Math.log(random() || 0.01)) * spread * 0.5
      const angle = random() * Math.PI * 2
      points.push(offsetBy(middle, Math.cos(angle) * r, Math.sin(angle) * r))
    }
  }
  return points
}

/** Pins stand above their spot, so a framed search leaves room for the tallest bubble on top. */
function fitPadding(padding: ScreenPadding): ScreenPadding {
  return { ...padding, top: padding.top + 60, left: padding.left + 24, right: padding.right + 24 }
}

/** A camera that shows every point: centred on them, zoomed so the farthest one still fits the open map area. */
function frame(points: LngLat[], padding: ScreenPadding) {
  const lng = points.reduce((sum, at) => sum + at[0], 0) / points.length
  const lat = points.reduce((sum, at) => sum + at[1], 0) / points.length
  const center: LngLat = [lng, lat]
  const radius = Math.max(250, ...points.map((at) => distance(at, center)))
  // The map may sit in a card, so measure the map itself rather than the window.
  const box = typeof document === "undefined" ? null : document.querySelector<HTMLElement>(".jobino-map")
  const width = (box?.clientWidth ?? 390) - padding.left - padding.right
  const height = (box?.clientHeight ?? 600) - padding.top - padding.bottom
  const metresPerPixel = (radius * 1.45) / Math.max(90, Math.min(width, height) / 2 - 20)
  const zoom = Math.log2((78271.5 * Math.cos((lat * Math.PI) / 180)) / metresPerPixel)
  return { center, zoom: Math.min(15, Math.max(11.5, zoom)) }
}

const WIDE = "(min-width: 1024px)"
function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** The point of a ring nearest the viewer (bottom of the screen), whatever way the map is turned. */
function nearEdge(center: LngLat, radius: number): LngLat {
  const azimuth = ((BEARING + 180) * Math.PI) / 180
  return offsetBy(center, Math.sin(azimuth) * radius, Math.cos(azimuth) * radius)
}

function centerOf(element: HTMLElement) {
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}
