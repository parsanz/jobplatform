import maplibregl from "maplibre-gl"
import {
  AmbientLight,
  type BufferGeometry,
  Camera,
  DirectionalLight,
  DoubleSide,
  MathUtils,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import type { LngLat } from "../start-data"
import type { LandmarkShape } from "./size"

// Use the unrounded footprint centres for the geometry, independent of the rounded place label.
// OpenStreetMap ways 380807930, 533137304 and 183148796 (bridge axis between its two ends).
const placements = {
  hafezieh: { at: [52.5585012, 29.6257709], yaw: 0, radius: 1 },
  avicenna: { at: [48.5131338, 34.7915293], yaw: 0, radius: 5 },
  "si-o-se-pol": { at: [51.6675145, 32.644587], yaw: -6.5, radius: 1 },
} satisfies Record<string, { at: LngLat; yaw: number; radius: number }>

export type LandmarkModel = keyof typeof placements

// The local GLBs contain a single mesh in metres, with no textures, materials or ground plane.
async function loadGeometry(model: LandmarkModel, signal: AbortSignal): Promise<BufferGeometry> {
  const response = await fetch(`/map/landmarks/${model}.glb`, { signal })
  if (!response.ok) throw new Error("Landmark unavailable")
  const { scene } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), "")
  const mesh = scene.children[0]
  if (!(mesh instanceof Mesh)) throw new Error("Missing landmark mesh")
  mesh.material.dispose()
  return mesh.geometry
}

export function createLandmarkLayer(model: LandmarkModel, onSettled: (shape?: LandmarkShape) => void): maplibregl.CustomLayerInterface {
  const { at, yaw, radius } = placements[model]
  const origin = maplibregl.MercatorCoordinate.fromLngLat(at)
  const unit = origin.meterInMercatorCoordinateUnits()
  const matrix = new Matrix4()
    .makeTranslation(origin.x, origin.y, 0)
    .scale(new Vector3(unit, -unit, unit))
    .multiply(new Matrix4().makeRotationX(Math.PI / 2))

  const abort = new AbortController()
  const camera = new Camera()
  const scene = new Scene()
  const sun = new DirectionalLight()
  let owner: maplibregl.Map | undefined
  let renderer: WebGLRenderer | undefined
  let body: Mesh<BufferGeometry, MeshLambertMaterial> | undefined
  let restoreBuildings: (() => void) | undefined
  let firstFrame: LandmarkShape | undefined
  let azimuth = 0
  let polar = 0

  function fallback() {
    if (!owner) return
    owner.removeLayer("city-landmark")
    onSettled()
  }

  return {
    id: "city-landmark",
    type: "custom",
    renderingMode: "3d",
    onAdd(map, gl) {
      owner = map
      void loadGeometry(model, abort.signal)
        .then((geometry) => {
          if (abort.signal.aborted) {
            geometry.dispose()
            return
          }
          const buildings = map.getLayer("building-3d")
          const color = buildings && map.getPaintProperty("building-3d", "fill-extrusion-color")
          const material = new MeshLambertMaterial({ color: typeof color === "string" ? color : "#f6f7fb", side: DoubleSide })
          body = new Mesh(geometry, material)
          // Lite mode omits the museum that normally supports the tower.
          if (!buildings && model === "avicenna") geometry.translate(0, -5, 0)
          geometry.computeBoundingBox()
          const bounds = geometry.boundingBox!
          const size = bounds.getSize(new Vector3())
          firstFrame = { at, yaw, width: size.x * unit, height: bounds.max.y * unit, depth: size.z * unit }
          geometry.rotateY(MathUtils.degToRad(yaw))

          // Follow the same viewport light as the surrounding extrusions when the map turns.
          const light = map.getLight()
          const [, angle, tilt] =
            Array.isArray(light.position) && typeof light.position[0] === "number"
              ? (light.position as [number, number, number])
              : [1.3, 200, 35]
          const intensity = typeof light.intensity === "number" ? light.intensity : 0.32
          azimuth = angle
          polar = MathUtils.degToRad(tilt)
          sun.intensity = Math.PI * intensity * 1.8
          scene.add(new AmbientLight(0xffffff, Math.PI * (1 - intensity) ** 2), sun, body)
          renderer = new WebGLRenderer({ canvas: map.getCanvas(), context: gl })
          renderer.autoClear = false
          renderer.debug.onShaderError = () => {
            throw new Error("Landmark shader failed to link")
          }

          // Remove only the duplicate extrusion. Keep the museum under the tower in place.
          if (buildings) {
            const previous = map.getFilter("building-3d") as maplibregl.ExpressionSpecification | undefined
            if (previous) {
              const outside: maplibregl.ExpressionSpecification = [">", ["distance", { type: "Point", coordinates: at }], radius]
              map.setFilter("building-3d", [
                "all",
                previous,
                model === "avicenna" ? ["any", outside, ["<=", ["get", "render_height"], 5]] : outside,
              ])
              restoreBuildings = () => map.setFilter("building-3d", previous)
            }
          }
          map.triggerRepaint()
        })
        .catch(fallback)
    },
    render(gl, { defaultProjectionData }) {
      if (!owner || !renderer || gl.isContextLost()) return
      try {
        sun.position.setFromSphericalCoords(1, polar, -MathUtils.degToRad(azimuth + owner.getBearing()))
        camera.projectionMatrix.fromArray(defaultProjectionData.mainMatrix).multiply(matrix)
        renderer.resetState()
        renderer.render(scene, camera)
        if (firstFrame) {
          const shape = firstFrame
          firstFrame = undefined
          queueMicrotask(() => {
            if (owner) onSettled(shape)
          })
        }
      } catch {
        queueMicrotask(fallback)
      }
    },
    onRemove() {
      abort.abort()
      if (owner?.getLayer("building-3d")) restoreBuildings?.()
      owner = undefined
      body?.geometry.dispose()
      body?.material.dispose()
      renderer?.dispose()
      renderer = undefined
    },
  }
}
