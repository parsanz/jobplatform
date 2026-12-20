import type { LngLat } from "../start-data"

// Dimensions are in Mercator units, just like the geometry on the map.
export type LandmarkShape = { at: LngLat; yaw: number; width: number; height: number; depth: number }

// Project the footprint separately from the height so the label stays below it when the map turns.
export function labelBounds(shape: LandmarkShape, zoom: number, pitch: number, bearing: number) {
  const size = 512 * 2 ** zoom
  const a = ((bearing + shape.yaw) * Math.PI) / 180
  const t = (pitch * Math.PI) / 180
  const sin = Math.abs(Math.sin(a)),
    cos = Math.abs(Math.cos(a))
  const halfWidth = size * (shape.width * cos + shape.depth * sin) * 0.5
  const base = size * (shape.depth * cos + shape.width * sin) * 0.46 * Math.cos(t)
  return { halfWidth, base, top: base + size * shape.height * Math.sin(t) }
}
