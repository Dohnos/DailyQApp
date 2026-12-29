import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Poloměr „malé planety“, po které Pepík chodí. */
export const R = 60
/** Úhly podél cesty se zadávají pro planetu s poloměrem 24, aby vzdálenosti nezávisely na R. */
export const BASE = 24

export type Season = 'zima' | 'jaro' | 'leto' | 'podzim'
export const seasonOf = (date: string): Season => {
  const m = +date.slice(5, 7)
  return m === 12 || m <= 2 ? 'zima' : m <= 5 ? 'jaro' : m <= 8 ? 'leto' : 'podzim'
}

const mats = new Map<string, THREE.MeshLambertMaterial>()
export function mat(color: number | string, smooth = false) {
  const key = `${color}|${smooth}`
  let m = mats.get(key)
  if (!m) mats.set(key, (m = new THREE.MeshLambertMaterial({ color, flatShading: !smooth })))
  return m
}

type V3 = [number, number, number]
export function add(
  parent: THREE.Object3D, geo: THREE.BufferGeometry, color: number | string | THREE.Material,
  pos: V3 = [0, 0, 0], opt: { rot?: V3; scale?: number | V3; smooth?: boolean } = {},
) {
  const m = new THREE.Mesh(geo, color instanceof THREE.Material ? color : mat(color, opt.smooth))
  m.position.set(...pos)
  if (opt.rot) m.rotation.set(...opt.rot)
  if (opt.scale !== undefined) typeof opt.scale === 'number' ? m.scale.setScalar(opt.scale) : m.scale.set(...opt.scale)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}

export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
export const cyl = (top: number, bottom: number, h: number, seg = 8) => new THREE.CylinderGeometry(top, bottom, h, seg)
export const cone = (r: number, h: number, seg = 8) => new THREE.ConeGeometry(r, h, seg)
export const ball = (r: number, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h)
export const rock = (r: number, d = 0) => new THREE.DodecahedronGeometry(r, d)

/** Sedlová střecha: šířka × výška × hloubka, hřeben podél Z. */
export function gable(w: number, h: number, d: number) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)])
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2)
}

/** Spojí jednobarevné díly do jedné sítě s barvou ve vrcholech, aby se kreslily jedním voláním. */
export function bake(group: THREE.Object3D): THREE.Group {
  group.updateMatrixWorld(true)
  const inv = group.matrixWorld.clone().invert()
  const flat: THREE.BufferGeometry[] = []
  const out = new THREE.Group()
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    const m = o.material as THREE.MeshLambertMaterial
    const matrix = inv.clone().multiply(o.matrixWorld)
    if (m.map || m.transparent) {
      const c = new THREE.Mesh(o.geometry, m)
      c.applyMatrix4(matrix)
      c.castShadow = o.castShadow
      out.add(c)
      return
    }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
    g = g.applyMatrix4(matrix)
    const n = g.attributes.position!.count
    const col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) m.color.toArray(col, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    if (m.flatShading) g.computeVertexNormals()
    flat.push(g)
  })
  if (flat.length) {
    const mesh = new THREE.Mesh(mergeGeometries(flat), new THREE.MeshLambertMaterial({ vertexColors: true }))
    mesh.castShadow = mesh.receiveShadow = true
    out.add(mesh)
  }
  return out
}

export function rng(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Výška terénu. Kolem cesty (z = 0) je rovno, dozadu se zvedají kopce. */
export function height(theta: number, z: number) {
  const n = Math.sin(theta * 5 + z * 0.35) * 0.6 + Math.sin(theta * 11 - z * 0.5 + 1.3) * 0.35 + Math.sin(theta * 3 + 4) * 0.5
  return smooth(3.5, 12, -z) * (1.1 + n) * 1.25 - smooth(1.6, 5, z) * 0.35
}

/** Umístí objekt na povrch planety. */
export function plant<T extends THREE.Object3D>(o: T, theta: number, z: number, turn = 0, lift = 0): T {
  const phi = z / R, h = R + height(theta, z) + lift
  theta *= BASE / R
  o.position.set(h * Math.cos(phi) * Math.sin(theta), h * Math.cos(phi) * Math.cos(theta), h * Math.sin(phi))
  o.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -theta)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), phi * 0.35))
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn))
  return o
}
