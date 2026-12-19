"use client"

import "maplibre-gl/dist/maplibre-gl.css"

import type { GeoJSONSource, Map as MapLibreMap, StyleSpecification } from "maplibre-gl"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { preconnect } from "react-dom"

import { cn } from "@/lib/utils"

import { TEHRAN_BOUNDS, offsetBy, type LngLat } from "./start-data"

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
  /**
   * Takes part in label collision: when two labels would overlap, the one with the lower number wins and the
   * other steps back (a pin becomes a dot, a place name fades), like Apple Maps.
   */
  collide?: number
}

type Props = {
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

/**
 * The real map of Tehran (OpenStreetMap vector data, a few small tiles) drawn in Jobino's own light style:
 * soft streets and 3D buildings (flat on lighter devices). The camera dives, flies, glides and tilts;
 * anything React renders in `anchors` stands on the map at a real coordinate and follows every move without
 * re-rendering. The library itself is loaded only after the page is on screen.
 */
export function TehranMap({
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

  /* ---------- Place the React anchors on the map ---------- */
  const place = useRef((measure = false, collide = true) => void [measure, collide])
  place.current = (measure = false, collide = true) => {
    const map = mapRef.current
    if (!map) return
    const box = map.getContainer()
    const width = box.clientWidth
    const height = box.clientHeight
    const tilt = map.getPitch() / 60
    const boxes: {
      anchor: MapAnchor
      el: HTMLDivElement
      rect: [number, number, number, number]
    }[] = []
    for (const anchor of anchorsRef.current) {
      const el = anchorEls.current.get(anchor.id)
      if (!el) continue
      const point = map.project(anchor.at)
      const off = point.x < -120 || point.x > width + 120 || point.y < -160 || point.y > height + 160
      el.style.visibility = off ? "hidden" : ""
      if (off) continue
      // Farther away (higher on the screen) reads a little smaller, like real objects on a tilted ground.
      const scale = anchor.depth ? Math.max(0.72, 1 - (1 - point.y / height) * 0.3 * tilt) : 1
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
      const w = (size[0] * scale) / 2 + 4
      const h = size[1] * scale
      // Pins stand above their point; place names sit centred on it.
      const rect: [number, number, number, number] = label.classList.contains("city-pin")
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

    import("maplibre-gl")
      .then(({ default: maplibregl }) => {
        if (cancelled) return
        const lite = isLite()
        try {
          map = new maplibregl.Map({
            container: box,
            style: jobinoStyle(lite),
            pixelRatio: Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2),
            center: initial.center,
            zoom: initial.zoom,
            // A straight-down start hides the shaft behind the pod until the dive is well under way.
            pitch: move === "dive" && initial.pitch === 0 ? 40 : initial.pitch,
            bearing: initial.bearing,
            maxBounds: TEHRAN_BOUNDS,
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
        const addMilad = async () => {
          try {
            const { createMiladLayer } = await import("./milad-layer")
            if (cancelled || !map?.style || map.getLayer("milad-3d-model")) return
            map.addLayer(createMiladLayer(), "heat")
          } catch {
            // MapLibre registers the layer before calling onAdd, which can fail on a limited GL context.
            if (!cancelled && map?.style && map.getLayer("milad-3d-model")) map.removeLayer("milad-3d-model")
          }
        }
        // A restored WebGL context reloads the saved style without custom layers, including any hidden fallback.
        map.on("style.load", () => {
          if (cancelled || !map) return
          if (map.getLayoutProperty("milad-3d", "visibility") === "none") map.setLayoutProperty("milad-3d", "visibility", "visible")
          map.once("idle", addMilad)
        })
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
          let revealed = false
          const reveal = () => {
            if (revealed || cancelled) return
            revealed = true
            setPainted(true)
            window.setTimeout(() => !cancelled && setReady(true), 220)
          }
          map.once("idle", reveal)
          window.setTimeout(reveal, 1500)
        })
      })
      .catch(() => {
        setFailed(true)
        callbacks.current.onArrive?.()
      })

    return () => {
      cancelled = true
      if (map?.style && map.getLayer("milad-3d-model")) map.removeLayer("milad-3d-model")
      map?.remove()
      mapRef.current = null
    }
    // The map is created once; later camera changes go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- Camera ---------- */
  const cameraKey = `${camera.center.join(",")}|${camera.zoom}|${camera.pitch}|${camera.bearing}|${JSON.stringify(camera.padding ?? null)}|${recenterKey}`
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

/* ---------------- Style ---------------- */

const OMT = "openmaptiles"
const MILAD_CENTER: LngLat = [51.37525, 35.74475]
const roadWidth = (base: number, top: number): unknown => ["interpolate", ["exponential", 1.6], ["zoom"], 9, base, 17, top]

/** Jobino's map: a cool, quiet light palette so the blue pins carry the screen. */
function jobinoStyle(lite: boolean): StyleSpecification {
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
        url: `${TILES}/planet`,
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
