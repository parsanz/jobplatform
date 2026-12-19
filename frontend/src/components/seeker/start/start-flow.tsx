"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma / brand files */

import { Bookmark, ChevronDown, ChevronLeft, ChevronRight, Hand, MapPin, Search, X } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"

import { OptionRow } from "@/components/ios/form"
import { Sheet } from "@/components/ios/sheet"
import { SeekerTabBar } from "@/components/layout/seeker-tab-bar"
import { faDigits, faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { StartDeck, type DeckOrigin } from "./start-deck"
import { AREA_CENTER, AREAS, MAP_ZOOM, COMMUTE_STEPS, COUNTS, type Commute, type LngLat, type Role } from "./start-data"
import { EmployerTabBar } from "./start-employer-tabs"
import { headlineCount, listingsFor, type Listing } from "./start-listing"
import { CompanyLogo } from "./start-logos"
import { PROVINCES } from "./start-places"
import { StartResults } from "./start-results"
import { CityScene, describePlace, isAway, type ScreenPadding } from "./start-scene"
import { TRIP_LABEL } from "./start-world"

const A = "/figma/start"
const FLY_MS = 620

/** Suggested jobs under the search bar; picking one shows exactly those on the map and lifts the glass card. */
const SUGGESTIONS = ["فروشنده", "حسابدار", "برنامه‌نویس", "باریستا", "طراح گرافیک", "انباردار", "صندوقدار", "راننده‌ی پخش"]

/** What the map keeps clear, so pins never hide behind the hero or the card. */
const PAD = {
  phone: { closed: { top: 300, bottom: 150, left: 0, right: 0 }, open: { top: 196, bottom: 392, left: 0, right: 0 } },
  wide: { closed: { top: 90, bottom: 40, left: 0, right: 480 }, open: { top: 90, bottom: 40, left: 0, right: 480 } },
} satisfies Record<string, Record<string, ScreenPadding>>

const SHEET_GLASS: React.CSSProperties = {
  background: "linear-gradient(180deg, rgb(255 255 255 / 0.82), rgb(255 255 255 / 0.70))",
  border: "1px solid rgb(255 255 255 / 0.8)",
  boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.95), 0 24px 60px rgb(20 30 80 / 0.16), 0 0 1px rgb(0 0 0 / 0.10)",
  WebkitBackdropFilter: "blur(30px) saturate(190%)",
  backdropFilter: "blur(30px) saturate(190%)",
}

/**
 * Karjoor's front door, in two calm states.
 * 1. Explore: the full map of your neighbourhood under the home screen's living gradient, with one line
 *    that says what this is, a rounded search bar (where to look sits at its end) and suggested jobs.
 * 2. Results: pick a suggestion, search, or tap a pin and a glass card rises from the bottom with those
 *    openings; the map makes room and frames them. Swipe the card down (or tap the map) to go back.
 */
export function StartFlow() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const view = params.get("view") === "jobs" ? "jobs" : params.get("view") === "talent" ? "talent" : "map"

  const [role, setRole] = useState<Role>(view === "talent" || params.get("as") === "employer" ? "employer" : "seeker")
  const [commute, setCommute] = useState<Commute>(15)
  const [query, setQuery] = useState("")
  const deferredQuery = useDeferredValue(query)
  const searching = deferredQuery.trim().length > 0
  const [selected, setSelected] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [openCount, setOpenCount] = useState(0)
  const [intro, setIntro] = useState(true)
  const [leaving, setLeaving] = useState<"results" | null>(null)
  const [moved, setMoved] = useState(false)
  const [recenterKey, setRecenterKey] = useState(0)
  const [city, setCity] = useState("تهران")
  const [area, setArea] = useState(AREAS[0])
  const [placeOpen, setPlaceOpen] = useState(false)
  const [focus, setFocus] = useState<LngLat | null>(null)
  const [panning, setPanning] = useState(false)
  /** The zoom the user left the map at (null = as we framed it). */
  const [zoom, setZoom] = useState<number | null>(null)
  /** Has the user moved the map yet? Until then the pill teaches «drag the map». */
  const [explored, setExplored] = useState(false)
  const [deck, setDeck] = useState<{ items: Listing[]; title: string; subtitle: string; origin: DeckOrigin | null } | null>(null)
  const deckId = params.get("deck")

  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false
  )
  const padding = PAD[wide ? "wide" : "phone"][open ? "open" : "closed"]
  const seeker = role === "seeker"

  const home = AREA_CENTER[area] ?? AREA_CENTER["مرزداران"]
  // Zoomed out = a wider look, so more of the city counts even if the centre barely moved.
  const zoomedOut = zoom === null ? 0 : Math.max(0, MAP_ZOOM[commute] - 0.25 + (wide ? 0.6 : 0) - zoom)
  const reach = Math.round(Math.min(7000, Math.max(700, 1500 * Math.pow(2, zoomedOut))))
  const away = focus !== null && (isAway(home, focus) || zoomedOut > 0.6) && !searching
  const here = away ? describePlace(home, focus, role, commute) : null
  const listings = useMemo(
    () => listingsFor({ role, home, focus: away ? focus : null, commute, query: deferredQuery, reach }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, home, away, focus?.[0], focus?.[1], commute, deferredQuery, reach]
  )
  const fitTo = useMemo(() => (searching && listings.length > 0 ? listings.map((item) => item.at) : null), [searching, listings])
  const activeId = listings.some((item) => item.id === selected) ? selected : open ? (listings[0]?.id ?? null) : null
  const total = searching ? listings.length : headlineCount(here ? here.count : COUNTS[role][commute], "")
  const count = useRolling(intro ? 0 : total)
  const placeLabel = here ? here.name : area

  /* ---------- Card ---------- */
  const railRef = useRef<HTMLDivElement>(null)
  const steering = useRef(0)
  const lift = () => {
    setOpen((was) => {
      if (!was) setOpenCount((n) => n + 1)
      return true
    })
  }
  const close = useCallback(() => {
    setOpen(false)
    setSelected(null)
  }, [])

  /* ---------- Map ---------- */
  const arrive = useCallback(() => setIntro(false), [])
  const userMoved = useCallback(() => {
    setMoved(true)
    setPanning(true)
    setExplored(true)
  }, [])
  const explore = useCallback(
    (at: LngLat, tapped: boolean, nextZoom: number) => {
      setPanning(false)
      if (leaving || view !== "map") return
      // A tap on the map only puts the card away; it never moves the camera.
      if (tapped) {
        if (open) close()
        return
      }
      setMoved(true)
      setZoom(nextZoom)
      setFocus(at)
    },
    [close, leaving, open, view]
  )
  /* ---------- A place's cards, one at a time ---------- */
  const deckTitle = searching ? deferredQuery.trim() : seeker ? `فرصت‌های ${placeLabel}` : `نیروهای ${placeLabel}`
  const deckSubtitle = searching
    ? `${faNumber(listings.length)} فرصت در ${city} • نزدیک‌ترها اول`
    : here
      ? `نزدیک‌ترین ${faNumber(listings.length)} ${seeker ? "فرصت" : "گروه"} • ${faDigits(here.trip.minutes)} دقیقه ${TRIP_LABEL[here.trip.mode]} از ${seeker ? "خونه‌ت" : "کسب‌وکارت"}`
      : `${faNumber(listings.length)} ${seeker ? "فرصت" : "گروه"} تا ${faDigits(commute)} دقیقه از ${seeker ? "خونه‌ت" : "کسب‌وکارت"}`
  const openDeck = (id: string | null, origin: DeckOrigin | null) => {
    if (listings.length === 0) return
    setSelected(id)
    setDeck({ items: listings, title: deckTitle, subtitle: deckSubtitle, origin })
    const next = new URLSearchParams(params.toString())
    next.set("deck", id ?? listings[0].id)
    window.history.pushState(null, "", `${pathname}?${next.toString()}`)
  }
  const closeDeck = useCallback(() => {
    if (window.history.length > 1 && deck) window.history.back()
    else {
      const next = new URLSearchParams(params.toString())
      next.delete("deck")
      const rest = next.toString()
      window.history.replaceState(null, "", rest ? `${pathname}?${rest}` : pathname)
    }
  }, [deck, params, pathname])
  const selectFromMap = (id: string, from: DeckOrigin) => openDeck(id, from)
  const recenter = () => {
    setMoved(false)
    setFocus(null)
    setZoom(null)
    setRecenterKey((key) => key + 1)
  }

  const search = (next: string) => {
    setQuery(next)
    setFocus(null)
    setSelected(null)
    if (next.trim()) lift()
    else close()
  }

  /* Swiping the cards lights up their pins */
  const frame = useRef(0)
  const onRailScroll = () => {
    if (steering.current || wide) return
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const rail = railRef.current
      if (!rail) return
      const edge = rail.getBoundingClientRect().right - 20
      let best: string | null = null
      let bestGap = Infinity
      rail.querySelectorAll<HTMLElement>("[data-card]").forEach((card) => {
        const gap = Math.abs(card.getBoundingClientRect().right - edge)
        if (gap < bestGap) {
          bestGap = gap
          best = card.dataset.card ?? null
        }
      })
      if (best) setSelected(best)
    })
  }
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const listKey = listings.map((item) => item.id).join("|")
  useEffect(() => {
    if (!steering.current) railRef.current?.scrollTo({ left: 0, top: 0, behavior: "smooth" })
  }, [listKey])

  /* Drag the card down to put it away */
  const sheetRef = useRef<HTMLElement>(null)
  const drag = useRef<{ y: number; dy: number } | null>(null)
  const onGrabStart = (event: React.PointerEvent) => {
    if (wide) return
    drag.current = { y: event.clientY, dy: 0 }
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }
  const onGrabMove = (event: React.PointerEvent) => {
    const state = drag.current
    const sheet = sheetRef.current
    if (!state || !sheet) return
    state.dy = Math.max(0, event.clientY - state.y)
    sheet.style.transition = "none"
    sheet.style.transform = `translate3d(0, ${state.dy}px, 0)`
  }
  const onGrabEnd = () => {
    const state = drag.current
    const sheet = sheetRef.current
    drag.current = null
    if (!state || !sheet) return
    sheet.style.transition = ""
    sheet.style.transform = ""
    if (state.dy > 80) close()
  }

  /* ---------- Navigation ---------- */
  useEffect(() => {
    if (view === "map") setLeaving(null)
  }, [view])
  const flyTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(flyTimer.current), [])
  const showResults = () => {
    setLeaving("results")
    setMoved(false)
    window.clearTimeout(flyTimer.current)
    flyTimer.current = window.setTimeout(() => {
      router.push(`${pathname}?view=${seeker ? "jobs" : "talent"}`, { scroll: false })
    }, FLY_MS)
  }
  const backToMap = useCallback(() => router.push(pathname, { scroll: false }), [pathname, router])

  const pickRole = (next: Role) => {
    if (next === role) return
    setRole(next)
    setQuery("")
    close()
  }

  const pickPlace = (nextCity: string, nextArea?: string) => {
    setPlaceOpen(false)
    setCity(nextCity)
    if (nextCity !== "تهران") {
      showToast(`فرصت‌های ${nextCity} به‌زودی روی نقشه میاد`)
      return
    }
    if (nextArea && nextArea !== area) {
      setArea(nextArea)
      setMoved(false)
      setFocus(null)
      setZoom(null)
      setIntro(true)
    }
  }

  const gone = leaving !== null || view !== "map"

  return (
    <div className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[#edf0f6]">
      <CityScene
        commute={commute}
        fitTo={fitTo}
        focus={away ? focus : null}
        home={home}
        intro={intro}
        leaving={leaving}
        listings={listings}
        onArrive={arrive}
        onExplore={explore}
        onSelect={selectFromMap}
        onShowHere={(from) => openDeck(listings[0]?.id ?? null, from)}
        free={moved}
        onUserMove={userMoved}
        padding={padding}
        recenterKey={recenterKey}
        role={role}
        selected={activeId}
      />

      {/* The home screen's living gradient, melting into the map */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)] transition-[height,opacity] duration-700 ease-ios",
          open ? "h-[230px]" : "h-[350px]",
          "lg:h-[400px] lg:[mask-image:linear-gradient(to_bottom,black_45%,transparent)]",
          gone && "opacity-0"
        )}
      >
        <div className="mesh-gradient absolute inset-0" />
        <div className="mesh-grain absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-white/0" />
      </div>

      {/* ---------- Hero: who, what, where ---------- */}
      <header
        className="start-leave absolute inset-x-0 top-0 z-20 mx-auto max-w-[480px] px-4 pt-[max(48px,calc(env(safe-area-inset-top)+6px))] lg:start-6 lg:end-auto lg:top-[104px] lg:mx-0 lg:w-[430px] lg:max-w-none lg:px-0 lg:pt-0"
        data-gone={gone}
      >
        <div className="start-rise flex h-10 items-center justify-between px-1 lg:px-0">
          <img
            alt="کارجور"
            className="h-[34px] w-auto drop-shadow-[0_1px_0_rgb(255_255_255/0.9)] lg:hidden"
            height={34}
            src="/brand/karjoor-logo.png"
            width={85}
          />
          <div aria-label="نقش" className="flex rounded-full bg-white/50 p-[3px] backdrop-blur-md" role="radiogroup">
            {(["seeker", "employer"] as const).map((item) => (
              <button
                aria-checked={role === item}
                className={cn(
                  "h-[30px] rounded-full px-3.5 text-[12px] outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  role === item ? "bg-white font-medium text-label shadow-[0_1px_3px_rgb(0_0_0/0.10)]" : "text-label/65"
                )}
                key={item}
                onClick={() => pickRole(item)}
                role="radio"
                type="button"
              >
                {item === "seeker" ? "دنبال کارم" : "دنبال نیرو"}
              </button>
            ))}
          </div>
        </div>

        {/* The line that says what this place is; it bows out when the card rises */}
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-500 ease-ios lg:grid-rows-[1fr] lg:opacity-100",
            open ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
          )}
        >
          <div className="min-h-0 overflow-hidden px-1 lg:px-0">
            <h1
              className="start-rise pt-4 text-[28px] leading-[1.35] font-medium tracking-[-0.01em] text-label lg:text-[32px]"
              key={role}
              style={{ animationDelay: "60ms" }}
            >
              {seeker ? (
                <>
                  کار نزدیک خونه‌ت رو
                  <br />
                  اینجا پیدا کن
                </>
              ) : (
                <>
                  نیروی نزدیک کسب‌وکارت رو
                  <br />
                  اینجا پیدا کن
                </>
              )}
            </h1>
            <p
              className="start-rise mt-1 flex items-center gap-1.5 text-[14px] leading-[1.6] text-label/60 tabular-nums"
              style={{ animationDelay: "100ms" }}
            >
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#34c759]/50 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-[#34c759]" />
              </span>
              <span>
                <span className="text-label">{faNumber(count)}</span> {seeker ? "آگهی فعال" : "نفر آماده‌ی کار"}{" "}
                {here ? `در ${here.name}` : `اطراف ${placeLabel}`}
              </span>
            </p>
          </div>
        </div>

        {/* Search: rounded, light, and where to look at its end */}
        <form
          className="start-rise mt-4 flex h-[50px] items-center rounded-full border border-white/80 bg-white/78 ps-4 pe-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_10px_30px_rgb(30_50_120/0.10)] backdrop-blur-xl backdrop-saturate-150 transition-shadow duration-300 focus-within:shadow-[0_0_0_4px_rgb(0_122_255/0.14),0_10px_30px_rgb(30_50_120/0.10)]"
          onSubmit={(event) => {
            event.preventDefault()
            ;(document.activeElement as HTMLElement | null)?.blur()
          }}
          role="search"
          style={{ animationDelay: "140ms" }}
        >
          <Search aria-hidden="true" className="size-[18px] shrink-0 text-label-secondary" strokeWidth={2} />
          <input
            aria-label={seeker ? "جست‌وجوی کار" : "جست‌وجوی نیرو"}
            className="h-full min-w-0 flex-1 bg-transparent ps-2.5 text-[15px] text-label outline-none placeholder:text-label-tertiary [&::-webkit-search-cancel-button]:hidden"
            enterKeyHint="search"
            onChange={(event) => search(event.target.value)}
            placeholder={seeker ? "چه کاری؟" : "چه نیرویی؟"}
            type="search"
            value={query}
          />
          {query ? (
            <button
              aria-label="پاک کردن"
              className="ios-press flex size-8 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              onClick={() => search("")}
              type="button"
            >
              <span className="flex size-[17px] items-center justify-center rounded-full bg-[#c7c7cc]">
                <X aria-hidden="true" className="size-[11px] text-white" strokeWidth={3} />
              </span>
            </button>
          ) : null}
          <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-black/10" />
          <button
            aria-label={`محدوده: ${city}، تغییر`}
            className="ios-press flex h-[38px] shrink-0 items-center gap-1 rounded-full ps-2.5 pe-3 text-[14px] text-label outline-none transition-colors hover:bg-black/[0.04] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={() => setPlaceOpen(true)}
            type="button"
          >
            <MapPin aria-hidden="true" className="size-4 text-ios-blue" strokeWidth={2} />
            {city}
            <ChevronDown aria-hidden="true" className="size-3.5 text-label-tertiary" strokeWidth={2.4} />
          </button>
        </form>

        {/* Suggested jobs */}
        <div
          className="start-rise -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
          style={{ animationDelay: "180ms" }}
        >
          {SUGGESTIONS.map((item) => {
            const on = query.trim() === item
            return (
              <button
                aria-pressed={on}
                className={cn(
                  "ios-press h-9 shrink-0 rounded-full px-4 text-[13px] outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  on
                    ? "bg-ios-blue font-medium text-white shadow-[0_6px_16px_rgb(0_122_255/0.25)]"
                    : "border border-white/70 bg-white/60 text-label backdrop-blur-md hover:bg-white/80"
                )}
                key={item}
                onClick={() => search(on ? "" : item)}
                type="button"
              >
                {item}
              </button>
            )
          })}
        </div>
      </header>

      {/* ---------- Explore state: one quiet invitation instead of a box ---------- */}
      <button
        className={cn(
          "liquid-glass ios-press absolute inset-x-0 bottom-[calc(max(12px,env(safe-area-inset-bottom))+84px)] z-20 mx-auto flex h-11 w-fit items-center gap-2 rounded-full ps-4 pe-3 text-[14px] text-label outline-none",
          "transition-[opacity,transform] duration-500 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40 lg:start-[478px] lg:end-6 lg:bottom-8",
          open || gone || intro || panning ? "pointer-events-none translate-y-4 opacity-0" : "translate-y-0 opacity-100"
        )}
        onClick={lift}
        tabIndex={open ? -1 : 0}
        type="button"
      >
        {explored ? (
          <span className="start-rise flex items-center gap-2 tabular-nums" key="count">
            <span>
              <span className="font-medium">{faNumber(total)}</span> {seeker ? "فرصت" : "نفر"} {here ? `در ${here.name}` : "همین اطراف"}
            </span>
            <ChevronDown aria-hidden="true" className="size-4 rotate-180 text-label-secondary" strokeWidth={2.2} />
          </span>
        ) : (
          <span className="flex items-center gap-2" key="hint">
            <Hand aria-hidden="true" className="drag-hint size-[18px] text-ios-blue" strokeWidth={1.9} />
            {seeker ? "نقشه رو بکش، کارهای هر محله رو ببین" : "نقشه رو بکش، نیروهای هر محله رو ببین"}
          </span>
        )}
      </button>

      <button
        aria-label="برگشت به موقعیت من"
        className={cn(
          "liquid-glass ios-press absolute end-4 z-20 flex size-11 items-center justify-center rounded-full outline-none transition-[opacity,transform,bottom] duration-500 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40 lg:end-6 lg:bottom-8",
          open ? "bottom-[calc(max(8px,env(safe-area-inset-bottom))+336px)]" : "bottom-[calc(max(12px,env(safe-area-inset-bottom))+84px)]",
          moved && !gone ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0"
        )}
        onClick={recenter}
        tabIndex={moved ? 0 : -1}
        type="button"
      >
        <img alt="" className="size-5" src={`${A}/gps.svg`} />
      </button>

      {/* ---------- Results: the glass card ---------- */}
      <section
        aria-hidden={!open}
        aria-label={seeker ? "فرصت‌ها" : "نیروها"}
        className={cn(
          "absolute inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-[464px] rounded-[38px] pb-4",
          "transition-[transform,opacity] duration-[560ms] ease-ios will-change-transform",
          "lg:start-6 lg:end-auto lg:top-[372px] lg:bottom-6 lg:mx-0 lg:flex lg:w-[430px] lg:max-w-none lg:flex-col",
          open && !gone ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+40px)] opacity-0"
        )}
        inert={!open}
        ref={sheetRef}
        style={SHEET_GLASS}
      >
        <div
          className="cursor-grab touch-none pt-2 active:cursor-grabbing"
          onPointerCancel={onGrabEnd}
          onPointerDown={onGrabStart}
          onPointerMove={onGrabMove}
          onPointerUp={onGrabEnd}
        >
          <span aria-hidden="true" className="mx-auto block h-[5px] w-9 rounded-full bg-black/[0.15] lg:hidden" />
          <div className="flex items-start justify-between gap-3 px-5 pt-3">
            <div className="min-w-0">
              <h2 className="truncate text-[20px] leading-[1.4] font-medium text-label">
                {searching ? deferredQuery.trim() : seeker ? "فرصت‌های همین اطراف" : "نیروهای همین اطراف"}
              </h2>
              <p className="mt-0.5 text-[13px] leading-[1.5] text-label-secondary tabular-nums">
                {searching
                  ? `${faNumber(listings.length)} ${seeker ? "فرصت" : "گروه"} در ${city} • نزدیک‌ترها اول`
                  : `${faNumber(total)} ${seeker ? "فرصت" : "نفر"} تا ${faDigits(commute)} دقیقه از ${seeker ? "خونه‌ت" : "کسب‌وکارت"}`}
              </p>
            </div>
            <button
              aria-label="بستن"
              className="ios-press flex size-8 shrink-0 items-center justify-center rounded-full bg-black/[0.06] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
              onClick={() => {
                close()
                if (query) setQuery("")
              }}
              onPointerDown={(event) => event.stopPropagation()}
              type="button"
            >
              <X aria-hidden="true" className="size-4 text-label-secondary" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {searching ? null : (
          <div aria-label="زمان رفت‌وآمد" className="mx-5 mt-3 grid grid-cols-4 rounded-full bg-black/[0.05] p-[3px]" role="radiogroup">
            {COMMUTE_STEPS.map((step) => (
              <button
                aria-checked={commute === step}
                className={cn(
                  "h-8 rounded-full text-[13px] tabular-nums outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  commute === step ? "bg-white font-medium text-label shadow-[0_1px_3px_rgb(0_0_0/0.10)]" : "text-label-secondary"
                )}
                key={step}
                onClick={() => {
                  setCommute(step)
                  setZoom(null)
                }}
                role="radio"
                type="button"
              >
                {faDigits(step)} دقیقه
              </button>
            ))}
          </div>
        )}

        <div
          className={cn(
            "mt-3.5 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "lg:min-h-0 lg:flex-1 lg:snap-none lg:flex-col lg:gap-2 lg:overflow-y-auto"
          )}
          key={openCount}
          onScroll={onRailScroll}
          ref={railRef}
        >
          {listings.length > 0 ? (
            listings.map((item, index) => (
              <ListingCard
                active={item.id === activeId}
                index={index}
                item={item}
                key={item.id}
                onHover={() => wide && setSelected(item.id)}
                onOpen={(from) => openDeck(item.id, from)}
              />
            ))
          ) : (
            <div className="flex h-[124px] w-full shrink-0 flex-col items-center justify-center gap-1 rounded-[26px] bg-white/70 text-center">
              <p className="text-[15px] font-medium text-label">«{query.trim()}» این اطراف پیدا نشد</p>
              <button className="text-[13px] text-ios-blue" onClick={() => search("")} type="button">
                یه کار دیگه رو امتحان کن
              </button>
            </div>
          )}
        </div>

        <div className="px-5 pt-3.5">
          {seeker ? (
            <button className={CTA} onClick={showResults} type="button">
              {searching ? `دیدن همه‌ی ${faNumber(listings.length)} فرصت روی نقشه` : `دیدن همه‌ی ${faNumber(total)} فرصت`}
            </button>
          ) : (
            <Link className={CTA} href="/employer/jobs/new">
              آگهی استخدام بده
            </Link>
          )}
        </div>
      </section>

      <p
        className={cn(
          "pointer-events-none absolute start-3 z-10 text-[8px] text-label-tertiary/70 transition-opacity duration-300 lg:bottom-1",
          "bottom-[calc(max(12px,env(safe-area-inset-bottom))+76px)]",
          open && "opacity-0 lg:opacity-100"
        )}
        dir="ltr"
      >
        © OpenStreetMap
      </p>

      <PlaceSheet area={area} city={city} onOpenChange={setPlaceOpen} onPick={pickPlace} open={placeOpen} seeker={seeker} />

      {view === "map" && !leaving ? (
        <div
          className={cn(
            "transition-[opacity,transform] duration-500 ease-ios",
            open ? "pointer-events-none translate-y-6 opacity-0" : "opacity-100"
          )}
          inert={open}
        >
          {seeker ? <SeekerTabBar /> : <EmployerTabBar />}
        </div>
      ) : null}

      <StartDeck
        items={deck?.items ?? listings}
        onClose={closeDeck}
        open={deckId !== null}
        origin={deck?.origin ?? null}
        seeker={seeker}
        startId={deckId}
        subtitle={deck?.subtitle ?? deckSubtitle}
        title={deck?.title ?? deckTitle}
      />

      {view !== "map" ? (
        <StartResults
          area={placeLabel}
          commute={commute}
          count={total}
          kind={view}
          onBack={backToMap}
          onSearch={() => undefined}
          origin={away && focus ? focus : home}
        />
      ) : null}
    </div>
  )
}

const CTA =
  "ios-press flex h-[52px] w-full items-center justify-center rounded-full bg-brand text-[16px] font-medium text-white outline-none transition-colors duration-200 hover:bg-brand-deep focus-visible:ring-4 focus-visible:ring-brand/30"

/** Where to look: province → city (→ neighbourhood, in Tehran), like drilling down in iOS Settings. */
function PlaceSheet({
  open,
  onOpenChange,
  city,
  area,
  seeker,
  onPick,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  city: string
  area: string
  seeker: boolean
  onPick: (city: string, area?: string) => void
}) {
  const [province, setProvince] = useState<string | null>(null)
  const [step, setStep] = useState<"province" | "city" | "area">("province")
  const current = PROVINCES.find((item) => item.name === province)

  const reset = (next: boolean) => {
    if (!next) {
      window.setTimeout(() => {
        setStep("province")
        setProvince(null)
      }, 300)
    }
    onOpenChange(next)
  }
  const back = () => setStep(step === "area" ? "city" : "province")
  const choose = (nextCity: string, nextArea?: string) => {
    reset(false)
    onPick(nextCity, nextArea)
  }

  return (
    <Sheet
      leading={
        step === "province" ? undefined : (
          <button
            aria-label="برگشت"
            className="ios-press flex h-9 items-center gap-0.5 rounded-full text-[15px] text-ios-blue outline-none"
            onClick={back}
            type="button"
          >
            <ChevronRight aria-hidden="true" className="size-5" strokeWidth={2.2} />
            {step === "area" ? current?.name : "استان‌ها"}
          </button>
        )
      }
      onOpenChange={reset}
      open={open}
      title={step === "province" ? "استان" : step === "city" ? (current?.name ?? "شهر") : "محله"}
    >
      <p className="pb-3 text-[13px] text-label-secondary">
        {step === "area" ? "فاصله‌ها رو از همین‌جا حساب می‌کنیم." : seeker ? "کجا دنبال کار می‌گردی؟" : "کسب‌وکارت کجاست؟"}
      </p>
      <div
        className="flex flex-col divide-y divide-hairline animate-in fade-in slide-in-from-left-2 duration-300"
        key={step}
        role="listbox"
      >
        {step === "province"
          ? PROVINCES.map((item) => (
              <NavRow
                key={item.name}
                label={item.name}
                onClick={() => {
                  setProvince(item.name)
                  setStep("city")
                }}
                selected={item.cities.includes(city)}
              />
            ))
          : step === "city"
            ? current?.cities.map((item) =>
                item === "تهران" ? (
                  <NavRow key={item} label={item} onClick={() => setStep("area")} selected={city === item} />
                ) : (
                  <OptionRow key={item} label={item} onSelect={() => choose(item)} selected={city === item} />
                )
              )
            : AREAS.map((item) => (
                <OptionRow key={item} label={item} onSelect={() => choose("تهران", item)} selected={city === "تهران" && area === item} />
              ))}
      </div>
    </Sheet>
  )
}

function NavRow({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      className="ios-press flex h-[52px] items-center justify-between text-start outline-none focus-visible:bg-black/[0.03]"
      onClick={onClick}
      type="button"
    >
      <span className={cn("text-[16px]", selected ? "font-medium text-ios-blue" : "text-label")}>{label}</span>
      <ChevronLeft aria-hidden="true" className="size-4 text-label-tertiary" strokeWidth={2.2} />
    </button>
  )
}

function ListingMark({ item, size }: { item: Listing; size: number }) {
  if (item.kind === "job") return <CompanyLogo name={item.company} size={size} />
  return (
    <span className="flex shrink-0 items-center justify-center rounded-[14px] bg-[#eef0fb]" style={{ width: size, height: size }}>
      <img alt="" className="size-[22px]" src={`${A}/people-nearby.svg`} />
    </span>
  )
}

/** One opening (or group of people nearby); its twin pin stands on the map. */
function ListingCard({
  item,
  active,
  index,
  onHover,
  onOpen,
}: {
  item: Listing
  active: boolean
  index: number
  onHover: () => void
  onOpen: (from: DeckOrigin) => void
}) {
  const [saved, setSaved] = useState(false)
  const open = (element: HTMLElement) => {
    const box = element.getBoundingClientRect()
    onOpen({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
  }
  return (
    <div
      className={cn(
        "start-rise ios-press flex w-[282px] shrink-0 snap-start flex-col gap-3 rounded-[26px] p-3.5 outline-none transition-[background-color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40 lg:w-full",
        active
          ? "bg-white shadow-[inset_0_0_0_1.5px_rgb(29_37_128/0.18),0_8px_22px_rgb(20_30_80/0.10)]"
          : "bg-white/62 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.7)] hover:bg-white/85"
      )}
      data-card={item.id}
      onClick={(event) => open(event.currentTarget)}
      onFocus={onHover}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          open(event.currentTarget)
        }
      }}
      role="button"
      tabIndex={0}
      onMouseEnter={onHover}
      style={{ animationDelay: `${180 + Math.min(index, 4) * 60}ms` }}
    >
      <span className="flex items-center gap-3">
        <ListingMark item={item} size={44} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] leading-[1.5] font-medium text-label">
            {item.kind === "job" ? item.role : `${faNumber(item.people)} ${item.role}`}
          </span>
          <span className="truncate text-[12px] leading-[1.5] text-label-secondary">
            {item.kind === "job" ? `${item.company} • ${item.area}` : `آماده‌ی کار • ${item.area}`}
          </span>
        </span>
        {item.kind === "job" ? (
          <button
            aria-label={saved ? "حذف از نشان‌شده‌ها" : "نشان کردن"}
            aria-pressed={saved}
            className="ios-press -me-1.5 flex size-9 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              setSaved((value) => !value)
            }}
            type="button"
          >
            <Bookmark
              aria-hidden="true"
              className={cn("size-[18px] transition-colors duration-200", saved ? "fill-ios-blue text-ios-blue" : "text-label-tertiary")}
              strokeWidth={1.8}
            />
          </button>
        ) : (
          <ChevronLeft aria-hidden="true" className="size-4 shrink-0 text-label-tertiary" />
        )}
      </span>
      <span className="flex items-center gap-1.5 text-[12px] leading-none text-label">
        <span className="flex h-7 items-center gap-1 rounded-full bg-black/[0.04] px-2.5">
          <img alt="" className="size-[13px]" src={item.trip.mode === "metro" ? `${A}/train.svg` : `${A}/walk.svg`} />
          {faDigits(item.trip.minutes)} دقیقه {TRIP_LABEL[item.trip.mode]}
        </span>
        {item.kind === "job" ? (
          <span className="flex h-7 items-center truncate rounded-full bg-black/[0.04] px-2.5">{item.salary}</span>
        ) : null}
        {item.partTime ? <span className="flex h-7 items-center rounded-full bg-black/[0.04] px-2.5">پاره‌وقت</span> : null}
      </span>
    </div>
  )
}

const WIDE = "(min-width: 1024px)"
function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function useRolling(target: number) {
  const [shown, setShown] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const start = performance.now()
    const begin = from.current
    if (begin === target) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target
      setShown(target)
      return
    }
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900)
      const eased = 1 - Math.pow(1 - t, 4)
      const value = Math.round(begin + (target - begin) * eased)
      from.current = value
      setShown(value)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return shown
}
