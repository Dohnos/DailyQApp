import * as THREE from 'three'
import type { Gear } from '../../shared/shop.ts'
import { add, ball, box, cone, cyl, outline, toon, type Season } from './kit.ts'

const SKIN = 0xf2b48c

type Paint = (g: CanvasRenderingContext2D) => void
const plaid = (base: string, light: string, dark: string): Paint => (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 64, 64)
  g.globalAlpha = 0.55; g.fillStyle = light; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32)
  g.globalAlpha = 0.6; g.fillStyle = dark; g.fillRect(47, 0, 3, 64); g.fillRect(0, 47, 64, 3); g.globalAlpha = 1
}
const SHIRTS: Record<string, [Paint, number, number]> = {
  zaklad: [plaid('#d5302a', '#fff', '#5a0a0a'), 5, 3],
  modra: [plaid('#2463ad', '#fff', '#0b2450'), 5, 3],
  zelena: [plaid('#2f7a44', '#f4e9b0', '#0f3a1e'), 5, 3],
  namornik: [(g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1f4f94'; g.fillRect(0, 8, 64, 24) }, 1, 7],
  dres: [(g) => { g.fillStyle = '#cf2027'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.fillRect(0, 26, 64, 16); g.fillStyle = '#1c4b94'; g.fillRect(0, 29, 64, 10) }, 1, 1],
  kroj: [(g) => {
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c9252b'
    for (let i = 0; i < 4; i++) { const x = i * 16 + 8; g.beginPath(); g.arc(x, 20, 4.5, 0, 7); g.fill(); g.fillRect(x - 1, 24, 2, 14) }
    g.fillStyle = '#2f7a44'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16 + 2, 30, 5, 3); g.fillRect(i * 16 + 10, 30, 5, 3) }
    g.fillStyle = '#e0a51c'; g.fillRect(0, 44, 64, 3)
  }, 3, 2],
}
function shirtOf(id: string) {
  const [paint, u, v] = SHIRTS[id] ?? SHIRTS.zaklad!
  const c = document.createElement('canvas'); c.width = c.height = 64
  paint(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); t.colorSpace = THREE.SRGBColorSpace
  return toon({ map: t })
}

const S = { smooth: true }
type G3 = THREE.Group
const tube = (pts: [number, number, number][], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 20, r, 8)

/** Pokrývky hlavy. Střed hlavy je v y = 0,22, poloměr 0,5. */
const HATS: Record<string, (h: G3) => void> = {
  kulich(h) {
    add(h, new THREE.SphereGeometry(0.53, 26, 14, 0, 6.2832, 0, Math.PI / 2), 0x23508f, [0, 0.36, -0.02], S)
    add(h, new THREE.TorusGeometry(0.505, 0.085, 10, 28), 0xf6f1e2, [0, 0.42, -0.02], { ...S, rot: [Math.PI / 2, 0, 0] })
    add(h, new THREE.TorusGeometry(0.44, 0.05, 8, 28), 0xf6f1e2, [0, 0.66, -0.02], { ...S, rot: [Math.PI / 2, 0, 0] })
    add(h, ball(0.17, 14, 10), 0xd5302a, [0, 0.98, -0.02], S)
  },
  klobouk(h) {
    const o = { ...S, rot: [-0.09, 0, 0.04] as [number, number, number] }
    add(h, cyl(0.74, 0.76, 0.05, 30), 0x3c6b3f, [0, 0.52, -0.03], o); add(h, cyl(0.36, 0.5, 0.36, 26), 0x3c6b3f, [0, 0.7, -0.05], o)
    add(h, cyl(0.475, 0.51, 0.1, 26), 0x7a2a22, [0, 0.58, -0.035], o); add(h, cone(0.07, 0.5, 6), 0xf3efe4, [0.44, 0.86, -0.06], { ...S, rot: [0.25, 0, -0.35], scale: [1, 1, 0.4] })
  },
  ksiltovka(h) {
    add(h, new THREE.SphereGeometry(0.53, 26, 14, 0, 6.2832, 0, Math.PI / 2), 0xd5302a, [0, 0.38, -0.02], { ...S, scale: [1, 0.86, 1] })
    add(h, cyl(0.44, 0.44, 0.05, 26), 0x1d3f78, [0, 0.42, 0.42], { ...S, rot: [0.16, 0, 0], scale: [1, 1, 0.9] }); add(h, ball(0.05), 0x1d3f78, [0, 0.85, -0.02], S)
  },
  helma(h) {
    add(h, new THREE.SphereGeometry(0.58, 26, 14, 0, 6.2832, 0, Math.PI / 2), 0xf2b705, [0, 0.38, -0.04], { ...S, scale: [0.95, 0.9, 1.12] })
    for (const x of [-0.24, 0, 0.24]) add(h, new THREE.CapsuleGeometry(0.05, 0.5, 4, 10), 0x1d2438, [x, 0.84 - Math.abs(x) * 0.28, 0.02], { ...S, rot: [Math.PI / 2, 0, 0] })
    for (const x of [-1, 1]) add(h, tube([[0.52 * x, 0.36, 0], [0.5 * x, 0.02, 0.1], [0.12 * x, -0.27, 0.2]], 0.024), 0x1d2438, [0, 0, 0], S)
  },
  slamak(h) {
    const o = { ...S, rot: [-0.08, 0, 0] as [number, number, number] }
    add(h, cyl(0.86, 0.92, 0.05, 30), 0xe9c465, [0, 0.5, -0.03], o); add(h, cyl(0.4, 0.5, 0.32, 26), 0xf0d27c, [0, 0.67, -0.05], o); add(h, cyl(0.48, 0.51, 0.1, 26), 0xc9252b, [0, 0.57, -0.04], o)
    for (const [x, c] of [[0.3, 0xffffff], [0.44, 0x2f6fc0]] as const) add(h, ball(0.075, 10, 8), c, [x, 0.6, 0.32 - (x - 0.3)], S)
  },
  muchomurka(h) {
    add(h, new THREE.SphereGeometry(0.86, 30, 16, 0, 6.2832, 0, Math.PI / 2), 0xd5252a, [0, 0.42, -0.02], { ...S, scale: [1, 0.72, 1] }); add(h, cyl(0.86, 0.5, 0.1, 30), 0xf8f0dc, [0, 0.38, -0.02], S)
    for (const [a, b] of [[0, 0.2], [0.5, 0.95], [-0.7, 0.8], [2.4, 0.8], [3.6, 0.9], [1.5, 0.75], [-1.7, 1], [0.1, 1.2], [5.2, 1.25]] as const) add(h, ball(0.12, 10, 8), 0xffffff, [Math.sin(a) * Math.sin(b) * 0.86, 0.42 + Math.cos(b) * 0.62, -0.02 + Math.cos(a) * Math.sin(b) * 0.86], { ...S, scale: [1, 0.7, 1] })
  },
  cylindr(h) { const o = { ...S, rot: [-0.05, 0, 0.05] as [number, number, number] }; add(h, cyl(0.68, 0.68, 0.05, 30), 0x23263a, [0, 0.52, -0.03], o); add(h, cyl(0.5, 0.44, 0.8, 28), 0x23263a, [0, 0.93, -0.05], o); add(h, cyl(0.46, 0.45, 0.13, 28), 0xc9252b, [0, 0.61, -0.035], o) },
  koruna(h) {
    add(h, cyl(0.52, 0.49, 0.2, 28), 0xf2b91d, [0, 0.55, -0.02], S); add(h, ball(0.42, 20, 14), 0xb5202c, [0, 0.66, -0.02], { ...S, scale: [1, 0.62, 1] })
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, x = Math.sin(a) * 0.5, z = Math.cos(a) * 0.5 - 0.02; add(h, new THREE.CapsuleGeometry(0.07, 0.2, 4, 10), 0xf2b91d, [x, 0.8, z], S); add(h, ball(0.085, 12, 9), 0xf2b91d, [x, 1, z], S); add(h, ball(0.065, 10, 8), i % 2 ? 0x2c9b58 : 0x2463ad, [x * 1.08, 0.57, z * 1.08], S) }
    for (let i = 0; i < 2; i++) add(h, new THREE.TorusGeometry(0.46, 0.035, 8, 24, Math.PI), 0xf2b91d, [0, 0.66, -0.02], { ...S, rot: [0, (i * Math.PI) / 2, 0], scale: [1, 0.95, 1] })
    add(h, box(0.05, 0.22, 0.05), 0xf2b91d, [0, 1.2, -0.02]); add(h, box(0.15, 0.05, 0.05), 0xf2b91d, [0, 1.22, -0.02])
  },
}
/** Ozdoby na krk. Krk je v y ≈ 1,74, hrudník končí v z ≈ 0,46. */
const NECK: Record<string, (b: G3) => void> = {
  sala(b) { add(b, new THREE.TorusGeometry(0.33, 0.115, 10, 24), 0xf2b705, [0, 1.74, 0.02], { ...S, rot: [Math.PI / 2 - 0.1, 0, 0] }); add(b, box(0.2, 0.5, 0.08), 0xf2b705, [0.17, 1.46, 0.45], { ...S, rot: [-0.12, 0, 0.12] }); add(b, box(0.21, 0.08, 0.085), 0x23508f, [0.195, 1.28, 0.47], { ...S, rot: [-0.12, 0, 0.12] }) },
  satek(b) { add(b, new THREE.TorusGeometry(0.33, 0.09, 10, 24), 0x23508f, [0, 1.72, 0.02], { ...S, rot: [Math.PI / 2 - 0.15, 0, 0] }); add(b, cone(0.3, 0.42, 3), 0x23508f, [0, 1.47, 0.42], { ...S, rot: [Math.PI + 0.12, 0, 0], scale: [1, 1, 0.25] }); for (const [x, y] of [[-0.09, 1.56], [0.09, 1.56], [0, 1.44]] as const) add(b, ball(0.03, 8, 6), 0xffffff, [x, y, 0.5]) },
  motylek(b) { for (const x of [-1, 1]) add(b, cone(0.13, 0.24, 10), 0xc9252b, [0.13 * x, 1.66, 0.4], { ...S, rot: [0, 0, (Math.PI / 2) * x], scale: [1, 1, 0.55] }); add(b, ball(0.06, 10, 8), 0x8d1620, [0, 1.66, 0.42], S) },
  dalekohled(b) { add(b, tube([[-0.3, 1.74, 0.1], [-0.24, 1.5, 0.4], [-0.12, 1.3, 0.5]], 0.022), 0x4a2f1a, [0, 0, 0], S); add(b, tube([[0.3, 1.74, 0.1], [0.24, 1.5, 0.4], [0.12, 1.3, 0.5]], 0.022), 0x4a2f1a, [0, 0, 0], S); for (const x of [-0.12, 0.12]) { add(b, cyl(0.08, 0.11, 0.3, 14), 0x2a2f42, [x, 1.2, 0.56], { ...S, rot: [0.15, 0, 0] }); add(b, cyl(0.12, 0.12, 0.05, 14), 0xe0a51c, [x, 1.05, 0.54], { ...S, rot: [0.15, 0, 0] }) } add(b, box(0.14, 0.08, 0.08), 0x2a2f42, [0, 1.24, 0.56]) },
  fotak(b) { for (const x of [-1, 1]) add(b, tube([[0.3 * x, 1.74, 0.1], [0.28 * x, 1.45, 0.42], [0.22 * x, 1.26, 0.5]], 0.022), 0x4a2f1a, [0, 0, 0], S); add(b, box(0.46, 0.27, 0.16), 0x2a2f42, [0, 1.18, 0.55]); add(b, box(0.46, 0.08, 0.165), 0xcfd5da, [0, 1.31, 0.55]); add(b, cyl(0.11, 0.12, 0.14, 18), 0xcfd5da, [0, 1.17, 0.67], { ...S, rot: [Math.PI / 2, 0, 0] }); add(b, cyl(0.08, 0.08, 0.02, 18), 0x3d6fae, [0, 1.17, 0.75], { ...S, rot: [Math.PI / 2, 0, 0] }); add(b, box(0.1, 0.07, 0.1), 0xcfd5da, [0, 1.38, 0.55]) },
}
const straps = (b: G3, color: number) => { for (const x of [-0.27, 0.27]) add(b, new THREE.TorusGeometry(0.4, 0.045, 8, 20, Math.PI), color, [x, 1.3, -0.02], { ...S, rot: [0, Math.PI / 2, 0], scale: [1.12, 1.12, 1] }) }
const sack = (b: G3, main: number, pocket: number, mat: number) => {
  const p = new THREE.Group(); p.position.set(0, 1.28, -0.52)
  add(p, ball(0.4, 20, 14), main, [0, 0, 0], { ...S, scale: [1, 1.15, 0.72] }); add(p, ball(0.24, 16, 12), pocket, [0, -0.14, -0.22], { ...S, scale: [1.1, 0.85, 0.6] })
  add(p, cyl(0.13, 0.13, 0.9, 16), mat, [0, 0.5, 0], { ...S, rot: [0, 0, Math.PI / 2] })
  for (const x of [-0.28, 0.28]) add(p, cyl(0.137, 0.137, 0.05, 16), 0x5b3a1e, [x, 0.5, 0], { ...S, rot: [0, 0, Math.PI / 2] })
  b.add(p); straps(b, pocket)
}
const BACK: Record<string, (b: G3) => void> = {
  zaklad: (b) => sack(b, 0x3f7a4a, 0x2e5c39, 0x2f6fc0),
  cerveny: (b) => sack(b, 0xd5302a, 0x96191c, 0xf2b705),
  nuse(b) {
    straps(b, 0x6b4226); const p = new THREE.Group(); p.position.set(0, 1.22, -0.62); p.rotation.x = -0.08
    add(p, cyl(0.42, 0.28, 0.95, 18), 0xc08a4a, [0, 0, 0], { ...S, scale: [1, 1, 0.8] }); for (const y of [-0.28, 0, 0.28]) add(p, new THREE.TorusGeometry(0.36 + y * 0.09, 0.035, 6, 24), 0x8a5a2b, [0, y, 0], { ...S, rot: [Math.PI / 2, 0, 0], scale: [1, 0.8, 1] })
    for (const [x, z, c] of [[-0.2, 0.05, 0xd5302a], [0.16, 0.1, 0xe8b93a], [0, -0.14, 0xd5302a], [0.24, -0.1, 0x9cbf3b], [-0.06, 0.12, 0xe0632a]] as const) add(p, ball(0.15, 12, 9), c, [x, 0.52, z], S)
    b.add(p)
  },
  kytara(b) {
    add(b, tube([[0.42, 1.62, 0.1], [0.1, 1.4, 0.5], [-0.42, 1, 0.1]], 0.03), 0x6b4226, [0, 0, 0], S)
    const p = new THREE.Group(); p.position.set(0, 1.12, -0.6); p.rotation.set(0, 0, 0.62)
    const o = { ...S, rot: [Math.PI / 2, 0, 0] as [number, number, number] }
    add(p, cyl(0.42, 0.42, 0.2, 24), 0xc9792f, [0, -0.18, 0], o); add(p, cyl(0.32, 0.32, 0.2, 24), 0xc9792f, [0, 0.3, 0], o); add(p, cyl(0.13, 0.13, 0.02, 18), 0x3a2418, [0, 0.12, -0.11], o)
    add(p, box(0.12, 1.15, 0.08), 0x4a2f1a, [0, 1, -0.06]); add(p, box(0.2, 0.3, 0.07), 0x3a2418, [0, 1.66, -0.06]); add(p, box(0.26, 0.05, 0.04), 0x3a2418, [0, -0.34, -0.12]); add(p, box(0.05, 1.4, 0.01), 0xf3efe4, [0, 0.4, -0.125])
    b.add(p)
  },
  krosna(b) {
    straps(b, 0x23508f); const p = new THREE.Group(); p.position.set(0, 1.4, -0.6)
    add(p, new THREE.CapsuleGeometry(0.4, 0.75, 8, 20), 0x23508f, [0, 0.1, 0], { ...S, scale: [1, 1, 0.75] }); add(p, new THREE.CapsuleGeometry(0.2, 0.3, 6, 14), 0x1a3c6e, [0, -0.15, -0.26], { ...S, scale: [1.2, 1, 0.7] })
    add(p, cyl(0.17, 0.17, 1.1, 16), 0xe0632a, [0, 0.98, 0], { ...S, rot: [0, 0, Math.PI / 2] }); add(p, cyl(0.14, 0.14, 1, 16), 0x3f7a4a, [0, -0.66, -0.05], { ...S, rot: [0, 0, Math.PI / 2] })
    add(p, cyl(0.12, 0.1, 0.18, 14), 0xcfd5da, [0.46, 0.1, -0.1], S); b.add(p)
  },
}
const cane = (s: G3, wood: number, tip = 0x9aa3ab) => {
  add(s, cyl(0.045, 0.036, 2.05, 10), wood, [0, 0.12, 0], S); add(s, new THREE.TorusGeometry(0.11, 0.042, 8, 16, Math.PI * 1.15), wood, [0, 1.14, 0.1], { ...S, rot: [0, Math.PI / 2, 0] })
  add(s, cone(0.036, 0.1, 8), tip, [0, -0.93, 0], { ...S, rot: [Math.PI, 0, 0] })
}
const tags = (s: G3) => { for (const [y, c] of [[0.78, 0xe8b93a], [0.62, 0xe8eef0], [0.46, 0xd08a4a]] as const) add(s, cyl(0.058, 0.058, 0.1, 10), c, [0, y, 0.004], S) }
const CANES: Record<string, (s: G3) => void> = {
  zaklad(s) { cane(s, 0x9a6a3a); tags(s) },
  bila(s) { cane(s, 0xf1ece0); for (const [y, a] of [[0.95, 0], [0.3, 1], [0.05, 2.5], [-0.3, 0.5], [-0.6, 2]] as const) add(s, box(0.05, 0.03, 0.05), 0x2b2b33, [Math.sin(a) * 0.028, y, Math.cos(a) * 0.028]); tags(s) },
  destnik(s) { cane(s, 0x5b3a1e, 0xcfd5da); add(s, cone(0.19, 1.25, 10), 0xc9252b, [0, -0.12, 0], { rot: [Math.PI, 0, 0] }); add(s, cyl(0.1, 0.1, 0.06, 12), 0xf2b705, [0, 0.12, 0], S); add(s, cyl(0.13, 0.2, 0.08, 10), 0x8d1620, [0, 0.52, 0], S) },
  valaska(s) { add(s, cyl(0.05, 0.036, 2.15, 10), 0xb07a3e, [0, 0.14, 0], S); add(s, box(0.07, 0.17, 0.34), 0xd9b13a, [0, 1.16, 0.12]); add(s, cone(0.17, 0.2, 4), 0xe6ebee, [0, 1.15, 0.36], { rot: [Math.PI / 2, 0, 0], scale: [0.25, 1, 1.25] }); add(s, box(0.08, 0.12, 0.16), 0xd9b13a, [0, 1.17, -0.12]); for (let i = 0; i < 5; i++) add(s, cyl(0.054, 0.054, 0.035, 10), i % 2 ? 0xc9252b : 0x2f7a44, [0, 0.9 - i * 0.12, 0], S); add(s, cone(0.036, 0.1, 8), 0x9aa3ab, [0, -0.96, 0], { ...S, rot: [Math.PI, 0, 0] }) },
  zlata(s) { cane(s, 0xf2b91d, 0xffe9a0); add(s, ball(0.085, 14, 10), 0xc9252b, [0, 1.02, 0.02], S); for (const y of [0.78, 0.62, 0.46]) add(s, cyl(0.06, 0.06, 0.08, 10), 0xffe9a0, [0, y, 0], S) },
}
/** Parťáci stojí na y = 0 a dívají se stejně jako Pepík, směrem +Z. */
export const MATES: Record<string, () => G3> = {
  jezevcik() {
    const g = new THREE.Group(), c = 0x8a4a22, d = 0x5b2f16
    add(g, new THREE.CapsuleGeometry(0.21, 0.72, 8, 16), c, [0, 0.4, -0.1], { ...S, rot: [Math.PI / 2, 0, 0] })
    for (const x of [-0.13, 0.13]) for (const z of [-0.5, 0.28]) add(g, cyl(0.07, 0.08, 0.26, 10), d, [x, 0.13, z], S)
    add(g, ball(0.21, 16, 12), c, [0, 0.72, 0.42], S); add(g, new THREE.CapsuleGeometry(0.1, 0.2, 6, 12), c, [0, 0.66, 0.66], { ...S, rot: [Math.PI / 2, 0, 0] }); add(g, ball(0.055, 10, 8), 0x1d1a18, [0, 0.69, 0.88], S)
    for (const x of [-1, 1]) { add(g, ball(0.13, 12, 9), d, [0.2 * x, 0.66, 0.38], { ...S, scale: [0.45, 1.5, 0.9] }); add(g, ball(0.034, 8, 6), 0x1d1a18, [0.09 * x, 0.79, 0.59], S) }
    add(g, new THREE.TorusGeometry(0.17, 0.035, 8, 18), 0xc9252b, [0, 0.56, 0.32], { ...S, rot: [0.7, 0, 0] }); const t = add(g, cyl(0.02, 0.05, 0.4, 8), c, [0, 0.62, -0.72], { ...S, rot: [-0.7, 0, 0] }); t.name = 'ocas'
    return g
  },
  kocka() {
    const g = new THREE.Group(), c = 0x9a8f80, d = 0x5d5348
    add(g, new THREE.CapsuleGeometry(0.19, 0.34, 8, 16), c, [0, 0.46, -0.06], { ...S, rot: [Math.PI / 2, 0, 0] }); for (const z of [-0.2, -0.05, 0.1]) add(g, new THREE.TorusGeometry(0.19, 0.022, 6, 18), d, [0, 0.46, z], S)
    for (const x of [-0.11, 0.11]) for (const z of [-0.28, 0.16]) { add(g, cyl(0.05, 0.05, 0.36, 8), c, [x, 0.2, z], S); add(g, ball(0.065, 8, 6), 0xffffff, [x, 0.04, z + 0.02], S) }
    add(g, ball(0.23, 18, 14), c, [0, 0.76, 0.3], { ...S, scale: [1.08, 0.92, 0.9] }); add(g, ball(0.1, 10, 8), 0xffffff, [0, 0.69, 0.47], { ...S, scale: [1.2, 0.8, 0.7] }); add(g, ball(0.03, 8, 6), 0xe88a8a, [0, 0.74, 0.54], S)
    for (const x of [-1, 1]) { add(g, cone(0.085, 0.18, 4), c, [0.14 * x, 0.98, 0.28], { rot: [0, Math.PI / 4, -0.15 * x] }); add(g, ball(0.045, 10, 8), 0xa8c83a, [0.095 * x, 0.8, 0.475], S); add(g, box(0.014, 0.06, 0.02), 0x1d1a18, [0.095 * x, 0.8, 0.52]) }
    const t = add(g, tube([[0, 0.5, -0.36], [0, 0.72, -0.56], [0.05, 0.98, -0.5], [0.12, 1.08, -0.44]], 0.045), d, [0, 0, 0], S); t.name = 'ocas'
    return g
  },
  husa() {
    const g = new THREE.Group(), w = 0xffffff, o = 0xef8a1d
    add(g, ball(0.34, 20, 14), w, [0, 0.52, -0.05], { ...S, scale: [0.85, 0.85, 1.3] }); add(g, cone(0.14, 0.3, 8), w, [0, 0.66, -0.52], { ...S, rot: [-1.1, 0, 0] })
    add(g, tube([[0, 0.6, 0.24], [0, 0.95, 0.34], [0, 1.2, 0.3]], 0.095), w, [0, 0, 0], S); add(g, ball(0.15, 16, 12), w, [0, 1.27, 0.34], S); add(g, cone(0.075, 0.24, 8), o, [0, 1.25, 0.54], { ...S, rot: [Math.PI / 2, 0, 0], scale: [1.2, 1, 0.8] })
    for (const x of [-1, 1]) { add(g, ball(0.028, 8, 6), 0x1d1a18, [0.1 * x, 1.32, 0.44], S); add(g, ball(0.24, 14, 10), 0xe7ebee, [0.24 * x, 0.56, -0.1], { ...S, scale: [0.35, 0.7, 1.3] }); add(g, cyl(0.03, 0.03, 0.26, 6), o, [0.13 * x, 0.14, 0], S); add(g, box(0.17, 0.035, 0.24), o, [0.13 * x, 0.02, 0.07]) }
    return g
  },
  jezek() {
    const g = new THREE.Group(); add(g, ball(0.32, 18, 14), 0xc99a68, [0, 0.3, 0.06], { ...S, scale: [0.9, 0.82, 1.15] })
    for (let i = 0; i < 70; i++) { const y = 1 - (i / 69) * 1.25, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), v = new THREE.Vector3(Math.cos(a) * q, Math.max(-0.2, y), Math.sin(a) * q); if (v.z > 0.55) continue; const s = add(g, cone(0.045, 0.2, 5), i % 3 ? 0x5a3b22 : 0x7a5433, [v.x * 0.31, 0.32 + v.y * 0.28, -0.03 + v.z * 0.36]); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()) }
    add(g, cone(0.12, 0.24, 12), 0xc99a68, [0, 0.27, 0.46], { ...S, rot: [Math.PI / 2, 0, 0] }); add(g, ball(0.045, 10, 8), 0x1d1a18, [0, 0.28, 0.59], S); for (const x of [-1, 1]) { add(g, ball(0.032, 8, 6), 0x1d1a18, [0.11 * x, 0.37, 0.41], S); add(g, ball(0.06, 8, 6), 0x8a5a3a, [0.14 * x, 0.04, 0.2], S) }
    add(g, ball(0.12, 12, 9), 0xd5302a, [0.05, 0.68, -0.05], S); add(g, cyl(0.012, 0.012, 0.08, 5), 0x4a2f1a, [0.05, 0.82, -0.05], S)
    return g
  },
  kapr() {
    const g = new THREE.Group(); add(g, cyl(0.4, 0.31, 0.52, 22), 0x2f6fc0, [0, 0.26, 0], S); add(g, new THREE.TorusGeometry(0.4, 0.035, 8, 26), 0x1a3c6e, [0, 0.52, 0], { ...S, rot: [Math.PI / 2, 0, 0] }); add(g, cyl(0.37, 0.37, 0.02, 22), 0xa9dcf2, [0, 0.49, 0], S)
    add(g, new THREE.TorusGeometry(0.41, 0.02, 6, 24, Math.PI), 0xcfd5da, [0, 0.52, -0.02], { ...S, rot: [-1.2, 0, 0] })
    const f = new THREE.Group(); f.name = 'ryba'; f.position.set(0, 0.62, 0.04); g.add(f)
    add(f, ball(0.23, 16, 12), 0xa98a3c, [0, 0.04, 0], { ...S, scale: [0.72, 1.2, 0.8] }); add(f, new THREE.TorusGeometry(0.06, 0.025, 8, 14), 0xe3b8a0, [0, 0.16, 0.2], S); for (const x of [-1, 1]) { add(f, ball(0.05, 10, 8), 0xffffff, [0.12 * x, 0.2, 0.12], S); add(f, ball(0.026, 8, 6), 0x1d1a18, [0.14 * x, 0.2, 0.16], S); add(f, cone(0.1, 0.2, 5), 0x7d6326, [0.2 * x, 0, 0], { rot: [0, 0, -1.9 * x], scale: [1, 1, 0.3] }) }
    return g
  },
}

export type Mood = 'idle' | 'walk' | 'wave' | 'joy' | 'shrug' | 'plant'

/** Pepík poskládaný z jednoduchých tvarů. Dívá se směrem +Z, stojí na y = 0. */
export class Pepik {
  readonly root = new THREE.Group()
  private body = new THREE.Group()
  private head = new THREE.Group()
  private legL = new THREE.Group()
  private legR = new THREE.Group()
  private armL = new THREE.Group()
  private armR = new THREE.Group()
  private lids: THREE.Object3D[] = []
  private mouth: THREE.Mesh
  private mood: Mood = 'idle'
  private since = 0
  private t = 0

  private mate?: THREE.Object3D

  constructor(season: Season, gear: Gear = {}, solo = false) {
    const cold = season === 'zima'
    const s = { smooth: true }
    const shirt = shirtOf(gear.kosile ?? 'zaklad')
    this.root.add(this.body, this.legL, this.legR)
    this.body.add(this.armL, this.armR)

    for (const [leg, x] of [[this.legL, 0.2], [this.legR, -0.2]] as const) {
      leg.position.set(x, 0.86, 0)
      if (cold) {
        add(leg, cyl(0.19, 0.17, 0.66, 14), 0x35506e, [0, -0.3, 0], s)
        add(leg, cyl(0.19, 0.2, 0.26, 14), 0x6b4226, [0, -0.68, 0], s)
        add(leg, ball(0.2), 0x6b4226, [0, -0.76, 0.12], { ...s, scale: [0.95, 0.5, 1.35] })
      } else {
        add(leg, cyl(0.21, 0.23, 0.36, 14), 0xc9a36a, [0, -0.14, 0], s)
        add(leg, cyl(0.12, 0.11, 0.3, 12), SKIN, [0, -0.42, 0], s)
        add(leg, cyl(0.125, 0.12, 0.24, 12), 0xffffff, [0, -0.64, 0], s)
        add(leg, ball(0.15), 0xffffff, [0, -0.74, 0.1], { ...s, scale: [0.9, 0.55, 1.4] })
        add(leg, box(0.29, 0.07, 0.5), 0x7a4a28, [0, -0.825, 0.09], s)
        add(leg, box(0.3, 0.07, 0.1), 0x7a4a28, [0, -0.69, 0.2], { ...s, rot: [0.5, 0, 0] })
        add(leg, box(0.3, 0.06, 0.09), 0x7a4a28, [0, -0.66, 0.02], s)
      }
    }

    add(this.body, new THREE.SphereGeometry(0.5, 28, 20), shirt, [0, 1.24, 0], { scale: [1, 1.12, 0.92] })
    add(this.body, cyl(0.46, 0.4, 0.2, 24), cold ? 0x35506e : 0xc9a36a, [0, 0.86, 0], { ...s, scale: [1, 1, 0.92] })
    add(this.body, cyl(0.475, 0.465, 0.08, 24), 0x5b3a1e, [0, 0.96, 0], { ...s, scale: [1, 1, 0.92] })
    add(this.body, box(0.13, 0.1, 0.05), 0xe8b93a, [0, 0.96, 0.43], s)

    ;(BACK[gear.zada ?? 'zaklad'] ?? BACK.zaklad!)(this.body)

    for (const [arm, side] of [[this.armL, 1], [this.armR, -1]] as const) {
      arm.position.set(0.5 * side, 1.5, 0.04)
      add(arm, new THREE.CapsuleGeometry(0.13, 0.28, 6, 14), shirt, [0.05 * side, -0.2, 0], { rot: [0, 0, 0.22 * side] })
      add(arm, new THREE.CapsuleGeometry(0.09, 0.18, 6, 12), cold ? shirt : SKIN, [0.11 * side, -0.46, 0.03], { ...s, rot: [-0.2, 0, 0.12 * side] })
      add(arm, ball(0.13), cold ? 0x23508f : SKIN, [0.14 * side, -0.64, 0.07], s)
    }
    const stick = new THREE.Group()
    stick.position.set(-0.15, -0.64, 0.14)
    ;(CANES[gear.hul ?? 'zaklad'] ?? CANES.zaklad!)(stick)
    this.armR.add(stick)

    // hlava
    const h = this.head
    h.position.set(0, 1.92, 0)
    this.body.add(h)
    add(h, ball(0.5, 30, 22), SKIN, [0, 0.22, 0], { ...s, scale: [1, 0.98, 0.95] })
    for (const x of [-1, 1]) {
      add(h, ball(0.12), SKIN, [0.49 * x, 0.2, 0], { ...s, scale: [0.6, 1, 0.9] })
      add(h, ball(0.1), 0x7a4a28, [0.42 * x, 0.32, -0.08], { ...s, scale: [0.8, 1.3, 1.6] })
      const eye = add(h, ball(0.068), 0x1d1a18, [0.17 * x, 0.3, 0.435], { ...s, scale: [0.9, 1.15, 0.6] })
      add(eye, ball(0.024), 0xffffff, [0.018, 0.026, 0.06], s)
      this.lids.push(eye)
      add(h, new THREE.CapsuleGeometry(0.026, 0.12, 4, 8), 0x6a3f20, [0.18 * x, 0.45, 0.43], { ...s, rot: [0, 0, Math.PI / 2 - 0.16 * x] })
      add(h, ball(0.095), 0xef8f7a, [0.31 * x, 0.13, 0.365], { ...s, scale: [1, 0.7, 0.35], rot: [0, 0.6 * x, 0] })
      // knír ze dvou půlek
      add(h, new THREE.CapsuleGeometry(0.068, 0.17, 6, 12), 0x7a4a28, [0.115 * x, 0.075, 0.49], { ...s, rot: [0, 0.35 * x, Math.PI / 2 - 0.3 * x] })
    }
    add(h, ball(0.125, 18, 14), 0xf09a7c, [0, 0.19, 0.52], s)
    this.mouth = add(h, new THREE.TorusGeometry(0.1, 0.022, 8, 16, Math.PI), 0x9c3b34, [0, 0.0, 0.47], { ...s, rot: [0.2, 0, Math.PI] })

    HATS[gear.hlava ?? (cold ? 'kulich' : 'klobouk')]?.(h)
    const neck = gear.krk ?? (cold ? 'sala' : '')
    NECK[neck]?.(this.body)
    outline(this.root)
    const mate = gear.partak && !solo ? MATES[gear.partak]?.() : undefined
    if (mate) { this.mate = outline(mate); mate.position.set(1.02, 0, 0.8); this.root.add(mate) }
  }

  set(mood: Mood) { this.mood = mood; this.since = 0 }

  update(dt: number) {
    this.t += dt; this.since += dt
    const { t, since } = this
    const k = 1 - Math.exp(-dt * 12)
    const to = (o: THREE.Object3D, x: number, z = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k }
    let y = 0, headX = 0, headZ = 0, headY = 0, legs = 0
    let L = [0, 0], A = [0, 0]
    if (this.mood === 'walk') {
      const p = t * 9
      legs = Math.sin(p) * 0.6
      L = [-Math.sin(p) * 0.5, 0.08]; A = [Math.sin(p) * 0.32 - 0.1, -0.05]
      y = Math.abs(Math.cos(p)) * 0.09; headZ = Math.sin(p) * 0.04
    } else if (this.mood === 'wave') {
      L = [-0.25, 2 + Math.sin(t * 9) * 0.3]; headZ = -0.1
      if (since > 2.4) this.set('idle')
    } else if (this.mood === 'joy') {
      L = [-0.2, 2.15]; A = [-0.5, -0.5]
      y = Math.abs(Math.sin(since * 7)) * 0.42 * Math.max(0, 1 - since / 1.9); headX = -0.18
      if (since > 1.9) this.set('idle')
    } else if (this.mood === 'shrug') {
      L = [-0.7, 0.75]; A = [-0.25, -0.4]; headY = Math.sin(since * 8) * 0.4 * Math.max(0, 1 - since / 1.4); headX = 0.16
      if (since > 2) this.set('idle')
    } else if (this.mood === 'plant') {
      const d = Math.min(1, since / 0.35)
      A = [-0.9 * (1 - d) - 0.1, -0.1]; L = [-0.2, 0.9]; y = (1 - d) * 0.25
      if (since > 1.2) this.set('joy')
    } else {
      L = [Math.sin(t * 1.7) * 0.04, 0.14]; A = [-0.12 + Math.sin(t * 1.7 + 1) * 0.02, -0.16]
      headY = Math.sin(t * 0.6) * 0.16; headZ = Math.sin(t * 0.9) * 0.03
    }
    to(this.armL, L[0]!, L[1]); to(this.armR, A[0]!, A[1])
    to(this.legL, legs); to(this.legR, -legs)
    this.root.position.y += (y - this.root.position.y) * Math.min(1, dt * 24)
    to(this.head, headX, headZ)
    this.head.rotation.y += (headY - this.head.rotation.y) * k
    this.body.scale.y = 1 + Math.sin(t * 2.2) * 0.008
    const blink = t % 3.7 < 0.12 ? 0.12 : 1.15
    for (const e of this.lids) e.scale.y = blink
    this.mouth.scale.setScalar(this.mood === 'joy' || this.mood === 'wave' ? 1.35 : 1)
    if (this.mate) {
      const go = this.mood === 'walk', hop = go ? Math.abs(Math.sin(t * 11)) * 0.09 : this.mood === 'joy' ? Math.abs(Math.sin(since * 9)) * 0.22 : 0
      this.mate.position.y = hop - this.root.position.y
      this.mate.rotation.z = go ? Math.sin(t * 11) * 0.06 : 0
      const tail = this.mate.getObjectByName('ocas'), fish = this.mate.getObjectByName('ryba')
      if (tail) tail.rotation.z = Math.sin(t * (this.mood === 'joy' ? 16 : 6)) * 0.35
      if (fish) { fish.position.y = 0.58 + Math.sin(t * 2.4) * 0.06; fish.rotation.y = Math.sin(t * 1.3) * 0.5 }
    }
  }

  dispose() {
    this.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.MeshToonMaterial; if (m.map) { m.map.dispose(); m.dispose() } } })
  }
}
