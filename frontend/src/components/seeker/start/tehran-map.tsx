"use client"
/* eslint-disable @next/next/no-img-element -- the map placeholder is a fixed local still, shown before any script runs */

import "maplibre-gl/dist/maplibre-gl.css"

import { LoaderCircle, WifiOff } from "lucide-react"
import type { GeoJSONSource, Map as MapLibreMap, StyleSpecification } from "maplibre-gl"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { preconnect } from "react-dom"

import { cn } from "@/lib/utils"

import { labelBounds, type LandmarkShape } from "./landmarks/size"
import { offsetBy, type LngLat } from "./start-data"
import { TEHRAN, type Region } from "./start-regions"

export type Camera = {
  center: LngLat
  zoom: number
  pitch: number
  bearing: number
  /** Screen space covered by UI (e.g. a sheet), so the centre sits in the visible part. */
  padding?: { top: number; bottom: number; left: number; right: number }
}
/**
 * How the camera reaches a new position: a flight across the city (lifts and lands), a dive (first arrival:
 * comes down and tilts in one gentle curve), a glide, or an instant cut.
 */
export type CameraMove = "fly" | "dive" | "ease" | "jump"

export type MapAnchor = {
  id: string
  at: LngLat
  children: ReactNode
  /** Higher draws on top. */
  z?: number
  /** Shrink with distance when the camera is tilted (pins); labels keep their size. */
  depth?: boolean
  /** Leave the building and its footprint clear above this label. */
  model?: boolean
  /**
   * Takes part in label collision: when two labels would overlap, the one with the lower number wins and the
   * other steps back (a pin becomes a dot, a place name fades), like Apple Maps.
   */
  collide?: number
}

type Props = {
  region: Region
  /** Where the camera starts (before the first move). */
  initial: Camera
  camera: Camera
  move: CameraMove
  duration?: number
  /** Ground rings around a centre: faint guides plus one strong ring that glides between radii. */
  rings?: {
    center: LngLat
    guides: number[]
    active: number
    organic?: boolean
  } | null
  heat?: { points: LngLat[]; visible: boolean } | null
  anchors: MapAnchor[]
  /** Change it to glide back to `camera` after the user panned away. */
  recenterKey?: number
  onArrive?: () => void
  onUserMove?: () => void
  /** The user panned somewhere (tapped = false) or tapped a spot (tapped = true): what is there? */
  onExplore?: (at: LngLat, tapped: boolean, zoom: number) => void
  /** Show MapLibre's own credit; turn off only when the page prints the OpenStreetMap credit itself. */
  attribution?: boolean
  className?: string
}

const BLUE = "#007aff"
const TILES = "https://tiles.openfreemap.org"
const FLY_MS = 2600
const DIVE_MS = 1700

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
/** Camera glides: quick to respond, long soft landing (no overshoot). */
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

/** Older phones, low memory or a slow / data-saving connection get a flat, lighter map. */
/** A modest phone, a slow line or «save data»: draw less and keep every motion on the compositor. */
export function isLite() {
  if (typeof navigator === "undefined") return false
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  // ?lite=1 forces it, so the light version can be checked on any machine.
  if (/[?&]lite=1/.test(window.location.search)) return true
  return (
    (nav.deviceMemory ?? 8) <= 4 ||
    (nav.hardwareConcurrency ?? 8) <= 4 ||
    Boolean(nav.connection?.saveData) ||
    /2g|3g/.test(nav.connection?.effectiveType ?? "")
  )
}

// Leave room for the viewport around edge neighbourhoods, even on a wide screen.
function cameraBounds(region: Region): [LngLat, LngLat] {
  if (region === TEHRAN) return region.bounds
  const [sw, ne] = region.bounds
  return [offsetBy(sw, -5000, -5000), offsetBy(ne, 5000, 5000)]
}

type TileIndex = { tiles: string[]; minzoom?: number; maxzoom?: number }
const loadLibrary = () => import("maplibre-gl")
const loadTower = () => import("./milad-layer")
const loadLandmarks = () => import("./landmarks/layer")
let warm: {
  lib: ReturnType<typeof loadLibrary>
  tower?: ReturnType<typeof loadTower>
  landmarks?: ReturnType<typeof loadLandmarks>
  index: Promise<TileIndex | null>
} | null = null

/**
 * Starts the map library download and the tile index request side by side, the moment this file loads
 * (before React has even mounted), instead of one after the other once the page is on screen.
 */
function warmUp(region?: Region) {
  if (!warm) {
    warm = {
      lib: loadLibrary(),
      index: fetch(`${TILES}/planet`)
        .then((response) => (response.ok ? response.json() : null))
        .then((json: TileIndex | null) =>
          json?.tiles?.length ? { tiles: json.tiles, minzoom: json.minzoom, maxzoom: json.maxzoom } : null
        )
        .catch(() => null),
    }
  }
  if (region === TEHRAN) warm.tower ??= loadTower()
  if (region?.landmark.model) warm.landmarks ??= loadLandmarks()
  return warm
}
if (typeof window !== "undefined") warmUp()

const fetched = new Set<string>()
/**
 * Downloads the tiles a camera will show while the library is still loading, so the first frame and the landing
 * of the opening dive draw from the browser cache instead of waiting on the network. A tilted camera sees far
 * ahead (up the screen) and only a little behind, and the sheet padding moves the centre, so the tiles are picked
 * from the visible trapezoid, not a square around the centre.
 */
function prefetchView(template: string, view: Camera, maxzoom: number, priority: "high" | "low", zoomDelta = 0) {
  const zoom = view.zoom + zoomDelta
  const z = Math.max(0, Math.min(maxzoom, Math.floor(zoom)))
  const n = 2 ** z
  const lat = (view.center[1] * Math.PI) / 180
  const fx = ((view.center[0] + 180) / 360) * n
  const fy = ((1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2) * n
  const tile = 512 * 2 ** (zoom - z)
  const pad = view.padding ?? { top: 0, bottom: 0, left: 0, right: 0 }
  const height = window.innerHeight
  const centreY = pad.top + (height - pad.top - pad.bottom) / 2
  const tilt = Math.sin((view.pitch * Math.PI) / 180)
  const ahead = (centreY / tile) * (1 + 3.8 * tilt)
  const behind = ((height - centreY) / tile) * (1 - 0.4 * tilt)
  const halfWidth = window.innerWidth / 2 / tile
  const turn = (view.bearing * Math.PI) / 180
  const forward = [Math.sin(turn), -Math.cos(turn)]
  const right = [Math.cos(turn), Math.sin(turn)]
  const keys = new Set<string>()
  for (let a = -behind; a <= ahead + 0.01; a += 0.25) {
    const width = halfWidth * (1 + Math.max(0, a) * 1.4 * tilt) + 0.25
    for (let w = -width; w <= width + 0.01; w += 0.25) {
      const x = Math.floor(fx + forward[0] * a + right[0] * w)
      const y = Math.floor(fy + forward[1] * a + right[1] * w)
      if (x >= 0 && y >= 0 && x < n && y < n) keys.add(`${x}/${y}`)
    }
  }
  const jobs: Promise<unknown>[] = []
  for (const key of keys) {
    const [x, y] = key.split("/")
    const url = template.replace("{z}", String(z)).replace("{x}", x).replace("{y}", y)
    if (fetched.has(url)) continue
    fetched.add(url)
    jobs.push(fetch(url, { priority } as RequestInit).catch(() => undefined))
  }
  return Promise.all(jobs)
}

/**
 * The real city map (OpenStreetMap vector data, a few small tiles) drawn in Jobino's own light style:
 * soft streets and 3D buildings (flat on lighter devices). The camera dives, flies, glides and tilts;
 * anything React renders in `anchors` stands on the map at a real coordinate and follows every move without
 * re-rendering. The library itself is loaded only after the page is on screen.
 */
export function TehranMap({
  region,
  initial,
  camera,
  move,
  duration,
  rings,
  heat,
  anchors,
  recenterKey = 0,
  onArrive,
  onUserMove,
  onExplore,
  attribution = true,
  className,
}: Props) {
  preconnect(TILES, { crossOrigin: "anonymous" })
  const boxRef = useRef<HTMLDivElement>(null)
  const currentRegion = useRef(region)
  currentRegion.current = region
  const syncLandmark = useRef<() => void>(() => {})
  const modelShape = useRef<LandmarkShape | undefined>(undefined)
  const layerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const anchorEls = useRef(new Map<string, HTMLDivElement>())
  const anchorsRef = useRef(anchors)
  anchorsRef.current = anchors
  const callbacks = useRef({ onArrive, onUserMove, onExplore })
  callbacks.current = { onArrive, onUserMove, onExplore }
  const sizes = useRef(new WeakMap<HTMLElement, [number, number]>())
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [painted, setPainted] = useState(false)
  // How long the first frame is taking: a slow line gets an honest word, a dead one a way to try again.
  // (The "slow line" wording switches by CSS alone, so it works even before the scripts arrive.)
  const [stuck, setStuck] = useState(false)
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    if (painted) return
    const timer = window.setTimeout(() => setStuck(true), 20000)
    return () => window.clearTimeout(timer)
  }, [painted])

  /* ---------- Place the React anchors on the map ---------- */
  const place = useRef((measure = false, collide = true) => void [measure, collide])
  place.current = (measure = false, collide = true) => {
    const map = mapRef.current
    if (!map) return
    const box = map.getContainer()
    const width = box.clientWidth
    const height = box.clientHeight
    const tilt = map.getPitch() / 60
    const marker = modelShape.current && anchorsRef.current.find((anchor) => anchor.model)
    const shape =
      marker && modelShape.current ? labelBounds(modelShape.current, map.getZoom(), map.getPitch(), map.getBearing()) : undefined
    const origin = marker && modelShape.current && map.project(modelShape.current.at)
    // A street-level view can fill the screen with the building. Keep nearby jobs reachable.
    const reserve = shape && shape.halfWidth < width * 0.4 && shape.top + shape.base < height * 0.45
    const boxes: {
      anchor: MapAnchor
      el: HTMLDivElement
      rect: [number, number, number, number]
    }[] = []
    for (const anchor of anchorsRef.current) {
      const el = anchorEls.current.get(anchor.id)
      if (!el) continue
      const point = map.project(anchor.model && modelShape.current ? modelShape.current.at : anchor.at)
      const off = point.x < -120 || point.x > width + 120 || point.y < -160 || point.y > height + 160
      el.style.visibility = off ? "hidden" : ""
      if (off) continue
      // Farther away (higher on the screen) reads a little smaller, like real objects on a tilted ground.
      const scale = anchor.depth ? Math.max(0.72, 1 - (1 - point.y / height) * 0.3 * tilt) : 1
      const building = anchor.model ? shape : undefined
      const ground = point.y
      if (building) point.y += building.base
      // A crowded pin shrinks to a dot. Keep those dots off the facade, too.
      if (
        reserve &&
        origin &&
        anchor.depth &&
        (anchor.collide ?? 0) > 0 &&
        Math.abs(point.x - origin.x) < shape.halfWidth + 4 &&
        point.y > origin.y - shape.top &&
        point.y < origin.y + shape.base + 4
      ) {
        el.style.visibility = "hidden"
        continue
      }
      el.style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
      if (anchor.collide === undefined || !collide) continue
      const label = el.querySelector<HTMLElement>('[data-label="true"][data-shown="true"]')
      if (!label) {
        if (el.dataset.crowded) delete el.dataset.crowded
        continue
      }
      // Sizes are read when React renders, never during a camera move (no layout work per frame).
      let size = sizes.current.get(label)
      if (!size || measure) {
        size = [label.offsetWidth, label.offsetHeight]
        sizes.current.set(label, size)
      }
      const w = Math.max((size[0] * scale) / 2, building && reserve ? building.halfWidth : 0) + 4
      const h = size[1] * scale
      // Pins stand above their point; place names sit centred on it.
      const rect: [number, number, number, number] = building
        ? [point.x - w, reserve ? ground - building.top : point.y, point.x + w, point.y + h + 6]
        : label.classList.contains("city-pin")
          ? [point.x - w, point.y - h, point.x + w, point.y]
          : [point.x - w, point.y - h / 2, point.x + w, point.y + h / 2]
      boxes.push({ anchor, el, rect })
    }
    boxes.sort((a, b) => (a.anchor.collide ?? 0) - (b.anchor.collide ?? 0))
    const kept: [number, number, number, number][] = []
    for (const { el, rect } of boxes) {
      const hit = kept.some((other) => rect[0] < other[2] && rect[2] > other[0] && rect[1] < other[3] && rect[3] > other[1])
      if (!hit) kept.push(rect)
      const next = hit ? "true" : "false"
      if (el.dataset.crowded !== next) el.dataset.crowded = next
    }
  }
  useLayoutEffect(() => place.current(true))

  /* ---------- Create the map once ---------- */
  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    let cancelled = false
    let map: MapLibreMap | null = null

    const { lib, index } = warmUp(region)
    // The opening view loads with the map itself; fetch where the dive passes and lands meanwhile, so the camera
    // never comes down onto blank ground.
    void index.then((found) => {
      const template = found?.tiles[0]
      if (!template || cancelled) return
      const top = found.maxzoom ?? 14
      void prefetchView(template, { ...initial, pitch: move === "dive" && initial.pitch === 0 ? 40 : initial.pitch }, top, "high")
      if (camera.zoom - initial.zoom < 0.5) return
      void prefetchView(template, camera, top, "low", -1).then(() => {
        if (!cancelled) void prefetchView(template, camera, top, "low")
      })
    })

    Promise.all([lib, index])
      .then(([{ default: maplibregl }, found]) => {
        if (cancelled) return
        const lite = isLite()
        try {
          map = new maplibregl.Map({
            container: box,
            style: jobinoStyle(lite, found),
            pixelRatio: Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2),
            center: initial.center,
            zoom: initial.zoom,
            // A straight-down start hides the shaft behind the pod until the dive is well under way.
            pitch: move === "dive" && initial.pitch === 0 ? 40 : initial.pitch,
            bearing: initial.bearing,
            maxBounds: cameraBounds(region),
            minZoom: 9,
            maxZoom: 18,
            maxPitch: 70,
            attributionControl: false,
            fadeDuration: 0,
            dragRotate: true,
            pitchWithRotate: true,
            cooperativeGestures: false,
          })
        } catch {
          setFailed(true)
          callbacks.current.onArrive?.()
          return
        }
        map.touchZoomRotate.enableRotation()
        if (initial.padding) map.setPadding(initial.padding)
        if (attribution) map.addControl(new maplibregl.AttributionControl({ compact: true }), "top-left")
        mapRef.current = map
        // On a modest phone, pins just ride along while the map moves; who steps back is settled when it stops.
        map.on("move", () => place.current(false, !lite))
        if (lite) map.on("moveend", () => place.current(false, true))
        let userMoving = false
        // Wheel and pinch zooms don't always carry their original event, so remember the last hand on the map.
        let touchedAt = 0
        const touched = () => (touchedAt = performance.now())
        for (const type of ["wheel", "pointerdown", "touchstart"] as const)
          box.addEventListener(type, touched, { passive: true, capture: true })
        map.on("movestart", (event) => {
          if (!(event as { originalEvent?: Event }).originalEvent && performance.now() - touchedAt > 400) return
          userMoving = true
          callbacks.current.onUserMove?.()
        })
        map.on("moveend", () => {
          if (!userMoving || !map) return
          userMoving = false
          const center = map.getCenter()
          callbacks.current.onExplore?.([center.lng, center.lat], false, map.getZoom())
        })
        map.on("click", (event) => callbacks.current.onExplore?.([event.lngLat.lng, event.lngLat.lat], true, map?.getZoom() ?? 0))
        // Wait for the first model frame or fall back to the marker on limited GL contexts.
        let towerSettled = () => {}
        const towerReady = new Promise<void>((resolve) => (towerSettled = resolve))
        let active: Region | undefined
        const addLandmark = async () => {
          if (cancelled || !map?.style) return
          const city = currentRegion.current
          const id = city === TEHRAN ? "milad-3d-model" : "city-landmark"
          if (active === city && map.getLayer(id)) return
          active = city
          modelShape.current = undefined
          if (map.getLayer("city-landmark")) map.removeLayer("city-landmark")
          if (map.getLayer("milad-3d-model")) map.removeLayer("milad-3d-model")
          map.setLayoutProperty("milad-3d", "visibility", city === TEHRAN ? "visible" : "none")
          const { model, at, view } = city.landmark
          if (city !== TEHRAN && !model) {
            // Clear the actual building from the vector tile without replacing it.
            if (view?.footprint) {
              const unit = maplibregl.MercatorCoordinate.fromLngLat(at).meterInMercatorCoordinateUnits()
              const [width, depth] = view.footprint
              modelShape.current = { at, width: width * unit, depth: depth * unit, height: 0, yaw: 0 }
            }
            place.current(true)
            towerSettled()
            return
          }
          try {
            const loaded = warmUp(city)
            const layer = model ? await loaded.landmarks! : await loaded.tower!
            if (currentRegion.current !== city || cancelled || !map?.style || map.getLayer(id)) return
            map.addLayer(
              "createMiladLayer" in layer
                ? layer.createMiladLayer(towerSettled)
                : layer.createLandmarkLayer(model!, (shape) => {
                    modelShape.current = shape
                    place.current(true)
                    towerSettled()
                  }),
              "heat"
            )
          } catch {
            // MapLibre registers the layer before calling onAdd, which can fail on a limited GL context.
            if (cancelled || currentRegion.current !== city) return
            if (map?.style && map.getLayer(id)) map.removeLayer(id)
            towerSettled()
          }
        }
        syncLandmark.current = addLandmark
        // A restored WebGL context reloads the saved style without custom layers, including any hidden fallback.
        map.on("style.load", () => {
          if (cancelled || !map) return
          if (map.getLayer("heat")) map.once("idle", () => void addLandmark())
        })
        // On a slow line "idle" can take long: show the map once its first tiles are in, never while it's blank.
        let tiles = 0
        let firstTile = () => {}
        map.on("data", (event) => {
          const data = event as { dataType?: string; sourceId?: string; tile?: unknown }
          if (data.dataType === "source" && data.sourceId === OMT && data.tile && ++tiles === 1) firstTile()
        })
        // Failed tiles are handled by the placeholder above; keep them out of the console.
        map.on("error", () => undefined)
        map.on("load", () => {
          if (cancelled || !map) return
          map.addSource("rings", { type: "geojson", data: emptyCollection() })
          map.addSource("active-ring", {
            type: "geojson",
            data: emptyCollection(),
          })
          map.addSource("heat", { type: "geojson", data: emptyCollection() })
          map.addLayer({
            id: "heat",
            type: "heatmap",
            source: "heat",
            paint: {
              "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 11, 14, 15, 44],
              "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 11, 0.4, 15, 0.9],
              "heatmap-color": [
                "interpolate",
                ["linear"],
                ["heatmap-density"],
                0,
                "rgba(0,122,255,0)",
                0.3,
                "rgba(0,122,255,0.07)",
                0.7,
                "rgba(0,122,255,0.15)",
                1,
                "rgba(0,122,255,0.24)",
              ],
              "heatmap-opacity": 0,
              "heatmap-opacity-transition": { duration: 900, delay: 0 },
            },
          })
          map.addLayer({
            id: "rings-line",
            type: "line",
            source: "rings",
            paint: {
              "line-color": BLUE,
              "line-opacity": 0.22,
              "line-width": 1,
              "line-dasharray": [2, 2],
            },
          })
          map.addLayer({
            id: "active-ring-fill",
            type: "fill",
            source: "active-ring",
            paint: { "fill-color": BLUE, "fill-opacity": 0.09 },
          })
          map.addLayer({
            id: "active-ring-line",
            type: "line",
            source: "active-ring",
            paint: {
              "line-color": BLUE,
              "line-opacity": 0.65,
              "line-width": 2.5,
            },
          })
          // Show the map only once its first tiles are drawn (or after 1.5s on a slow line), then start the
          // opening camera move a beat later, so the dive happens in view instead of behind a blank screen.
          void addLandmark()
          let revealed = false
          const show = () => {
            if (revealed || cancelled) return
            revealed = true
            setPainted(true)
            window.setTimeout(() => !cancelled && setReady(true), 220)
          }
          // Wait for the detailed tower, but never more than 2.5s: on a slow line the stand-in shows meanwhile.
          const reveal = () => void Promise.race([towerReady, new Promise((resolve) => window.setTimeout(resolve, 2500))]).then(show)
          // Settled without a single tile: the map server can't be reached. Keep the placeholder and offer a retry
          // rather than showing an empty map with pins floating on nothing.
          map.once("idle", () => (tiles > 0 ? reveal() : setOffline(true)))
          if (tiles > 0) window.setTimeout(reveal, 900)
          else firstTile = () => window.setTimeout(reveal, 900)
        })
      })
      .catch(() => {
        setFailed(true)
        callbacks.current.onArrive?.()
      })

    return () => {
      cancelled = true
      if (map?.style && map.getLayer("city-landmark")) map.removeLayer("city-landmark")
      if (map?.style && map.getLayer("milad-3d-model")) map.removeLayer("milad-3d-model")
      map?.remove()
      mapRef.current = null
    }
    // The map is created once; later camera changes go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (ready) syncLandmark.current()
  }, [region, ready])

  /* ---------- Camera ---------- */
  const cameraKey = `${region.name}|${camera.center.join(",")}|${camera.zoom}|${camera.pitch}|${camera.bearing}|${JSON.stringify(camera.padding ?? null)}|${recenterKey}`
  const boundedCity = useRef(region.name)
  const lastCamera = useRef<{ camera: Camera; recenterKey: number } | null>(null)
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    // The user panned here themselves: the camera already is where it should be, keep their zoom and turn.
    const previous = lastCamera.current
    lastCamera.current = { camera, recenterKey }
    const here = map.getCenter()
    const onlyFollowed =
      previous !== null &&
      boundedCity.current === region.name &&
      previous.recenterKey === recenterKey &&
      previous.camera.zoom === camera.zoom &&
      previous.camera.pitch === camera.pitch &&
      previous.camera.bearing === camera.bearing &&
      Math.abs(here.lng - camera.center[0]) < 1e-7 &&
      Math.abs(here.lat - camera.center[1]) < 1e-7
    if (onlyFollowed) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let arrived = false
    const arrive = () => {
      if (arrived) return
      arrived = true
      if (boundedCity.current !== region.name) {
        map.setMaxBounds(cameraBounds(region))
        boundedCity.current = region.name
      }
      callbacks.current.onArrive?.()
    }
    const target = {
      center: camera.center,
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
      padding: camera.padding ?? { top: 0, bottom: 0, left: 0, right: 0 },
    }
    const time = reduce ? 0 : (duration ?? (move === "fly" ? FLY_MS : move === "dive" ? DIVE_MS : 900))
    map.stop()
    // Clamping either end of an intercity flight makes the camera jump.
    if (boundedCity.current !== region.name) {
      map.setMaxBounds(null)
      boundedCity.current = ""
    }
    map.once("moveend", arrive)
    if (move === "jump" || time === 0) map.jumpTo(target)
    else if (move === "fly")
      map.flyTo({
        ...target,
        duration: time,
        curve: 1.5,
        easing: easeInOut,
        essential: true,
      })
    else if (move === "dive")
      map.easeTo({
        ...target,
        duration: time,
        easing: easeInOut,
        essential: true,
      })
    else
      map.easeTo({
        ...target,
        duration: time,
        easing: camera.pitch === 0 ? easeInOut : easeOutQuart,
        essential: true,
      })
    // If nothing moved (same camera) moveend may not fire.
    const fallback = window.setTimeout(arrive, time + 400)
    return () => {
      window.clearTimeout(fallback)
      map.off("moveend", arrive)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraKey, ready])

  /* ---------- Rings ---------- */
  const shown = useRef(0)
  const ringKey = rings ? `${rings.center.join(",")}|${rings.guides.join(",")}|${rings.active}` : ""
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const guides = map.getSource("rings") as GeoJSONSource | undefined
    const active = map.getSource("active-ring") as GeoJSONSource | undefined
    if (!guides || !active) return
    if (!rings) {
      guides.setData(emptyCollection())
      active.setData(emptyCollection())
      shown.current = 0
      return
    }
    guides.setData({
      type: "FeatureCollection",
      features: rings.guides.map((radius) => circle(rings.center, radius, rings.organic)),
    })
    const from = shown.current
    const to = rings.active
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const start = performance.now()
    const length = reduce ? 1 : 1000
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / length)
      const radius = from + (to - from) * easeOutExpo(t)
      shown.current = radius
      active.setData(
        radius > 1
          ? {
              type: "FeatureCollection",
              features: [circle(rings.center, radius, rings.organic)],
            }
          : emptyCollection()
      )
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ringKey, ready])

  /* ---------- Heat (where people are) ---------- */
  const heatKey = heat ? `${heat.points.length}|${heat.points[0]?.join(",")}|${heat.visible}` : ""
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const source = map.getSource("heat") as GeoJSONSource | undefined
    if (!source) return
    if (heat) {
      source.setData({
        type: "FeatureCollection",
        features: heat.points.map((at) => ({
          type: "Feature",
          properties: {},
          geometry: { type: "Point", coordinates: at },
        })),
      })
    }
    map.setPaintProperty("heat", "heatmap-opacity", heat?.visible ? 1 : 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heatKey, ready])

  return (
    <div className={cn("jobino-map absolute isolate overflow-hidden bg-[#edf0f6]", className)}>
      <div
        className={cn(
          "size-full",
          move !== "dive" && "transition-opacity duration-700 ease-out-expo",
          painted || failed ? "opacity-100" : "opacity-0"
        )}
        ref={boxRef}
      />
      <MapSkeleton city={region.name} failed={failed || stuck || offline} shown={!painted || failed || offline} />
      <div aria-hidden={failed} className="pointer-events-none absolute inset-0 overflow-hidden" ref={layerRef}>
        {anchors.map((anchor) => (
          <div
            className="map-anchor"
            key={anchor.id}
            ref={(el) => {
              if (el) anchorEls.current.set(anchor.id, el)
              else anchorEls.current.delete(anchor.id)
            }}
            style={{
              zIndex: anchor.z ?? 1,
              visibility: ready ? undefined : "hidden",
            }}
          >
            {anchor.children}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Geometry ---------------- */

function emptyCollection(): GeoJSON.FeatureCollection {
  return { type: "FeatureCollection", features: [] }
}

/** A ring on the ground; `organic` bends it a little so it reads like a real walking reach, not a compass. */
function circle(center: LngLat, radius: number, organic = false): GeoJSON.Feature<GeoJSON.Polygon> {
  const points: LngLat[] = []
  const steps = 96
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    const bend = organic ? 1 + 0.07 * Math.sin(angle * 3 + 0.6) + 0.04 * Math.sin(angle * 5 + 2.1) : 1
    points.push(offsetBy(center, Math.cos(angle) * radius * bend, Math.sin(angle) * radius * bend))
  }
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [points] },
  }
}

/** Before hydration we don't yet know which city's still is safe to show. */
export function MapSkeleton({ city, shown, failed }: { city?: string; shown: boolean; failed: boolean }) {
  return (
    <div
      aria-hidden={!shown}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-[opacity,visibility] duration-300 ease-out",
        shown ? "opacity-100" : "invisible opacity-0"
      )}
    >
      {/* A 36 KB still of the opening frame; captured from the live map at a 390×844 phone. */}
      {city === TEHRAN.name && (
        <img alt="" className="absolute inset-0 size-full object-cover" decoding="async" fetchPriority="high" src="/map/opening.webp" />
      )}
      <div className="absolute inset-x-0 top-[46%] flex justify-center px-6">
        <div
          className="map-skeleton-pill pointer-events-auto flex h-10 items-center gap-2 rounded-full bg-white/95 ps-3.5 pe-4 text-[14px] text-label shadow-[0_2px_12px_rgb(15_23_42/0.08)]"
          role="status"
        >
          {failed ? (
            <>
              <WifiOff aria-hidden="true" className="size-4 text-label-secondary" strokeWidth={2} />
              <span>نقشه باز نشد</span>
              <button
                className="-me-2 h-10 px-2 font-medium text-ios-blue active:opacity-60"
                onClick={() => window.location.reload()}
                type="button"
              >
                دوباره امتحان کن
              </button>
            </>
          ) : (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-label-secondary" strokeWidth={2.25} />
              <span className="grid">
                <span className="map-skeleton-now [grid-area:1/1]">
                  {city ? `داریم نقشه‌ی ${city} رو میاریم…` : "داریم نقشه رو میاریم…"}
                </span>
                <span className="map-skeleton-later [grid-area:1/1]">اینترنت یه کم کنده، نقشه داره میاد…</span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Style ---------------- */

const OMT = "openmaptiles"
const MILAD_CENTER: LngLat = [51.37525, 35.74475]
const roadWidth = (base: number, top: number): unknown => ["interpolate", ["exponential", 1.6], ["zoom"], 9, base, 17, top]

/** Jobino's map: a cool, quiet light palette so the blue pins carry the screen. */
function jobinoStyle(lite: boolean, index: TileIndex | null): StyleSpecification {
  const major = ["match", ["get", "class"], ["primary", "trunk"], true, false]
  const motorway = ["match", ["get", "class"], ["motorway"], true, false]
  const mid = ["match", ["get", "class"], ["secondary", "tertiary"], true, false]
  const minor = ["match", ["get", "class"], ["minor", "service"], true, false]
  const notTunnel = ["!=", ["get", "brunnel"], "tunnel"]

  return {
    version: 8,
    sources: {
      [OMT]: {
        type: "vector",
        // The index was already fetched alongside the library; inlining it saves the map one more round trip.
        ...(index ? { tiles: index.tiles, minzoom: index.minzoom ?? 0, maxzoom: index.maxzoom ?? 14 } : { url: `${TILES}/planet` }),
        attribution: "© OpenStreetMap",
      },
      // The Milad Tower ships with the app, so it stands from the first frame, whatever the network does.
      milad: { type: "geojson", data: miladModel(), tolerance: 0 },
    },
    sky: {
      "sky-color": "#c8d7ff",
      "horizon-color": "#e6e4fb",
      "fog-color": "#eef0f8",
      "sky-horizon-blend": 0.7,
      "horizon-fog-blend": 0.8,
      "fog-ground-blend": 0.25,
      "atmosphere-blend": 0,
    },
    light: {
      anchor: "viewport",
      color: "#ffffff",
      intensity: 0.32,
      position: [1.3, 200, 35],
    },
    layers: [
      {
        id: "bg",
        type: "background",
        paint: { "background-color": "#edf0f6" },
      },
      {
        id: "residential",
        type: "fill",
        source: OMT,
        "source-layer": "landuse",
        filter: ["match", ["get", "class"], ["residential", "suburb", "neighbourhood"], true, false],
        paint: { "fill-color": "#e9ecf5", "fill-opacity": 0.7 },
      },
      {
        id: "green",
        type: "fill",
        source: OMT,
        "source-layer": "landcover",
        filter: ["match", ["get", "class"], ["grass", "wood", "farmland"], true, false],
        paint: { "fill-color": "#d4ead6", "fill-opacity": 0.85 },
      },
      {
        id: "park",
        type: "fill",
        source: OMT,
        "source-layer": "park",
        paint: { "fill-color": "#cfe8d3" },
      },
      {
        id: "airport",
        type: "fill",
        source: OMT,
        "source-layer": "aeroway",
        filter: ["==", ["geometry-type"], "Polygon"],
        paint: { "fill-color": "#e3e6f0" },
      },
      {
        id: "water",
        type: "fill",
        source: OMT,
        "source-layer": "water",
        paint: { "fill-color": "#bdd5f8" },
      },
      {
        id: "waterway",
        type: "line",
        source: OMT,
        "source-layer": "waterway",
        paint: {
          "line-color": "#bdd5f8",
          "line-width": roadWidth(0.5, 4) as never,
        },
      },

      // Road casings (soft edges)
      {
        id: "minor-casing",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        minzoom: 12,
        filter: ["all", minor, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#dde1ec",
          "line-width": roadWidth(0.5, 16) as never,
        },
      },
      {
        id: "mid-casing",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", mid, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#d6dbe8",
          "line-width": roadWidth(0.8, 24) as never,
        },
      },
      {
        id: "major-casing",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", major, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#d0d6e4",
          "line-width": roadWidth(1.2, 30) as never,
        },
      },
      {
        id: "motorway-casing",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", motorway, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#c9d0e0",
          "line-width": roadWidth(1.6, 36) as never,
        },
      },

      // Road fills
      {
        id: "minor",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        minzoom: 12,
        filter: ["all", minor, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffffff",
          "line-width": roadWidth(0.3, 13) as never,
        },
      },
      {
        id: "mid",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", mid, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffffff",
          "line-width": roadWidth(0.5, 20) as never,
        },
      },
      {
        id: "major",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", major, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffffff",
          "line-width": roadWidth(0.8, 26) as never,
        },
      },
      {
        id: "motorway",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", motorway, notTunnel] as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#fbfcff",
          "line-width": roadWidth(1.1, 32) as never,
        },
      },
      {
        id: "rail",
        type: "line",
        source: OMT,
        "source-layer": "transportation",
        filter: ["all", ["match", ["get", "class"], ["rail", "transit"], true, false], notTunnel] as never,
        paint: {
          "line-color": "#cdd2e1",
          "line-width": roadWidth(0.4, 3) as never,
        },
      },

      // Buildings: flat footprints far away, rising into 3D as the camera comes down.
      {
        id: "building-flat",
        type: "fill",
        source: OMT,
        "source-layer": "building",
        minzoom: 12,
        ...(lite ? {} : { maxzoom: 13.8 }),
        paint: {
          "fill-color": "#e2e5ef",
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0, 13, 1],
        },
      },
      ...(lite ? [] : [buildings3d()]),
      {
        id: "milad-3d",
        type: "fill-extrusion",
        source: "milad",
        paint: {
          "fill-extrusion-color": ["get", "color"],
          "fill-extrusion-base": ["get", "base"],
          "fill-extrusion-height": ["get", "top"],
          "fill-extrusion-opacity": 1,
          "fill-extrusion-vertical-gradient": true,
        },
      },
    ],
  } as StyleSpecification
}

/**
 * The Milad Tower as stacked rings: podium, lobby, the tapering shaft, the multi-tier head and the antenna.
 * Heights follow the real tower (≈435 m to the tip, the head at ≈250–315 m).
 */
function miladModel(): GeoJSON.FeatureCollection {
  const [lng, lat] = MILAD_CENTER
  const ring = (radius: number, sides = 32) => {
    const points: [number, number][] = []
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2
      points.push([lng + (Math.cos(a) * radius) / (111_320 * Math.cos((lat * Math.PI) / 180)), lat + (Math.sin(a) * radius) / 111_320])
    }
    return points
  }
  const WHITE = "#f7f8fc"
  const SHADE = "#e9ecf6"
  const GLASS = "#c9d4f4"
  const parts: [number, number, number, string][] = [
    // radius (m), base, top, colour
    [62, 0, 8, SHADE],
    [34, 8, 40, WHITE],
    [22, 40, 70, WHITE],
    [15, 70, 150, WHITE],
    [13, 150, 244, WHITE],
    [22, 244, 252, SHADE],
    [30, 252, 262, WHITE],
    [34, 262, 272, GLASS],
    [35, 272, 284, WHITE],
    [33, 284, 292, GLASS],
    [28, 292, 304, WHITE],
    [20, 304, 316, SHADE],
    [7, 316, 372, WHITE],
    [3, 372, 435, SHADE],
  ]
  return {
    type: "FeatureCollection",
    features: parts.map(([radius, base, top, color]) => ({
      type: "Feature",
      properties: { base, top, color },
      geometry: { type: "Polygon", coordinates: [ring(radius)] },
    })),
  }
}

const TOP = ["coalesce", ["get", "render_height"], 9]
const BASE = ["coalesce", ["get", "render_min_height"], 0]
const TALL = [">", ["coalesce", ["get", "render_height"], 0], 120]

function buildings3d() {
  return {
    id: "building-3d",
    type: "fill-extrusion",
    source: OMT,
    "source-layer": "building",
    minzoom: 13,
    // The tiles also have 20–249 m lobby rings and shaft sections inside the tower footprint.
    filter: [
      "all",
      ["<", ["coalesce", ["get", "render_height"], 0], 250],
      ["any", ["<", TOP, 20], [">", ["distance", { type: "Point", coordinates: MILAD_CENTER }], 15]],
    ],
    paint: {
      "fill-extrusion-color": "#f6f7fb",
      // Fully opaque: stacked parts (the Milad Tower is many) would otherwise show through each other.
      "fill-extrusion-opacity": 1,
      // Base and top rise together while the camera comes down; a fixed base above a still-growing top made the
      // upper parts of tall buildings vanish at some zooms.
      // Tall landmarks (the Milad Tower) stand at full height at every zoom, so they never sink into the map.
      "fill-extrusion-base": ["interpolate", ["linear"], ["zoom"], 13, ["case", TALL, BASE, 0], 14.2, BASE],
      "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13, ["case", TALL, TOP, 0], 14.2, TOP],
      "fill-extrusion-vertical-gradient": true,
    },
  } as const
}
