import maplibregl from "maplibre-gl"
import {
  BoxGeometry,
  type BufferGeometry,
  Camera,
  DirectionalLight,
  HemisphereLight,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"

const WHITE = "#F7F8FC"
const SHADE = "#E9ECF6"
const GLASS = "#C9D4F4"
const TAU = 2 * Math.PI
const UP = new Vector3(0, 1, 0)

// Local metres, Y up. All the profiles use [radius, height] measured from the centre of the lobby floor.
function towerMeshes() {
  const white: BufferGeometry[] = []
  const shade: BufferGeometry[] = []
  const glass: BufferGeometry[] = []
  function lathe(parts: BufferGeometry[], sides: number, ...profile: [number, number][]) {
    const points = profile.map(([r, h]) => new Vector2(r, h))
    parts.push(new LatheGeometry(points, sides))
  }

  const point = (r: number, h: number, angle: number) => new Vector3(r * Math.sin(angle), h, r * Math.cos(angle))
  function rib(parts: BufferGeometry[], start: Vector3, end: Vector3, width: number) {
    const axis = end.clone().sub(start)
    const middle = start.clone().lerp(end, 0.5)
    const beam = new BoxGeometry(width, axis.length(), width)
    beam.applyQuaternion(new Quaternion().setFromUnitVectors(UP, axis.normalize()))
    parts.push(beam.translate(middle.x, middle.y, middle.z))
  }

  // Five inset storeys, with paired struts splaying out under the scalloped roof.
  lathe(shade, 32, [32.5, 0], [32.5, 1.5], [29, 1.5])
  for (let i = 0; i < 5; i++) {
    const h = 1.5 + 4 * i
    lathe(shade, 32, [29, h], [29, h + 3.2], [31, h + 3.2])
    lathe(white, 32, [31, h + 3.2], [31, h + 4], [29, h + 4])
  }
  lathe(white, 32, [29, 21.5], [33, 22], [33, 23], [24, 27], [18, 32], [12, 39])
  for (let i = 0; i < 16; i++) {
    const angle = (i * TAU) / 16
    const foot = point(30, 1.5, angle)
    for (const side of [-1, 1]) {
      const rim = point(33, 23, angle + (side * TAU) / 32)
      const fold = point(24, 28, angle + (side * TAU) / 64)
      rib(white, foot, rim, 1.25)
      rib(shade, rim, fold, 1.6)
      rib(shade, fold, point(13, 39, angle), 1.6)
    }
  }

  // Flat octagonal facets with four long lift recesses between the tapering concrete piers.
  for (let i = 0; i < 8; i++) {
    // Separate panels keep hard normals at each corner.
    const face = new LatheGeometry([new Vector2(14, 30), new Vector2(9.2, 245)], 1, ((i + 0.5) * TAU) / 8, TAU / 8)
    face.computeVertexNormals()
    white.push(face)
  }
  for (let i = 0; i < 4; i++) {
    const angle = (i * TAU) / 4
    const panel = new BoxGeometry(4.1, 195, 0.35).rotateX(-0.0206).translate(0, 137.5, 10.82)
    glass.push(panel.rotateY(angle))
    for (const side of [-1, 1]) {
      const pier = new BoxGeometry(2.2, 210, 2.4).rotateX(-0.025).translate(side * 3.2, 139, 11)
      white.push(pier.rotateY(angle))
    }
  }

  // Flared collar and the triangulated inverted cone up to the 60 m observation deck.
  lathe(shade, 32, [8.4, 244], [10, 245], [11, 250], [15, 254])
  lathe(white, 32, [15, 254], [15, 256], [14, 256])
  for (let i = 0; i < 16; i++) {
    const angle = (i * TAU) / 16
    rib(white, point(9.6, 245, angle), point(13.8, 253, angle), 1.1)
  }
  lathe(glass, 32, [14, 256], [28.5, 278])
  const node = (level: number, column: number) => point(14.6 + level * 4.85, 256 + (level * 22) / 3, (column * TAU) / 16)
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 16; i++) {
      const column = i + (row % 2) * 0.5
      const start = node(row, column)
      rib(white, start, node(row + 1, column - 0.5), 0.95)
      rib(white, start, node(row + 1, column + 0.5), 0.95)
      if (row) rib(shade, start, node(row, column + 1), 0.7)
    }
  }

  // Projecting deck edges frame two recessed ribbons of windows. Above them the terraces step back to the sky dome.
  lathe(shade, 32, [28.5, 278], [30, 279])
  lathe(white, 32, [30, 279], [30, 280.5], [26, 281])
  lathe(glass, 32, [26, 281], [26.5, 286])
  lathe(white, 32, [26.5, 286], [27.5, 286], [27.5, 288], [21, 288])
  lathe(shade, 32, [21, 288], [20, 290], [21, 291])
  lathe(white, 32, [21, 291], [21, 292], [18, 292])
  lathe(glass, 32, [18, 292], [18.5, 296.5])
  lathe(white, 32, [18.5, 296.5], [20, 296.5], [20, 298], [14, 298])
  lathe(shade, 32, [14, 298], [14, 301], [15, 301])
  lathe(white, 32, [15, 301], [15, 302.5], [13, 303])
  lathe(glass, 32, [13, 303], [12.6, 306], [11, 309.5], [8.5, 312], [5, 314])
  lathe(white, 32, [5, 314], [5, 315], [3.5, 315])

  // Three mast sections and their narrow maintenance collars.
  lathe(white, 16, [3.5, 315], [2.7, 372], [3, 372], [3, 373], [2, 373])
  lathe(shade, 16, [2, 373], [1.7, 408], [2, 408], [2, 409], [1.25, 409])
  lathe(white, 16, [1.25, 409], [1, 435], [0, 435])

  function batch(parts: BufferGeometry[], color: string) {
    return new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ color }))
  }
  return [batch(white, WHITE), batch(shade, SHADE), batch(glass, GLASS)]
}

/** `onSettled` runs once: after the first frame has drawn (the simple stand-in is hidden) or if the model failed. */
export function createMiladLayer(onSettled?: () => void): maplibregl.CustomLayerInterface {
  const origin = maplibregl.MercatorCoordinate.fromLngLat([51.37525, 35.74475], 0)
  const scale = origin.meterInMercatorCoordinateUnits()
  // East, up, south in local space become Mercator X, Z, Y. Multiply in double precision before uploading to GL.
  const model = new Matrix4()
    .makeTranslation(origin.x, origin.y, origin.z)
    .scale(new Vector3(scale, -scale, scale))
    .multiply(new Matrix4().makeRotationX(Math.PI / 2))
  const camera = new Camera()
  const scene = new Scene()
  const meshes = towerMeshes()
  const sun = new DirectionalLight(0xffffff, 1.85)
  sun.position.set(-1, 0.76, 0.52)
  scene.add(new HemisphereLight(0xffffff, 0xb6c2df, 1.8), sun, ...meshes)

  let owner: maplibregl.Map | undefined
  let renderer: WebGLRenderer | undefined
  let firstFrame = true
  return {
    id: "milad-3d-model",
    type: "custom",
    renderingMode: "3d",
    onAdd(map, gl) {
      owner = map
      renderer = new WebGLRenderer({ canvas: map.getCanvas(), context: gl })
      renderer.autoClear = false
      renderer.debug.onShaderError = () => {
        throw new Error("Milad shader failed to link")
      }
    },
    render(gl, { defaultProjectionData }) {
      if (!renderer || gl.isContextLost()) return
      try {
        camera.projectionMatrix.fromArray(defaultProjectionData.mainMatrix).multiply(model)
        renderer.resetState()
        renderer.render(scene, camera)
        if (firstFrame) {
          firstFrame = false
          // Leave the extrusion in place through shader compilation. Mutate the style outside the draw pass.
          queueMicrotask(() => {
            owner?.setLayoutProperty("milad-3d", "visibility", "none")
            onSettled?.()
          })
        }
      } catch {
        queueMicrotask(() => {
          owner?.setLayoutProperty("milad-3d", "visibility", "visible")
          owner?.removeLayer(this.id)
          onSettled?.()
        })
      }
    },
    onRemove() {
      owner = undefined
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      renderer?.dispose()
      renderer = undefined
    },
  }
}
