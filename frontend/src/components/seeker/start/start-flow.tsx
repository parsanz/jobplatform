"use client"
/* eslint-disable @next/next/no-img-element -- static design assets exported from Figma / brand files */

import {
  Bookmark,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code,
  Coffee,
  Hand,
  LocateFixed,
  MapPin,
  MapPinned,
  Package,
  Palette,
  Receipt,
  Search,
  ShoppingBag,
  TowerControl,
  Truck,
  Navigation,
  X,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"

import { OptionRow } from "@/components/ios/form"
import { Sheet } from "@/components/ios/sheet"
import { SeekerTabBar } from "@/components/layout/seeker-tab-bar"
import { faDigits, faNumber } from "@/lib/format/fa"
import { cn } from "@/lib/utils"
import { showToast } from "@/stores/toast-store"

import { postedLabel, StartDeck, type DeckOrigin } from "./start-deck"
import { MAP_ZOOM, COMMUTE_STEPS, COUNTS, type Commute, type LngLat, type Role } from "./start-data"
import { EmployerTabBar } from "./start-employer-tabs"
import { companyFor, headlineCount, isKindOnly, listingsFor, splitPlace, type Listing } from "./start-listing"
import { loadRegion, LocateCard, locate, pickedHome, useHome, type Home } from "./start-locate"
import { CompanyLogo } from "./start-logos"
import type { Province } from "./start-places"
import type { Place, Region } from "./start-regions"
import { StartResults } from "./start-results"
import { CityScene, describePlace, isAway, type ScreenPadding } from "./start-scene"
import { TRIP_LABEL } from "./start-world"
import { isLite, MapSkeleton } from "./tehran-map"

const A = "/figma/start"
const FLY_MS = 620

/** Suggested jobs under the search bar; picking one shows exactly those on the map and lifts the glass card. */
const SUGGESTIONS: [string, LucideIcon][] = [
  ["فروشنده", ShoppingBag],
  ["حسابدار", Calculator],
  ["برنامه‌نویس", Code],
  ["باریستا", Coffee],
  ["طراح گرافیک", Palette],
  ["انباردار", Package],
  ["صندوقدار", Receipt],
  ["راننده‌ی پخش", Truck],
]

/** What the map keeps clear, so pins never hide behind the hero or the card. */
const PAD = {
  phone: { closed: { top: 240, bottom: 150, left: 0, right: 0 }, open: { top: 196, bottom: 392, left: 0, right: 0 } },
  wide: { closed: { top: 90, bottom: 40, left: 0, right: 480 }, open: { top: 90, bottom: 40, left: 0, right: 480 } },
} satisfies Record<string, Record<string, ScreenPadding>>

const SHEET_GLASS: React.CSSProperties = {
  background: "linear-gradient(180deg, rgb(255 255 255 / 0.82), rgb(255 255 255 / 0.70))",
  border: "1px solid rgb(255 255 255 / 0.8)",
  boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.95), 0 24px 60px rgb(20 30 80 / 0.16), 0 0 1px rgb(0 0 0 / 0.10)",
  WebkitBackdropFilter: "blur(30px) saturate(190%)",
  backdropFilter: "blur(30px) saturate(190%)",
}

/** The same card without the live blur, for phones that can't afford it. */
const SHEET_SOLID: React.CSSProperties = {
  background: "rgb(255 255 255 / 0.97)",
  boxShadow: "0 18px 44px rgb(20 30 80 / 0.16), 0 0 1px rgb(0 0 0 / 0.12)",
}
const noSubscribe = () => () => undefined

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
  const { ready, failed, city, region, home: saved, skipped, select, skipForNow } = useHome()
  const deferredQuery = useDeferredValue(query)
  // One field asks «what? where?»: a place in it moves the search there, the rest is the job.
  const { text: searchText, place: searchPlace } = useMemo(() => splitPlace(deferredQuery, region), [deferredQuery, region])
  const searching = searchText.length > 0 || searchPlace !== null
  /** The search field has focus: the title steps aside so the field rises to the top while typing. */
  const [typing, setTyping] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  /** The pin that was tapped: its opening opens in a card right on the map. */
  const [pinned, setPinned] = useState<Listing | null>(null)
  const [lifted, setOpen] = useState(false)
  const [openCount, setOpenCount] = useState(0)
  const [intro, setIntro] = useState(true)
  const [leaving, setLeaving] = useState<"results" | null>(null)
  const [moved, setMoved] = useState(false)
  const [recenterKey, setRecenterKey] = useState(0)
  const [askAgain, setAskAgain] = useState(false)
  const [placeOpen, setPlaceOpen] = useState(false)
  const [focus, setFocus] = useState<LngLat | null>(null)
  const [panning, setPanning] = useState(false)
  /** The zoom the user left the map at (null = as we framed it). */
  const [zoom, setZoom] = useState<number | null>(null)
  /** A neighbourhood the user tapped: the map glides in and names the companies there. */
  const [target, setTarget] = useState<{ at: LngLat; zoom: number; key: number } | null>(null)
  /** Has the user moved the map yet? Until then the pill teaches «drag the map». */
  const [explored, setExplored] = useState(false)
  const [deck, setDeck] = useState<{ items: Listing[]; title: string; subtitle: string; origin: DeckOrigin | null } | null>(null)
  const deckId = params.get("deck")

  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => false
  )
  const lite = useSyncExternalStore(noSubscribe, isLite, () => false)
  const seeker = role === "seeker"
  const homeKnown = saved !== null
  const home = saved?.at ?? region.landmark.at
  const area = saved?.name ?? city
  const gateOpen = ready && view === "map" && (askAgain || (!homeKnown && !skipped))
  // A company's name in the search: its places on the map and a card to its page, instead of the list.
  const company = seeker && searchText ? companyFor(searchText) : null
  // Zoomed out = a wider look, so more of the city counts even if the centre barely moved.
  const baseZoom = MAP_ZOOM[commute] - 0.25 + (wide ? 0.6 : 0)
  // Positive = further out than we framed it, negative = closer in.
  const zoomDelta = zoom === null ? 0 : baseZoom - zoom
  const zoomedOut = Math.max(0, zoomDelta)
  const reach = Math.round(Math.min(7000, Math.max(650, 1500 * Math.pow(2, zoomDelta))))
  // Close up, a search, or a tapped neighbourhood: each pin names the company that is hiring.
  const detail = searching || zoomDelta < -0.4
  const away = homeKnown && focus !== null && (isAway(home, focus) || zoomedOut > 0.6) && !searching
  const here = away ? describePlace(region, home, focus, role, commute) : null
  const listings = useMemo(
    () =>
      listingsFor({
        region,
        role,
        home,
        // Without a home, the openings spread over the whole city (or wherever the user has looked).
        focus: searchPlace ? searchPlace.at : homeKnown ? (away ? focus : null) : (focus ?? home),
        commute,
        query: searchText,
        reach: homeKnown || zoom !== null ? reach : 2200 * 2 ** (14.5 - (region.landmark.view?.zoom ?? 14.5)),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [region, role, home, homeKnown, away, focus?.[0], focus?.[1], commute, searchText, searchPlace?.name, reach, zoom === null]
  )
  const noResults = searching && listings.length === 0
  /** The glass card of openings is up. */
  const open = lifted && !noResults && !company
  /** Something sits on the bottom of the screen (card, company, the location question). */
  const pin = company || open ? null : pinned
  const covered = open || company !== null || gateOpen || pin !== null
  const padding = PAD[wide ? "wide" : "phone"][open || company || pin ? "open" : "closed"]
  const fitTo = useMemo(() => (searching && listings.length > 0 ? listings.map((item) => item.at) : null), [searching, listings])
  const activeId = pin ? pin.id : listings.some((item) => item.id === selected) ? selected : open ? (listings[0]?.id ?? null) : null
  const companies = new Set(listings.map((item) => item.company).filter(Boolean)).size
  const total =
    searching && !noResults
      ? listings.length
      : headlineCount(here ? here.count : homeKnown ? COUNTS[role][commute] : COUNTS[role][45] * 4, "")
  const count = useRolling(intro ? 0 : total)
  const placeLabel = here ? here.name : area

  // Nothing for this search: say so once the typing settles, in the app's own toast.
  useEffect(() => {
    if (!noResults) return
    const timer = window.setTimeout(() => showToast(`برای «${deferredQuery.trim()}» چیزی پیدا نکردیم`), 900)
    return () => window.clearTimeout(timer)
  }, [noResults, deferredQuery])

  const chooseHome = (next: Region, value: Home | null) => {
    select(next, value)
    setAskAgain(false)
    setMoved(false)
    setPanning(false)
    setFocus(null)
    setZoom(null)
    setTarget(null)
    setPinned(null)
    setSelected(null)
    setQuery("")
    setOpen(false)
    setRecenterKey((key) => key + 1)
    setIntro(true)
  }
  const showWholeCity = (next: Region) => chooseHome(next, null)
  const locateHome = async () => {
    const result = await locate()
    if (result.ok) chooseHome(result.region, result.home)
    else
      showToast(result.reason === "denied" ? "دسترسی به موقعیت بسته‌ست؛ از تنظیمات مرورگر بازش کن" : "موقعیتت پیدا نشد؛ یه محله انتخاب کن")
  }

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
        if (open) {
          close()
          return
        }
        if (pinned) {
          setPinned(null)
          setSelected(null)
          return
        }
        // A tap on a neighbourhood glides in on it, close enough to see who is hiring there.
        const nextTarget = Math.min(baseZoom + 1.2, Math.max(nextZoom + 0.8, baseZoom + 0.7))
        setMoved(true)
        setExplored(true)
        setZoom(nextTarget)
        setFocus(at)
        setTarget((last) => ({ at, zoom: nextTarget, key: (last?.key ?? 0) + 1 }))
        return
      }
      setMoved(true)
      setZoom(nextZoom)
      setFocus(at)
    },
    [baseZoom, close, leaving, open, pinned, view]
  )
  /* ---------- A place's cards, one at a time ---------- */
  const deckTitle = company ? company : searching ? deferredQuery.trim() : seeker ? `فرصت‌های ${placeLabel}` : `نیروهای ${placeLabel}`
  const deckSubtitle = searching
    ? seeker
      ? !searchText
        ? `${faNumber(listings.length)} فرصت در ${searchPlace?.name ?? city} • نزدیک‌ترها اول`
        : isKindOnly(searchText)
          ? `${faNumber(listings.length)} فرصت ${searchText} در ${searchPlace?.name ?? city} • نزدیک‌ترها اول`
          : `${faNumber(companies)} شرکت در ${searchPlace?.name ?? city} ${searchText} می‌خوان • نزدیک‌ترها اول`
      : `${faNumber(listings.length)} گروه در ${city} • نزدیک‌ترها اول`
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
  /** A pin opens its opening in a card on the map; the camera glides so the pin stands just above it. */
  const selectFromMap = (id: string) => {
    const item = listings.find((entry) => entry.id === id)
    if (!item) return
    if (open) setOpen(false)
    setPinned(item)
    setSelected(id)
    const nextZoom = zoom ?? (homeKnown ? baseZoom : 14.5)
    setTarget((last) => ({ at: item.at, zoom: nextZoom, key: (last?.key ?? 0) + 1 }))
  }
  const unpin = useCallback(() => {
    setPinned(null)
    setSelected(null)
  }, [])

  const recenter = () => {
    setMoved(false)
    setFocus(null)
    setZoom(null)
    setTarget(null)
    setRecenterKey((key) => key + 1)
  }

  const search = (next: string) => {
    setQuery(next)
    setPinned(null)
    setFocus(null)
    setTarget(null)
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
    setPinned(null)
    setRole(next)
    setQuery("")
    close()
  }

  const pickPlace = (next: Region, area?: Place) => {
    if (area) chooseHome(next, pickedHome(next, area))
    else showWholeCity(next)
  }

  const gone = leaving !== null || view !== "map"
  const showRecenter = moved && !gone && !company && !gateOpen

  return (
    <div className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[#edf0f6]" data-lite={lite}>
      {ready ? (
        <CityScene
          region={region}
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
          homeKnown={homeKnown}
          homeName={saved?.name ?? ""}
          located={saved?.source === "gps"}
          detail={detail}
          target={target}
          onUserMove={userMoved}
          padding={padding}
          recenterKey={recenterKey}
          role={role}
          selected={activeId}
        />
      ) : (
        <MapSkeleton city={skipped || saved ? city : undefined} shown failed={failed} />
      )}

      {/* The home screen's living gradient, melting into the map */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)] transition-[height,opacity] duration-700 ease-ios",
          open || company || typing ? "h-[210px]" : "h-[300px]",
          "lg:h-[400px] lg:[mask-image:linear-gradient(to_bottom,black_45%,transparent)]",
          gone && "opacity-0"
        )}
      >
        <div className="mesh-gradient absolute inset-0" />
        <div className="mesh-grain absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/15 to-white/0" />
      </div>

      {/* ---------- Hero: who, what, where ---------- */}
      <header
        className="start-leave absolute inset-x-0 top-0 z-20 mx-auto max-w-[480px] px-4 pt-[max(14px,calc(env(safe-area-inset-top)+4px))] lg:start-6 lg:end-auto lg:top-[104px] lg:mx-0 lg:w-[430px] lg:max-w-none lg:px-0 lg:pt-0"
        data-gone={gone}
      >
        <div className="start-rise flex h-11 items-center justify-between px-1 lg:px-0">
          <img alt="کارجور" className="h-[30px] w-auto lg:hidden" height={30} src="/brand/karjoor-logo.png" width={85} />
          <div aria-label="نقش" className="flex rounded-full bg-white/55 p-[3px] backdrop-blur-md" role="radiogroup">
            {(["seeker", "employer"] as const).map((item) => (
              <button
                aria-checked={role === item}
                className={cn(
                  "h-[30px] rounded-full px-3 text-[12px] outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  role === item ? "bg-white font-medium text-label shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-label/60"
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
            open || company || typing ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
          )}
        >
          <div className="min-h-0 overflow-hidden px-1 lg:px-0">
            {/* Live, local proof first; then one plain sentence that says what this place is for. */}
            <p
              className="start-rise mt-4 inline-flex h-7 items-center gap-1.5 rounded-full bg-white/60 ps-2.5 pe-3 text-[12px] text-label/70 tabular-nums backdrop-blur-md"
              style={{ animationDelay: "60ms" }}
            >
              <span aria-hidden="true" className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#34c759]/50 motion-reduce:hidden" />
                <span className="relative size-1.5 rounded-full bg-[#34c759]" />
              </span>
              {intro || !ready ? (
                <span>{seeker ? "در حال گشتن دنبال آگهی‌ها…" : "در حال گشتن دنبال نیروها…"}</span>
              ) : (
                <span>
                  <span className="font-medium text-label">{faNumber(count)}</span> {seeker ? "آگهی فعال" : "نفر آماده‌ی کار"}{" "}
                  {here ? `در ${here.name}` : homeKnown ? `اطراف ${placeLabel}` : `در ${city}`}
                </span>
              )}
            </p>
            <h1
              className="start-rise truncate pt-2 text-[clamp(22px,6.9vw,28px)] leading-[1.3] font-semibold tracking-[-0.02em] text-label lg:text-[30px]"
              key={role}
              style={{ animationDelay: "100ms" }}
            >
              {seeker ? "کار نزدیک خونه‌ت اینجاست" : "نیروی کار نزدیکت اینجاست"}
            </h1>
          </div>
        </div>

        {/* Search: rounded, light, and where to look at its end */}
        <form
          className="start-rise mt-4 flex h-[52px] items-center rounded-full bg-white ps-4 pe-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_rgb(30_50_120/0.12)] transition-shadow duration-300 focus-within:shadow-[0_0_0_4px_rgb(0_122_255/0.14),0_8px_24px_rgb(30_50_120/0.12)]"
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
            onBlur={() => setTyping(false)}
            onChange={(event) => search(event.target.value)}
            onFocus={() => setTyping(true)}
            placeholder={seeker ? "چه کاری؟ کجا؟" : "چه نیرویی؟ کجا؟"}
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
          <button
            aria-label={`${homeKnown ? (seeker ? "خونه" : "کسب‌وکار") : "محدوده"}: ${area}، تغییر`}
            className="ios-press flex h-10 shrink-0 items-center gap-1 rounded-full bg-[#f2f2f7] ps-2.5 pe-3 text-[14px] text-label outline-none transition-colors hover:bg-[#ebebf0] focus-visible:ring-2 focus-visible:ring-ios-blue/40"
            onClick={() => setPlaceOpen(true)}
            type="button"
          >
            {saved?.source === "gps" ? (
              <LocateFixed aria-hidden="true" className="size-4 text-ios-blue" strokeWidth={2} />
            ) : (
              <MapPin aria-hidden="true" className="size-4 text-ios-blue" strokeWidth={2} />
            )}
            <span className="max-w-[96px] truncate">{area}</span>
            <ChevronDown aria-hidden="true" className="size-3.5 text-label-tertiary" strokeWidth={2.4} />
          </button>
        </form>

        {/* Suggested jobs */}
        <div
          className="start-rise -mx-4 flex gap-2 overflow-x-auto px-4 pt-2.5 pb-2 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
          style={{ animationDelay: "180ms" }}
        >
          {SUGGESTIONS.map(([item, Icon]) => {
            const on = query.trim() === item
            return (
              <button
                aria-pressed={on}
                className={cn(
                  "ios-press flex h-9 shrink-0 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[13px] outline-none transition-[background-color,color,box-shadow] duration-300 ease-ios focus-visible:ring-2 focus-visible:ring-ios-blue/40",
                  // Solid, so the map never shows through a label; a soft lift keeps them floating above it.
                  on
                    ? "bg-ios-blue font-medium text-white shadow-[0_6px_16px_rgb(0_122_255/0.28)]"
                    : "bg-white text-label shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_14px_rgb(30_50_120/0.10)] hover:bg-[#f9f9fb]"
                )}
                key={item}
                onClick={() => search(on ? "" : item)}
                type="button"
              >
                <Icon
                  aria-hidden="true"
                  className={cn("size-[15px] shrink-0", on ? "text-white" : "text-label-secondary")}
                  strokeWidth={1.9}
                />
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
          covered || gone || intro || panning ? "pointer-events-none translate-y-4 opacity-0" : "translate-y-0 opacity-100",
          // Makes room for the location button beside it: centred in the space that's left, never touching it.
          showRecenter ? "translate-x-[30px] lg:translate-x-0" : "translate-x-0"
        )}
        onClick={homeKnown ? lift : () => setAskAgain(true)}
        tabIndex={covered ? -1 : 0}
        type="button"
      >
        {!homeKnown ? (
          <span className="flex items-center gap-2" key="home">
            <MapPinned aria-hidden="true" className="size-[18px] text-ios-blue" strokeWidth={1.9} />
            {seeker ? "خونه‌ت کجاست؟ تا فاصله‌ها رو ببینی" : "کسب‌وکارت کجاست؟ تا فاصله‌ها رو ببینی"}
          </span>
        ) : explored ? (
          <span className="start-rise flex items-center gap-2 tabular-nums" key="count">
            <span>
              {detail && seeker ? (
                <>
                  <span className="font-medium">{faNumber(companies)}</span> شرکت {here ? `در ${here.name}` : "همین اطراف"} نیرو می‌خوان
                </>
              ) : (
                <>
                  <span className="font-medium">{faNumber(total)}</span> {seeker ? "فرصت" : "نفر"} {here ? `در ${here.name}` : "همین اطراف"}
                </>
              )}
            </span>
            <ChevronDown aria-hidden="true" className="size-4 rotate-180 text-label-secondary" strokeWidth={2.2} />
          </span>
        ) : (
          <span className="flex items-center gap-2" key="hint">
            <Hand aria-hidden="true" className="drag-hint size-[18px] text-ios-blue" strokeWidth={1.9} />
            نقشه رو بکش، یا روی یه محله بزن
          </span>
        )}
      </button>

      {/* Back to where you started: a glass disc with the location arrow, rising in once the map has moved. */}
      <button
        aria-label="برگشت به موقعیت من"
        className={cn(
          "liquid-glass ios-press group absolute end-4 z-20 flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40 lg:end-6 lg:bottom-8",
          "transition-[opacity,transform,bottom] duration-[420ms] ease-out-expo",
          // Same row as the floating pill, on the edge.
          open ? "bottom-[calc(max(8px,env(safe-area-inset-bottom))+336px)]" : "bottom-[calc(max(12px,env(safe-area-inset-bottom))+84px)]",
          showRecenter ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-2 scale-90 opacity-0"
        )}
        onClick={recenter}
        tabIndex={moved ? 0 : -1}
        type="button"
      >
        <Navigation
          aria-hidden="true"
          className="size-[18px] -translate-x-px translate-y-px fill-ios-blue text-ios-blue transition-transform duration-300 ease-out-expo group-active:scale-90"
          strokeWidth={1.6}
        />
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
        style={lite ? SHEET_SOLID : SHEET_GLASS}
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
                  ? seeker
                    ? !searchText
                      ? `${faNumber(listings.length)} فرصت در ${searchPlace?.name ?? city} • نزدیک‌ترها اول`
                      : isKindOnly(searchText)
                        ? `${faNumber(listings.length)} فرصت ${searchText}${searchPlace ? ` در ${searchPlace.name}` : ""} • نزدیک‌ترها اول`
                        : `${faNumber(companies)} شرکت${searchPlace ? ` در ${searchPlace.name}` : ""} ${searchText} می‌خوان • نزدیک‌ترها اول`
                    : `${faNumber(listings.length)} گروه در ${city} • نزدیک‌ترها اول`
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
                  setTarget(null)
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

      <PlaceSheet
        area={area}
        region={region}
        onLocate={locateHome}
        onOpenChange={setPlaceOpen}
        onPick={pickPlace}
        open={placeOpen}
        seeker={seeker}
        wholeCity={!homeKnown}
      />

      <LocateCard
        region={region}
        onChoose={() => setPlaceOpen(true)}
        onHome={chooseHome}
        onSkip={() => {
          skipForNow()
          setAskAgain(false)
        }}
        open={gateOpen && !gone && !placeOpen}
        seeker={seeker}
      />

      <PinCard
        homeKnown={homeKnown}
        item={view === "map" && !leaving ? pin : null}
        more={Math.max(0, listings.length - 1)}
        onClose={unpin}
        onList={(id, from) => {
          setPinned(null)
          openDeck(id, from)
        }}
        seeker={seeker}
      />

      <CompanyCard
        company={company}
        items={company ? listings : []}
        known={homeKnown}
        onList={(from) => openDeck(listings[0]?.id ?? null, from)}
      />

      {view === "map" && !leaving ? (
        <div
          className={cn(
            "transition-[opacity,transform] duration-500 ease-ios",
            covered ? "pointer-events-none translate-y-6 opacity-0" : "opacity-100"
          )}
          inert={covered}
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

      {ready && view !== "map" ? (
        <StartResults
          region={region}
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

/** Where to look: province → city → neighbourhood. */
function PlaceSheet({
  open,
  onOpenChange,
  region,
  area,
  seeker,
  onPick,
  onLocate,
  wholeCity,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  region: Region
  area: string
  seeker: boolean
  onPick: (city: Region, area?: Place) => void
  onLocate: () => void
  wholeCity: boolean
}) {
  const [provinces, setProvinces] = useState<Province[]>([])
  const [current, setCurrent] = useState<Province | null>(null)
  const [selected, setSelected] = useState<Region | null>(null)
  const [loading, setLoading] = useState(false)
  const request = useRef(0)
  const city = region.name
  const step = selected ? "area" : current ? "city" : "province"

  useEffect(() => {
    if (!open) return
    setSelected(null)
    setCurrent(null)
    setLoading(false)
    if (!provinces.length)
      void import("./start-places")
        .then(({ PROVINCES }) => setProvinces(PROVINCES))
        .catch(() => {
          onOpenChange(false)
          showToast("فهرست شهرها باز نشد، دوباره امتحان کن")
        })
  }, [open, provinces.length, onOpenChange])

  const reset = (next: boolean) => {
    request.current++
    onOpenChange(next)
  }
  const back = () => {
    request.current++
    setLoading(false)
    if (selected) setSelected(null)
    else setCurrent(null)
  }
  const chooseCity = async (name: string) => {
    const id = ++request.current
    setLoading(true)
    try {
      const next = name === city ? region : await loadRegion(name)
      if (request.current === id) setSelected(next)
    } catch {
      if (request.current === id) showToast("محله‌ها باز نشدن، دوباره امتحان کن")
    } finally {
      if (request.current === id) setLoading(false)
    }
  }
  const choose = (next: Region, nextArea?: Place) => {
    reset(false)
    onPick(next, nextArea)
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
        {step !== "city" ? (
          <button
            className="ios-press flex h-[52px] items-center gap-2.5 text-start text-[16px] text-ios-blue outline-none focus-visible:bg-black/[0.03]"
            onClick={() => {
              reset(false)
              onLocate()
            }}
            type="button"
          >
            <LocateFixed aria-hidden="true" className="size-5" strokeWidth={2} />
            موقعیت فعلی من
          </button>
        ) : null}
        {step === "province" ? (
          <button
            aria-selected={wholeCity}
            className="ios-press flex h-[52px] items-center gap-2.5 text-start text-[16px] text-ios-blue outline-none focus-visible:bg-black/[0.03]"
            onClick={() => choose(region)}
            role="option"
            type="button"
          >
            <TowerControl aria-hidden="true" className="size-5" strokeWidth={2} />
            کل {city}
          </button>
        ) : null}
        {step === "province" ? (
          provinces.map((item) => (
            <NavRow
              key={item.name}
              label={item.name}
              onClick={() => setCurrent(item)}
              selected={item.cities.some((c) => c.name === city)}
            />
          ))
        ) : selected ? (
          <>
            <OptionRow label={`کل ${selected.name}`} onSelect={() => choose(selected)} selected={wholeCity && city === selected.name} />
            {selected.areas.map((item) => (
              <OptionRow
                key={item.name}
                label={item.name}
                onSelect={() => choose(selected, item)}
                selected={!wholeCity && city === selected.name && area === item.name}
              />
            ))}
          </>
        ) : (
          current?.cities.map((item) => (
            <NavRow key={item.name} label={item.name} onClick={() => void chooseCity(item.name)} selected={city === item.name} />
          ))
        )}
        {loading || !provinces.length ? (
          <p role="status" className="py-3 text-[14px] text-label-secondary">
            داریم فهرست رو میاریم…
          </p>
        ) : null}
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

/**
 * Searched a company by name: its places are on the map, and this card leads to its page. The primary
 * action is the company page (orange, the one CTA); the openings list is the quieter second step.
 */
function CompanyCard({
  company,
  items,
  known,
  onList,
}: {
  company: string | null
  items: Listing[]
  known: boolean
  onList: (from: DeckOrigin) => void
}) {
  // Keep the last company on the card while it slides away.
  const [last, setLast] = useState<{ company: string; items: Listing[] } | null>(null)
  if (company && (last?.company !== company || last.items !== items)) setLast({ company, items })
  const shown = company !== null
  const name = last?.company ?? ""
  const list = last?.items ?? []
  const nearest = list.reduce((best, item) => Math.min(best, item.trip.minutes), Infinity)
  const roles = [...new Set(list.map((item) => item.role))].slice(0, 3)

  return (
    <section
      aria-label={name}
      className={cn(
        "absolute inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-[464px] rounded-[34px] bg-white p-4",
        "shadow-[0_0_1px_rgb(0_0_0/0.12),0_24px_60px_rgb(20_30_80/0.18)] transition-[opacity,transform] duration-500 ease-ios",
        "lg:start-6 lg:end-auto lg:bottom-6 lg:mx-0 lg:w-[430px]",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+40px)] opacity-0"
      )}
      inert={!shown}
    >
      <div className="flex items-center gap-3">
        <CompanyLogo name={name} size={52} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[18px] leading-[1.4] font-semibold text-label">{name}</h2>
          <p className="mt-0.5 truncate text-[13px] leading-[1.5] text-label-secondary tabular-nums">
            {list.length > 0 ? `${faNumber(list.length)} فرصت باز` : "فعلاً فرصت بازی نداره"}
            {list.length > 0 && known && Number.isFinite(nearest) ? ` • نزدیک‌ترین ${faDigits(nearest)} دقیقه از خونه‌ت` : ""}
          </p>
        </div>
      </div>
      {roles.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {roles.map((role) => (
            <span className="flex h-7 items-center rounded-full bg-[#f2f2f7] px-2.5 text-[12px] text-label" key={role}>
              {role}
            </span>
          ))}
        </div>
      ) : null}
      <Link className={cn(CTA, "mt-4 gap-1")} href="/preview/company">
        صفحه‌ی شرکت
        <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={2.2} />
      </Link>
      {list.length > 0 ? (
        <button
          className="mt-1 h-11 w-full text-[15px] text-ios-blue outline-none"
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            onList({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
          }}
          type="button"
        >
          دیدن {faNumber(list.length)} فرصت این شرکت
        </button>
      ) : null}
    </section>
  )
}

/**
 * The opening behind a tapped pin, right on the map (like a place card in Apple Maps): who is hiring and for
 * what, the three facts that decide it (pay, distance, hours) and one action. The map stays live behind it; a
 * tap on the map, the close button, Esc or a drag down puts it away, and another pin swaps its content in place.
 */
function PinCard({
  item,
  seeker,
  homeKnown,
  more,
  onClose,
  onList,
}: {
  item: Listing | null
  seeker: boolean
  homeKnown: boolean
  more: number
  onClose: () => void
  onList: (id: string, from: DeckOrigin) => void
}) {
  // Keep the last opening on the card while it slides away.
  const [last, setLast] = useState<Listing | null>(item)
  if (item && item !== last) setLast(item)
  const shown = item !== null
  const cardRef = useRef<HTMLElement>(null)
  const drag = useRef<{ y: number; dy: number; at: number } | null>(null)
  const [saved, setSaved] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!shown) return
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, shown])

  // Drag down to put it away: follows the finger, lets go past 90px or on a quick flick.
  const onDown = (event: React.PointerEvent) => {
    if ((event.target as HTMLElement).closest("a,button")) return
    drag.current = { y: event.clientY, dy: 0, at: performance.now() }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onMove = (event: React.PointerEvent) => {
    const state = drag.current
    const card = cardRef.current
    if (!state || !card) return
    state.dy = Math.max(0, event.clientY - state.y)
    card.style.transition = "none"
    card.style.transform = `translateY(${state.dy}px)`
  }
  const onUp = () => {
    const state = drag.current
    const card = cardRef.current
    drag.current = null
    if (!state || !card) return
    card.style.transition = ""
    card.style.transform = ""
    const speed = state.dy / Math.max(1, performance.now() - state.at)
    if (state.dy > 90 || speed > 0.6) onClose()
  }

  const job = last?.kind === "job"
  const pick = last ?? null
  const isSaved = pick ? Boolean(saved[pick.id]) : false
  const facts: { label: string; value: string }[] = pick
    ? job
      ? [
          { label: "حقوق ماهانه", value: pick.salary },
          homeKnown
            ? { label: "از خونه‌ت", value: `${faDigits(pick.trip.minutes)} دقیقه ${TRIP_LABEL[pick.trip.mode]}` }
            : { label: "محله", value: pick.area },
          { label: "همکاری", value: pick.partTime ? "پاره‌وقت" : "تمام‌وقت" },
        ]
      : [
          { label: "آماده‌ی کار", value: `${faNumber(pick.people)} نفر` },
          homeKnown ? { label: "تا کسب‌وکارت", value: `${faDigits(pick.trip.minutes)} دقیقه` } : { label: "محله", value: pick.area },
          { label: "همکاری", value: pick.partTime ? "پاره‌وقت" : "تمام‌وقت" },
        ]
    : []

  return (
    <section
      aria-label={pick ? (job ? `${pick.role}، ${pick.company}` : pick.role) : undefined}
      className={cn(
        "absolute inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-[464px] touch-none rounded-[34px] bg-white px-4 pt-2 pb-3",
        "shadow-[0_0_1px_rgb(0_0_0/0.12),0_24px_60px_rgb(20_30_80/0.18)] transition-[opacity,transform] duration-500 ease-ios",
        "lg:start-6 lg:end-auto lg:bottom-6 lg:mx-0 lg:w-[430px]",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+40px)] opacity-0"
      )}
      inert={!shown}
      onPointerCancel={onUp}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      ref={cardRef}
    >
      <div aria-hidden="true" className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-black/[0.12]" />
      {pick ? (
        <div className="animate-in fade-in duration-200" key={pick.id}>
          <div className="flex items-start gap-3">
            <ListingMark item={pick} size={56} />
            <div className="min-w-0 flex-1 pt-0.5">
              <h2 className="truncate text-[19px] leading-[1.4] font-semibold text-label">
                {job ? pick.role : `${faNumber(pick.people)} ${pick.role}`}
              </h2>
              <p className="mt-0.5 truncate text-[13px] leading-[1.5] text-label-secondary">
                {job ? `${pick.company} • ${pick.area}` : `آماده‌ی کار • ${pick.area}`}
              </p>
            </div>
            <div className="-me-1 flex shrink-0 items-center gap-1.5">
              {job ? (
                <button
                  aria-label={isSaved ? "حذف از نشان‌شده‌ها" : "نشان کردن"}
                  aria-pressed={isSaved}
                  className="ios-press flex size-9 items-center justify-center rounded-full bg-[#f2f2f7] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                  onClick={() => setSaved((all) => ({ ...all, [pick.id]: !all[pick.id] }))}
                  type="button"
                >
                  <Bookmark
                    aria-hidden="true"
                    className={cn("size-[17px] transition-colors duration-200", isSaved ? "fill-ios-blue text-ios-blue" : "text-label")}
                    strokeWidth={1.9}
                  />
                </button>
              ) : null}
              <button
                aria-label="بستن"
                className="ios-press flex size-9 items-center justify-center rounded-full bg-[#f2f2f7] outline-none focus-visible:ring-2 focus-visible:ring-ios-blue/40"
                onClick={onClose}
                type="button"
              >
                <X aria-hidden="true" className="size-[17px] text-label" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-3 rounded-[20px] [&>*+*]:border-s [&>*+*]:border-hairline bg-[#f6f6f9] py-3">
            {facts.map((fact) => (
              <div className="flex min-w-0 flex-col items-center gap-1 px-2" key={fact.label}>
                <dt className="text-[11px] leading-none text-label-secondary">{fact.label}</dt>
                <dd className="max-w-full truncate text-[14px] leading-[1.3] font-medium text-label tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {job ? <p className="mt-2.5 text-center text-[12px] text-label-tertiary">آگهی {postedLabel(pick.id)} ثبت شده</p> : null}

          {job ? (
            <Link className={cn(CTA, "mt-3 gap-1")} href="/preview/job">
              دیدن آگهی و درخواست
              <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={2.2} />
            </Link>
          ) : (
            <button
              className={cn(CTA, "mt-4 gap-1")}
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect()
                onList(pick.id, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
              }}
              type="button"
            >
              دیدن رزومه‌ها
              <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={2.2} />
            </button>
          )}
          {more > 0 ? (
            <button
              className="mt-1 h-11 w-full text-[15px] text-ios-blue outline-none active:opacity-60"
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect()
                onList(pick.id, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
              }}
              type="button"
            >
              {seeker ? `${faNumber(more)} فرصت دیگه این اطراف` : `${faNumber(more)} گروه دیگه این اطراف`}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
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
