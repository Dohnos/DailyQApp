import * as THREE from 'three'
import type { LandmarkId } from '../../shared/types.ts'
import { add, ball, box, cone, cyl, gable, rock, type Season } from './kit.ts'
import { church, house, pine, shrink, tree, windows } from './props.ts'

// Dominanty obcí od ledna 2027. Stejná pravidla jako v props.ts: základna na y = 0, výška zhruba 4–6.
const SNOW = 0xf7fbfd, o = { smooth: true }, G = () => new THREE.Group()
const hill = (s: Season) => (s === 'zima' ? 0xe6eef2 : 0x7aa758), water = (s: Season) => (s === 'zima' ? 0xb9ddea : 0x4f9fcf)
type P = [number, number, number]
/** Hladká trubka podle bodů v rovině kolmé na pohled. */
const tube = (g: THREE.Object3D, pts: P[], r: number, color: number, closed = false) =>
  add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), pts.length * 8, r, 10, closed), color, [0, 0, 0], o)
const put = (g: THREE.Object3D, c: THREE.Object3D, x: number, z: number, y = 0) => { c.position.set(x, y, z); g.add(c) }
const eye = (g: THREE.Object3D, x: number, y: number, z: number, r = 0.1) => { add(g, ball(r, 12, 9), 0x1d1a18, [x, y, z], o); add(g, ball(r * 0.35, 8, 6), 0xffffff, [x + r * 0.3, y + r * 0.35, z + r * 0.8], o) }
/** Kamenná socha na podstavci. */
function statue(s: Season, k = 1, arm = 1) {
  const g = G(), st = 0xd8d2c4, dk = 0xb3ab9a
  add(g, box(1, 0.3, 1), dk, [0, 0.15, 0]); add(g, box(0.75, 1.1, 0.75), dk, [0, 0.85, 0]); add(g, box(0.95, 0.16, 0.95), st, [0, 1.45, 0])
  add(g, cone(0.5, 1.7, 12), st, [0, 2.3, 0], o); add(g, ball(0.32, 12, 9), st, [0, 2.75, 0], { ...o, scale: [1.15, 1, 0.9] }); add(g, ball(0.25, 12, 9), st, [0, 3.25, 0], o)
  add(g, cyl(0.09, 0.11, 0.85, 8), st, [arm * 0.42, 2.95, 0.1], { ...o, rot: [0, 0, -arm * 0.75] }); add(g, cyl(0.09, 0.11, 0.6, 8), st, [-arm * 0.28, 2.55, 0.25], { ...o, rot: [0.7, 0, arm * 0.5] })
  if (s === 'zima') add(g, ball(0.24, 10, 7), SNOW, [0, 3.42, 0], { ...o, scale: [1, 0.5, 1] })
  g.scale.setScalar(k)
  return g
}

export const DOMINANTY = {
  bobr(s) {
    const g = G(), f = 0x8a5a34, d = 0x5b3a1e, l = 0xb98252
    add(g, cyl(2.5, 2.6, 0.12, 30), water(s), [-2, 0.06, 0.6], { scale: [1.1, 1, 0.6] })
    // hrad z větví
    for (let i = 0; i < 16; i++) add(g, cyl(0.09, 0.11, 2.1, 6), [0x9c6c3e, 0x7a5636, 0x6b4226][i % 3]!, [-3 + Math.sin(i * 2.4) * 0.6, 0.35 + (i % 4) * 0.28, -0.5 + Math.cos(i * 2.4) * 0.5], { rot: [0.3 * Math.sin(i), i * 0.7, 1.15 + (i % 3) * 0.3] })
    if (s === 'zima') add(g, ball(0.8, 12, 8), SNOW, [-3, 1.35, -0.5], { ...o, scale: [1.2, 0.4, 0.9] })
    // bobr
    add(g, ball(1.25, 20, 14), f, [0.5, 1.45, 0], { ...o, scale: [0.95, 1.15, 0.85] }); add(g, ball(0.85, 18, 12), l, [0.62, 1.3, 0.45], { ...o, scale: [0.85, 1.1, 0.8] }); add(g, ball(0.85, 18, 14), f, [0.7, 3.15, 0.15], o)
    for (const x of [0.15, 1.25]) add(g, ball(0.22, 10, 8), d, [x, 3.85, 0.1], o); add(g, ball(0.42, 14, 10), l, [0.78, 2.9, 0.8], { ...o, scale: [1.15, 0.8, 0.8] }); add(g, ball(0.16, 10, 8), 0x1d1a18, [0.8, 3.12, 1.1], o)
    for (const x of [0.69, 0.9]) add(g, box(0.19, 0.42, 0.08), 0xffffff, [x, 2.5, 1.08]); eye(g, 0.42, 3.4, 0.86); eye(g, 1.1, 3.4, 0.86)
    add(g, ball(0.8, 16, 10), d, [-0.95, 0.55, -0.1], { ...o, scale: [1.35, 0.3, 0.8], rot: [0, 0, -0.35] }); for (const x of [0, 1.05]) add(g, ball(0.35, 12, 8), d, [x, 0.22, 0.75], { ...o, scale: [0.9, 0.55, 1.4] })
    for (const x of [-0.25, 1.35]) add(g, ball(0.25, 10, 8), d, [x, 1.95, 0.75], { ...o, scale: [0.9, 1.3, 1] })
    // ohlodaný strom
    add(g, cyl(0.16, 0.42, 0.7, 10), 0xe3bd84, [2.9, 0.75, 0.2]); add(g, cyl(0.42, 0.45, 0.45, 10), 0x6b4226, [2.9, 0.22, 0.2]); add(g, cyl(0.42, 0.16, 0.7, 10), 0xe3bd84, [2.9, 1.4, 0.2]); add(g, cyl(0.36, 0.42, 2.4, 10), 0x6b4226, [2.9, 2.9, 0.2])
    for (let i = 0; i < 7; i++) add(g, box(0.2, 0.08, 0.14), 0xe3bd84, [2.2 + (i % 4) * 0.4, 0.06, 0.8 + (i % 3) * 0.2], { rot: [0, i, 0] })
    put(g, pine(s, 1.15), -1.2, -2)
    return g
  },
  teplomer(s) {
    const g = G(), red = 0xcf2a27
    add(g, cyl(2.6, 3.4, 0.6, 10), hill(s), [0, 0.25, 0]); add(g, box(1.9, 5.2, 0.5), 0x9c6c3e, [0, 3, 0]); add(g, box(1.6, 4.9, 0.1), 0xfaf3e3, [0, 3, 0.28]); add(g, gable(2.5, 0.8, 1), s === 'zima' ? SNOW : 0x9c4a34, [0, 5.6, 0])
    add(g, cyl(0.24, 0.24, 3.6, 16), 0xdfeaf0, [0, 3.5, 0.5], o); add(g, ball(0.52, 18, 14), red, [0, 1.45, 0.5], o); add(g, cyl(0.14, 0.14, 1, 12), red, [0, 2.1, 0.64], o)
    for (let i = 0; i < 9; i++) add(g, box(i % 2 ? 0.25 : 0.42, 0.07, 0.05), 0x1d2438, [0.58 - (i % 2 ? -0.08 : 0), 2.1 + i * 0.36, 0.35])
    // sněhulák
    const w = 0xffffff; add(g, ball(0.72, 16, 12), w, [-2.5, 0.75, 0.5], o); add(g, ball(0.52, 16, 12), w, [-2.5, 1.75, 0.5], o); add(g, ball(0.38, 16, 12), w, [-2.5, 2.5, 0.5], o); add(g, cone(0.08, 0.45, 8), 0xe8822b, [-2.45, 2.48, 1], { rot: [Math.PI / 2, 0, 0] }); add(g, cyl(0.28, 0.3, 0.45, 14), 0x1c5fa8, [-2.5, 2.98, 0.5]); add(g, cyl(0.45, 0.45, 0.07, 16), 0x1c5fa8, [-2.5, 2.78, 0.5])
    for (const x of [-2.63, -2.37]) add(g, ball(0.05, 8, 6), 0x1d1a18, [x, 2.6, 0.86]); for (const y of [1.6, 1.85]) add(g, ball(0.06, 8, 6), 0x1d1a18, [-2.5, y, 1.02])
    // šindelový kostelík
    add(g, box(1.3, 1.1, 1.8), 0x9c6c3e, [2.9, 0.55, -0.6]); add(g, gable(1.7, 1.2, 2), s === 'zima' ? SNOW : 0x6b4226, [2.9, 1.1, -0.6]); add(g, box(0.5, 0.7, 0.5), 0x9c6c3e, [2.9, 2.5, -0.1]); add(g, cone(0.5, 1, 4), 0x47545c, [2.9, 3.3, -0.1], { rot: [0, Math.PI / 4, 0] }); add(g, box(0.34, 0.6, 0.05), 0x5b3a1e, [2.9, 0.3, 0.32])
    return shrink(g, 0.88)
  },
  krtek(s) {
    const g = G(), e = 0x7a4f2c, e2 = 0x5b3a1e, f = 0x3a3f4a, pink = 0xf0a59a
    for (const [x, z, r] of [[0, 0, 2.2], [-3, 0.3, 1.05], [3.1, -0.2, 1.25], [1.9, 1.3, 0.6]] as const) { add(g, ball(r, 18, 12), e, [x, 0, z], { ...o, scale: [1, 0.72, 0.85] }); for (let i = 0; i < 9; i++) add(g, rock(r * 0.14), i % 2 ? e : e2, [x + Math.cos(i * 0.7) * r * 1.02, 0.12, z + Math.sin(i * 0.7) * r * 0.9], { rot: [i, i, 0] }) }
    if (s === 'zima') for (const [x, y, z, r] of [[-3, 0.72, 0.2, 0.6], [3.1, 0.85, -0.3, 0.75]] as const) add(g, ball(r, 12, 8), SNOW, [x, y, z], { ...o, scale: [1.1, 0.35, 0.9] })
    // krtek vykukuje z hromádky
    add(g, ball(1.25, 20, 16), f, [0, 2.3, 0], { ...o, scale: [1, 1.25, 0.9] }); add(g, cone(0.72, 1.5, 18), f, [0, 2.9, 1.15], { ...o, rot: [Math.PI / 2, 0, 0] }); add(g, ball(0.3, 14, 10), pink, [0, 2.9, 1.95], o)
    eye(g, -0.45, 3.35, 0.95, 0.09); eye(g, 0.45, 3.35, 0.95, 0.09); for (const k of [-1, 1]) for (let i = -1; i <= 1; i++) add(g, cyl(0.015, 0.015, 0.8, 4), 0xdfe5e8, [k * 0.6, 2.85 + i * 0.12, 1.5], { rot: [0, 0, Math.PI / 2 + i * 0.25] })
    for (const k of [-1, 1]) { add(g, ball(0.5, 14, 10), pink, [k * 1.35, 1.75, 0.95], { ...o, scale: [1, 0.55, 1], rot: [0.5, 0, 0] }); for (let i = -1; i <= 1; i++) add(g, cone(0.08, 0.42, 6), 0xfaf3e3, [k * 1.35 + i * 0.27, 1.6, 1.5], { rot: [1.9, 0, 0] }) }
    add(g, cyl(0.07, 0.07, 1.9, 6), 0x8a5e35, [2.9, 1.7, 0.3], { rot: [0, 0, -0.15] }); add(g, box(0.62, 0.75, 0.1), 0x9aa3a8, [2.73, 2.85, 0.3], { rot: [0, 0, -0.15] })
    return g
  },
  vysilac(s) {
    const g = G(), st = 0xb9b2a4
    add(g, cone(4.6, 2, 9), hill(s), [0, 0.8, -0.2])
    // vysílač a stará rozhledna na Klínovci
    add(g, cyl(0.42, 0.7, 2.6, 14), 0xdfe5e8, [0.9, 2.7, -0.3]); add(g, cyl(0.85, 0.6, 0.35, 16), 0x9aa3a8, [0.9, 4.1, -0.3]); add(g, cyl(0.85, 0.85, 0.35, 16), 0xdfe5e8, [0.9, 4.45, -0.3]); for (let i = 0; i < 5; i++) add(g, cyl(0.2 - i * 0.02, 0.22 - i * 0.02, 0.46, 12), i % 2 ? 0xffffff : 0xcf2a27, [0.9, 4.85 + i * 0.46, -0.3]); add(g, ball(0.1), 0xcf2a27, [0.9, 7.05, -0.3])
    add(g, cyl(0.55, 0.62, 2.1, 8), st, [-1.2, 2.5, 0.1]); add(g, cyl(0.72, 0.6, 0.25, 8), 0x968f82, [-1.2, 3.65, 0.1]); add(g, cyl(0.42, 0.45, 0.55, 8), st, [-1.2, 4, 0.1]); add(g, cone(0.62, 0.7, 8), s === 'zima' ? SNOW : 0x9c4a34, [-1.2, 4.6, 0.1]); for (const y of [2.2, 3]) add(g, box(0.18, 0.34, 0.05), 0x3a3f4a, [-1.2, y, 0.7])
    add(g, box(1.7, 0.9, 1), 0xf3d98b, [-0.2, 1.9, 0.6]); add(g, gable(1.3, 0.7, 1.9), s === 'zima' ? SNOW : 0x5c4a42, [-0.2, 2.35, 0.6], { rot: [0, Math.PI / 2, 0] }); windows(g, 1.5, 0.5, 3, 1, 1.13, 1.7)
    // lanovka
    for (const [x, h] of [[-4, 2.6], [4, 2.6]] as const) { add(g, cyl(0.07, 0.1, h, 6), 0x3c4550, [x, h / 2, 1.3]); add(g, box(0.1, 0.1, 0.8), 0x3c4550, [x, h, 1.3]) } add(g, box(8, 0.03, 0.03), 0x1d2438, [0, 2.6, 1.6])
    for (const [x, c] of [[-2.4, 0xcf2a27], [2.5, 0x1c5fa8]] as const) { add(g, box(0.04, 0.6, 0.04), 0x1d2438, [x, 2.3, 1.6]); add(g, box(0.7, 0.55, 0.5), c, [x, 1.8, 1.6]); add(g, box(0.56, 0.24, 0.54), 0xbfe0ee, [x, 1.9, 1.6]) }
    put(g, pine(s, 0.9), -3.2, -0.9); put(g, pine(s, 1), 3.2, -1)
    return shrink(g, 0.82)
  },
  rychta(s) {
    const g = G(), w = 0x6b4226, lt = 0xf1e6cf
    add(g, box(6.2, 0.35, 2.6), 0x9aa3a8, [0, 0.17, 0])
    // roubené patro: trámy a světlé spáry
    add(g, box(5.8, 2.5, 2.3), lt, [0, 1.6, 0]); for (let i = 0; i < 7; i++) add(g, box(6, 0.26, 2.45), i % 2 ? w : 0x7a4f2c, [0, 0.5 + i * 0.36, 0])
    for (let i = 0; i < 6; i++) { const x = -2.5 + i; if (i === 2) continue; for (const y of [1.05, 2.2]) { add(g, box(0.48, 0.52, 0.06), 0xffffff, [x, y, 1.25]); add(g, box(0.34, 0.38, 0.08), 0x5d8fb8, [x, y, 1.26]) } } add(g, box(0.75, 1.15, 0.08), 0x23804a, [-0.5, 0.95, 1.26])
    add(g, box(6.3, 0.16, 0.5), 0x7a4f2c, [0, 1.68, 1.45]); for (let i = 0; i < 14; i++) add(g, box(0.07, 0.34, 0.07), 0x9c6c3e, [-3 + i * 0.46, 1.9, 1.66]); add(g, box(6.3, 0.07, 0.1), 0x7a4f2c, [0, 2.1, 1.66])
    // vysoká sedlová střecha
    add(g, gable(3.4, 2.9, 6.6), s === 'zima' ? 0xe9f0f4 : 0x5c4a42, [0, 2.9, 0], { rot: [0, Math.PI / 2, 0] }); for (const x of [-1.9, 0, 1.9]) { add(g, box(0.75, 0.6, 0.9), w, [x, 3.6, 0.9]); add(g, gable(1, 0.5, 1.1), s === 'zima' ? SNOW : 0x5c4a42, [x, 3.9, 0.9]); add(g, box(0.34, 0.32, 0.05), 0x5d8fb8, [x, 3.6, 1.37]) }
    for (const x of [-1, 1.2]) add(g, box(0.4, 0.9, 0.4), 0x9c5a44, [x, 5.7, -0.1]); put(g, tree(s, () => 0.4, 1.3), 4, -0.6)
    return shrink(g, 0.82)
  },
  poklad(s) {
    const g = G(), c = 0xdfe5e8, gold = 0xf0c13a
    add(g, cyl(3, 3.4, 0.5, 12), s === 'zima' ? 0xe6eef2 : 0x8a5e35, [0, 0.15, 0])
    const pot = [[0.02, 0], [0.8, 0], [1.5, 0.8], [1.7, 1.6], [1.4, 2.4], [1, 2.8], [1.15, 3.1], [0.95, 3.1], [0.8, 2.8]].map(([x, y]) => new THREE.Vector2(x, y)); add(g, new THREE.LatheGeometry(pot, 28), 0xa8643a, [0, 0.35, 0], o)
    for (const y of [1.55, 2.2]) add(g, new THREE.TorusGeometry(y < 2 ? 1.66 : 1.62, 0.06, 8, 32), 0xe3bd84, [0, y, 0], { ...o, rot: [Math.PI / 2, 0, 0] })
    // groše nad okrajem i kolem
    for (let i = 0; i < 14; i++) add(g, cyl(0.34, 0.34, 0.09, 18), i % 3 ? c : gold, [Math.cos(i * 2.4) * 0.16 * (i % 5), 3.35 + (i % 4) * 0.13, Math.sin(i * 2.4) * 0.16 * (i % 5)], { ...o, rot: [0.5 * Math.sin(i), 0, 0.6 * Math.cos(i * 1.7)] })
    for (let i = 0; i < 16; i++) { const a = i * 0.55 - 0.9, r = 2.1 + (i % 3) * 0.3; add(g, cyl(0.34, 0.34, 0.09, 18), i % 4 ? c : gold, [Math.cos(a) * r, 0.46 + (i % 2) * 0.09, Math.abs(Math.sin(a)) * r * 0.75], { ...o, rot: [0.1, 0, 0.15] }) }
    // jeden velký groš
    add(g, cyl(1, 1, 0.18, 32), c, [2.9, 1.45, 0], { ...o, rot: [Math.PI / 2, 0, 0.15] }); add(g, new THREE.TorusGeometry(0.82, 0.05, 8, 32), 0x9aa6b0, [2.9, 1.45, 0.1], o); for (let i = 0; i < 3; i++) add(g, cone(0.13, 0.42, 4), 0x9aa6b0, [2.62 + i * 0.28, 1.62, 0.12], { scale: [1, 1, 0.4] }); add(g, box(0.72, 0.2, 0.1), 0x9aa6b0, [2.9, 1.3, 0.12])
    add(g, cyl(0.06, 0.06, 2.6, 6), 0x8a5e35, [-2.5, 1.5, 0.3], { rot: [0, 0, 0.25] }); add(g, box(0.75, 0.9, 0.1), 0x9aa3a8, [-2.15, 0.55, 0.35], { rot: [0, 0, 0.25] }); put(g, tree(s, () => 0.2, 1.2), -3.6, -1.2)
    return g
  },
  vuz(s) {
    const g = G(), w = 0x9c6c3e, d = 0x6b4226
    add(g, box(8.6, 0.1, 2.6), s === 'zima' ? 0xe0e9ee : 0xd9c08c, [0, 0.05, 0.2])
    // kůň
    const k = 0x8a5230, m = 0x3a2418; add(g, ball(0.72, 16, 12), k, [2.6, 1.95, 0.2], { ...o, scale: [1.5, 0.9, 0.8] }); for (const [x, z] of [[1.9, 0.5], [1.9, -0.1], [3.2, 0.5], [3.2, -0.1]] as const) { add(g, cyl(0.15, 0.1, 1.5, 8), k, [x, 0.85, z]); add(g, cyl(0.12, 0.15, 0.2, 8), m, [x, 0.12, z]) }
    add(g, cyl(0.25, 0.42, 1.3, 10), k, [3.75, 2.7, 0.2], { ...o, rot: [0, 0, -0.55] }); add(g, ball(0.3, 14, 10), k, [4.25, 3.25, 0.2], { ...o, scale: [1.5, 0.85, 0.75], rot: [0, 0, -0.5] }); for (const z of [0.08, 0.32]) add(g, cone(0.08, 0.3, 6), k, [3.98, 3.62, z]); eye(g, 4.3, 3.38, 0.42, 0.05); for (let i = 0; i < 6; i++) add(g, ball(0.18, 8, 6), m, [3.95 - i * 0.12, 3.45 - i * 0.24, 0.2], { ...o, scale: [0.9, 1, 0.5] }); add(g, cyl(0.14, 0.05, 1.2, 8), m, [1.45, 1.6, 0.2], { ...o, rot: [0, 0, -0.35] })
    // vůz s plachtou a pytli soli
    for (const z of [-0.25, 0.65]) add(g, cyl(0.05, 0.05, 2.4, 6), d, [1.6, 1.5, z], { rot: [0, 0, Math.PI / 2] }); add(g, box(3.9, 0.7, 1.7), w, [-1.7, 1.4, 0.2]); for (const y of [1.2, 1.6]) add(g, box(4, 0.1, 1.8), d, [-1.7, y, 0.2])
    add(g, cyl(1, 1, 2.3, 20), 0xfaf3e3, [-2.35, 2.1, 0.2], { ...o, rot: [0, 0, Math.PI / 2], scale: [1.35, 1, 1] }); for (const x of [-3.45, -2.35, -1.25]) add(g, new THREE.TorusGeometry(1.01, 0.05, 6, 24), d, [x, 2.1, 0.2], { rot: [0, Math.PI / 2, 0], scale: [1, 1.35, 1] })
    for (const [x, y, z] of [[-0.55, 2.05, 0.6], [-0.4, 2.05, -0.2], [0, 1.95, 0.35], [-0.35, 2.65, 0.25]] as const) { add(g, ball(0.4, 12, 9), 0xe9dcc0, [x, y, z], { ...o, scale: [0.9, 1, 0.8] }); add(g, cyl(0.16, 0.08, 0.2, 8), 0xffffff, [x, y + 0.44, z]) }
    for (const x of [-3.1, -0.4]) for (const z of [-0.8, 1.2]) { add(g, new THREE.TorusGeometry(0.7, 0.1, 8, 24), d, [x, 0.82, z]); for (let i = 0; i < 4; i++) add(g, box(1.35, 0.08, 0.07), d, [x, 0.82, z], { rot: [0, 0, (i * Math.PI) / 4] }); add(g, cyl(0.17, 0.17, 0.25, 10), 0xe8b93a, [x, 0.82, z], { rot: [Math.PI / 2, 0, 0] }) }
    g.children.forEach((m) => { m.position.x -= 0.1 })
    return shrink(g, 0.74)
  },
  kalich(s) {
    const g = G(), st = 0xc3bda9, dk = 0x9a9482
    for (let i = 0; i < 3; i++) add(g, box(4 - i * 0.8, 0.35, 2.8 - i * 0.55), i % 2 ? st : dk, [0, 0.17 + i * 0.35, 0])
    const cup = [[0.02, 0], [1.1, 0], [1.15, 0.25], [0.5, 0.7], [0.32, 1.4], [0.55, 1.6], [0.32, 1.8], [0.42, 2.2], [1.1, 2.6], [1.5, 3.3], [1.62, 4.2], [1.42, 4.2], [1.2, 3.4]].map(([x, y]) => new THREE.Vector2(x, y)); add(g, new THREE.LatheGeometry(cup, 30), st, [0, 1.05, 0], o)
    add(g, new THREE.TorusGeometry(1.56, 0.07, 8, 32), dk, [0, 4.75, 0], { ...o, rot: [Math.PI / 2, 0, 0] }); if (s === 'zima') add(g, ball(1.4, 18, 10), SNOW, [0, 5.15, 0], { ...o, scale: [1, 0.3, 1] })
    // štít a sudlice
    add(g, cyl(0.06, 0.06, 4.4, 6), 0x8a5e35, [-2.9, 2.2, 0.1], { rot: [0, 0, 0.08] }); add(g, cone(0.16, 0.8, 4), 0x9aa6b0, [-3.1, 4.7, 0.1]); add(g, box(1.25, 1.9, 0.18), 0xcf2a27, [2.9, 1.05, 0.5], { rot: [-0.15, 0, 0.08] }); add(g, box(0.2, 1.7, 0.1), 0xf4b90a, [2.9, 1.05, 0.6], { rot: [-0.15, 0, 0.08] }); add(g, box(1.1, 0.2, 0.1), 0xf4b90a, [2.9, 1.25, 0.59], { rot: [-0.15, 0, 0.08] })
    put(g, tree(s, () => 0.7, 1.4), 4, -1.2); put(g, tree(s, () => 0.3, 1.2), -4, -1)
    return g
  },
  trubka(s) {
    const g = G(), y = 0xf0b92e, d = 0xc98a1f
    // poštovní trubka
    add(g, new THREE.TorusGeometry(1.35, 0.2, 14, 44), y, [-0.5, 3.1, 0.5], o); add(g, new THREE.TorusGeometry(1.35, 0.2, 14, 44), d, [-0.5, 3.1, 0.15], o); tube(g, [[-0.5, 1.75, 0.5], [0.8, 1.7, 0.45], [1.8, 2.05, 0.4], [2.6, 2.8, 0.35]], 0.24, y)
    add(g, cone(0.95, 1.5, 24), y, [3, 3.25, 0.35], { ...o, rot: [0, 0, Math.PI - 0.75] }); add(g, cyl(0.8, 0.8, 0.06, 24), 0x8a5a18, [3.5, 3.78, 0.35], { ...o, rot: [0, 0, -0.75] }); tube(g, [[-0.5, 1.75, 0.15], [-1.7, 1.55, 0.2], [-2.6, 1.8, 0.25]], 0.13, d); add(g, cyl(0.24, 0.1, 0.35, 12), d, [-2.75, 1.87, 0.25], { ...o, rot: [0, 0, 1.25] })
    // šňůra se střapci
    tube(g, [[-1.5, 4.1, 0.5], [-0.9, 4.9, 0.5], [0.1, 5, 0.5], [0.6, 4, 0.5]], 0.07, 0xcf2a27); for (const x of [-1.7, 0.75]) { add(g, ball(0.17, 10, 8), 0xcf2a27, [x, 3.75, 0.75], o); add(g, cone(0.22, 0.6, 10), 0xcf2a27, [x, 3.4, 0.75]) }
    add(g, box(4.4, 0.4, 1.4), 0xb4bcc0, [0.1, 0.2, 0.4]); add(g, box(3.4, 1.1, 0.9), 0x9aa3a8, [0.1, 0.9, 0.4]); add(g, box(1.5, 0.95, 0.08), 0xfaf3e3, [0.1, 0.9, 0.88]); add(g, gable(1.5, 0.5, 0.05), 0xe3d3b0, [0.1, 1.37, 0.93], { rot: [Math.PI, 0, 0] }); add(g, ball(0.12), 0xcf2a27, [0.1, 0.9, 0.98], { scale: [1, 1, 0.4] })
    const h = house(s, 0xf3d98b, 0xb5452f, 2.6, 1.9, 1.7); windows(h, 2.2, 0.6, 3, 1, 0.88, 1.2); put(g, h, -3.5, -1.6)
    return g
  },
  zidle(s) {
    const g = G(), w = 0x8a4b25, lt = 0xe3bd84
    add(g, cyl(2.9, 3.1, 0.3, 30), s === 'zima' ? 0xeaf3f8 : 0xb4bcc0, [0, 0.15, 0])
    // židle číslo 14
    add(g, new THREE.TorusGeometry(1.25, 0.15, 12, 36), w, [0, 2.6, 0], { ...o, rot: [Math.PI / 2, 0, 0] }); add(g, cyl(1.18, 1.18, 0.08, 30), lt, [0, 2.6, 0], o)
    for (const [x, z, a, b] of [[-0.85, 0.85, 0.1, -0.1], [0.85, 0.85, 0.1, 0.1]] as const) add(g, cyl(0.15, 0.1, 2.4, 10), w, [x * 1.1, 1.45, z * 1.1], { ...o, rot: [-a, 0, b] })
    add(g, new THREE.TorusGeometry(0.95, 0.08, 10, 30), w, [0, 1.35, 0], { ...o, rot: [Math.PI / 2, 0, 0] })
    tube(g, [[-1.15, 0.3, -1.1], [-1.05, 2.6, -0.95], [-1.15, 4.6, -1.15], [-0.75, 5.75, -1.25], [0, 6.05, -1.27], [0.75, 5.75, -1.25], [1.15, 4.6, -1.15], [1.05, 2.6, -0.95], [1.15, 0.3, -1.1]], 0.15, w)
    tube(g, [[-0.62, 2.6, -0.95], [-0.68, 4.2, -1.1], [-0.45, 5.05, -1.2], [0, 5.3, -1.22], [0.45, 5.05, -1.2], [0.68, 4.2, -1.1], [0.62, 2.6, -0.95]], 0.12, w)
    const h = house(s, 0xb5553f, 0x5c4a42, 2.6, 1.5, 1.6); windows(h, 2.2, 0.6, 3, 1, 0.83, 0.8); put(g, h, -3.9, -1.4); add(g, cyl(0.2, 0.28, 3.4, 10), 0xb5553f, [-4.9, 1.7, -2]); put(g, tree(s, () => 0.5, 1.3), 3.8, -1.2)
    return shrink(g, 0.86)
  },
  mustek(s) {
    const g = G(), w = 0xfaf3e3, c = 0x3c4550
    // bazén
    add(g, box(5, 0.5, 2.8), 0xdfe5e8, [2, 0.25, 0.2]); add(g, box(4.6, 0.1, 2.4), 0x3fa3d8, [2, 0.5, 0.2]); for (const [x, z, r] of [[2.9, 0.4, 0.5], [2.9, 0.4, 0.85]] as const) add(g, new THREE.TorusGeometry(r, 0.04, 6, 26), 0xffffff, [x, 0.58, z], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.6, 1] }); for (let i = 0; i < 8; i++) add(g, ball(0.1, 8, 6), 0xffffff, [2.5 + (i % 4) * 0.25, 0.8 + (i % 3) * 0.25, 0.4 + Math.sin(i) * 0.25], o)
    // nájezd s odrazem
    const curve = [[-4.4, 4.9], [-3.4, 3.5], [-2.5, 2.1], [-1.7, 1.55], [-1, 1.75], [-0.5, 2.5]] as const; for (let i = 0; i < 5; i++) { const [x, y] = curve[i]!, [X, Y] = curve[i + 1]!; add(g, box(Math.hypot(X - x, Y - y) + 0.08, 0.16, 1.5), i === 4 ? 0xcf2a27 : 0x37a35a, [(x + X) / 2, (y + Y) / 2, 0], { rot: [0, 0, Math.atan2(Y - y, X - x)] }) }
    for (const [x, h] of [[-4.3, 4.7], [-3.4, 3.4], [-2.5, 2], [-0.6, 2.2]] as const) for (const z of [-0.6, 0.6]) add(g, cyl(0.07, 0.07, h, 6), c, [x, h / 2, z]); add(g, box(1.3, 0.14, 1.6), c, [-4.9, 4.85, 0]); for (const z of [-0.75, 0.75]) add(g, box(1.3, 0.07, 0.06), c, [-4.9, 5.5, z])
    // skokan vzhůru nohama
    const j = G(); j.position.set(1.3, 4.6, 0.2); j.rotation.z = 2.5
    add(j, cyl(0.24, 0.2, 0.9, 12), 0xcf2a27, [0, 0, 0], o); add(j, ball(0.3, 14, 10), 0xf4b90a, [0, 0.72, 0], o); add(j, box(0.34, 0.14, 0.2), 0x1d2438, [0.14, 0.74, 0]); for (const z of [-0.14, 0.14]) { add(j, cyl(0.11, 0.1, 0.9, 8), 0x1c5fa8, [0, -0.8, z], o); add(j, box(2, 0.06, 0.16), 0xf4b90a, [0.15, -1.3, z]) } for (const k of [-1, 1]) add(j, cyl(0.07, 0.07, 0.8, 8), 0xcf2a27, [0, 0.35, k * 0.45], { ...o, rot: [k * 1.1, 0, 0] }); g.add(j)
    add(g, box(0.1, 1.6, 0.1), c, [4.1, 1.3, -0.9]); add(g, box(1, 0.6, 0.08), w, [4.1, 2.2, -0.9]); put(g, pine(s, 0.95), -1.6, -1.8); put(g, pine(s, 0.8), 3, -2)
    return shrink(g, 0.72)
  },
  krizovacesta(s) {
    const g = G()
    add(g, cone(4.6, 2.6, 10), hill(s), [0.6, 0.9, -1]); add(g, cyl(1.5, 2.1, 0.5, 10), s === 'zima' ? SNOW : 0x8ab866, [0.6, 1.75, -1])
    const c = church(s); c.scale.setScalar(0.72); put(g, c, 0.6, -1, 1.9)
    // sochy podél cesty do kopce
    for (const [x, y, z, k, a] of [[-3.3, 0, 1.4, 0.85, 1], [3.9, 0, 1.2, 0.8, -1], [-1.9, 0.75, 0.55, 0.62, 1], [2.9, 0.85, 0.3, 0.55, -1]] as const) put(g, statue(s, k, a), x, z, y)
    for (let i = 0; i < 7; i++) add(g, box(1.1 - i * 0.08, 0.12, 0.34), 0xc9bda3, [0.1 + Math.sin(i * 0.9) * 0.45, 0.1 + i * 0.26, 2 - i * 0.32])
    put(g, pine(s, 0.8), -3, -1.4); put(g, pine(s, 0.85), 4.1, -1.5)
    return g
  },
  milir(s) {
    const g = G(), e = 0x4a3a30
    // milíř z polen zakrytý hlínou
    add(g, ball(2.3, 24, 14), e, [0, 0, 0], { ...o, scale: [1, 1.25, 0.9] }); add(g, cyl(0.3, 0.42, 0.4, 12), 0x2b2320, [0, 2.95, 0]); for (let i = 0; i < 22; i++) { const a = i * 0.2856; add(g, cyl(0.15, 0.17, 1.25, 7), [0x9c6c3e, 0x7a5636, 0x8a5e35][i % 3]!, [Math.cos(a) * 2.12, 0.6, Math.sin(a) * 1.95], { rot: [-Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3] }); add(g, cyl(0.12, 0.12, 0.05, 7), 0xe3bd84, [Math.cos(a) * 1.93, 1.24, Math.sin(a) * 1.78]) }
    for (const [a, y] of [[1.1, 1.7], [1.9, 1.9], [0.5, 1.9]] as const) add(g, ball(0.15, 8, 6), 0xf08a2b, [Math.cos(a) * 1.85, y, Math.sin(a) * 1.65], o)
    for (const [x, y, r] of [[0.1, 3.5, 0.35], [0.4, 4.1, 0.5], [0.15, 4.8, 0.62], [0.75, 5.35, 0.5]] as const) add(g, ball(r, 16, 11), 0xdfe5e8, [x, y, 0], o)
    // žebřík, hromada dřeva a bouda uhlíře
    for (const x of [-1.75, -1.25]) add(g, cyl(0.06, 0.06, 3.3, 6), 0xb98252, [x, 1.5, 1.45], { rot: [-0.42, 0, -0.2] }); for (let i = 0; i < 6; i++) add(g, box(0.5, 0.07, 0.07), 0xb98252, [-1.72 + i * 0.1, 0.4 + i * 0.45, 1.98 - i * 0.2])
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const x = 2.7 + i * 0.48 + r * 0.24, y = 0.24 + r * 0.42; add(g, cyl(0.23, 0.23, 1.3, 10), 0x7a5636, [x, y, 0.7], { rot: [Math.PI / 2, 0, 0] }); add(g, cyl(0.17, 0.17, 0.04, 10), 0xe3bd84, [x, y, 1.37], { rot: [Math.PI / 2, 0, 0] }) }
    add(g, gable(2, 1.7, 1.6), s === 'zima' ? SNOW : 0x7a5636, [-3.4, 0, -0.4]); add(g, gable(0.9, 1.1, 0.1), 0x2b2320, [-3.4, 0, 0.42]); put(g, pine(s, 1.2), 3.4, -1.4); put(g, pine(s, 1), -2.3, -1.9)
    return g
  },
  viklan(s) {
    const g = G(), a = 0xa9adb5, b = 0x8d9196
    for (const [x, z, r] of [[0, 0, 1.6], [-1.3, 0.2, 1.1], [1.3, 0.1, 1.15], [0.3, 0.9, 0.9]] as const) add(g, rock(r), b, [x, 0.35, z], { rot: [x, r, z], scale: [1, 0.75, 1] })
    // vyvážený balvan
    add(g, new THREE.IcosahedronGeometry(1.9, 1), a, [0.15, 3.05, 0], { scale: [1.55, 0.82, 1], rot: [0.1, 0.3, -0.13] }); add(g, rock(0.45), b, [0.1, 1.55, 0.1]); for (const [x, y, r] of [[-1.2, 3.3, 0.16], [0.6, 2.5, 0.12], [1.6, 3.2, 0.14], [-0.3, 2.9, 0.1]] as const) add(g, ball(r, 8, 6), 0x7c8187, [x, y, 1.72 - Math.abs(x) * 0.28], { scale: [1.3, 0.8, 0.3] })
    if (s === 'zima') add(g, ball(1.6, 18, 10), SNOW, [0.05, 4.4, -0.05], { ...o, scale: [1.3, 0.24, 0.85], rot: [0, 0, -0.1] })
    put(g, pine(s, 1.3), -3.5, -1.2); put(g, pine(s, 1.1), 3.7, -1.3); put(g, pine(s, 0.8), -4.2, 0.5)
    return g
  },
  kovadlina(s) {
    const g = G(), i1 = 0x59636e, i2 = 0x3c4550
    add(g, cyl(1.5, 1.7, 1.5, 14), 0x8a5e35, [0, 0.75, 0]); add(g, cyl(1.35, 1.35, 0.06, 14), 0xe3bd84, [0, 1.52, 0]); for (const y of [0.4, 1.15]) add(g, new THREE.TorusGeometry(1.6, 0.07, 6, 28), i2, [0, y, 0], { rot: [Math.PI / 2, 0, 0] })
    add(g, box(2, 0.45, 1.3), i2, [0, 1.78, 0]); add(g, box(1, 0.7, 0.8), i1, [0, 2.3, 0]); add(g, box(2.5, 0.7, 1.1), i1, [0.25, 2.95, 0]); add(g, cone(0.5, 1.7, 14), i1, [-1.75, 3, 0], { rot: [0, 0, Math.PI / 2], scale: [0.65, 1, 1] })
    // rozžhavená podkova
    add(g, new THREE.TorusGeometry(0.55, 0.13, 8, 24, Math.PI * 1.45), 0xf08a2b, [0.3, 3.42, 0.1], { ...o, rot: [-Math.PI / 2, 0, 0.9] })
    // kladivo a jiskry
    const h = G(); h.position.set(1.1, 4.9, 0.2); h.rotation.z = -0.6; add(h, cyl(0.12, 0.14, 2.8, 10), 0xb98252, [1.1, 0, 0], { rot: [0, 0, Math.PI / 2] }); add(h, box(0.75, 1.5, 0.75), i2, [-0.45, 0, 0]); for (const y of [-0.72, 0.72]) add(h, box(0.85, 0.16, 0.85), 0x9aa6b0, [-0.45, y, 0]); g.add(h)
    for (let i = 0; i < 9; i++) add(g, cone(0.09, 0.34, 4), i % 2 ? 0xf4b90a : 0xf08a2b, [0.3 + Math.cos(i * 0.75) * (1 + (i % 3) * 0.25), 3.7 + Math.abs(Math.sin(i * 0.75)) * 0.9, 0.5], { rot: [0, 0, i] })
    const k = house(s, 0xc9bda3, 0x5c4a42, 2.5, 1.6, 1.8); put(g, k, -3.7, -1.4); add(g, box(0.6, 1.9, 0.6), 0x9c5a44, [-4.3, 2.7, -1.6]); put(g, pine(s, 1.1), 3.9, -1.2)
    return shrink(g, 0.9)
  },
  zricenina(s) {
    const g = G(), st = 0xc4bba9, dk = 0x9a9080
    add(g, cone(4.8, 3.9, 11), hill(s), [0, 1.5, -0.3]); add(g, cyl(1.3, 1.9, 0.5, 9), dk, [0, 2.9, -0.3]); for (const [x, y, z, r] of [[-1.8, 1.5, 1.2, 0.5], [1.7, 1.2, 1.5, 0.6], [2.6, 0.7, 0.8, 0.5], [-2.9, 0.6, 1, 0.45]] as const) add(g, rock(r), 0x8d9196, [x, y, z], { rot: [x, y, z] })
    // zbytek věže a hradeb
    add(g, box(0.95, 2.5, 0.95), st, [-0.5, 4.2, -0.4]); add(g, box(0.45, 0.8, 0.95), st, [-0.75, 5.7, -0.4]); add(g, box(0.3, 0.4, 0.5), st, [-0.15, 5.6, -0.6]); add(g, box(0.24, 0.55, 0.06), 0x3a3f4a, [-0.5, 4.5, 0.1])
    add(g, box(1.5, 1.3, 0.35), st, [0.8, 3.7, 0]); add(g, box(0.5, 0.7, 0.35), st, [1.3, 4.6, 0]); add(g, box(0.4, 0.6, 0.4), 0x3a3f4a, [0.55, 3.75, 0.02]); add(g, box(0.7, 0.5, 0.35), st, [-1.3, 3.2, 0.2])
    if (s === 'zima') for (const [x, y, w] of [[-0.75, 6.13, 0.5], [1.3, 4.98, 0.55], [0.3, 4.38, 0.5]] as const) add(g, box(w, 0.1, 0.5), SNOW, [x, y, -0.1])
    for (const [x, z, k, y] of [[-3.3, -0.2, 0.9, 0.2], [3.2, -0.5, 1, 0.3], [-2.1, 0.5, 0.7, 1.1], [2.2, 0.1, 0.65, 1.3], [-4.2, 0.9, 0.8, 0]] as const) put(g, pine(s, k), x, z, y)
    const h = house(s, 0xf3d98b, 0xb5452f, 1.3, 0.9, 1.1); put(g, h, 4, 1.3)
    return shrink(g, 0.86)
  },
  ovce(s) {
    const g = G(), w = 0xfaf6ea, f = 0x3a3330
    const sheep = (x: number, z: number, k: number, turn = 1) => {
      const q = G(); q.scale.setScalar(k); q.position.set(x, 0, z); if (turn < 0) q.rotation.y = -2.6
      for (const [a, b, c, r] of [[0, 1.65, 0, 1], [-0.75, 1.6, 0.1, 0.75], [0.7, 1.7, 0.05, 0.78], [-0.3, 2.1, 0.1, 0.72], [0.4, 2.15, 0, 0.7], [0, 1.35, 0.5, 0.7], [-1.15, 1.85, 0, 0.35]] as const) add(q, ball(r, 16, 12), w, [a, b, c], o)
      for (const [a, c] of [[-0.65, 0.35], [0.6, 0.35], [-0.65, -0.3], [0.6, -0.3]] as const) add(q, cyl(0.13, 0.12, 0.95, 8), f, [a, 0.47, c])
      add(q, ball(0.5, 16, 12), f, [1.5, 2.3, 0.2], { ...o, scale: [1.15, 0.9, 0.8], rot: [0, 0, -0.35] }); add(q, ball(0.42, 14, 10), w, [1.2, 2.75, 0.15], o); for (const c of [-0.28, 0.62]) add(q, ball(0.22, 10, 8), f, [1.2, 2.45, c], { ...o, scale: [0.7, 0.5, 1.3] }); add(q, ball(0.1, 10, 8), 0xffffff, [1.68, 2.45, 0.5], o); add(q, ball(0.055, 8, 6), 0x1d1a18, [1.73, 2.45, 0.58], o); g.add(q)
    }
    sheep(0.3, 0.3, 1.25); sheep(-3.2, 0.9, 0.72); sheep(3.6, -0.6, 0.72, -1)
    // zvonec, hůl a ohrada
    add(g, cyl(0.12, 0.28, 0.42, 10), 0xe8b93a, [1.95, 2.25, 0.55], o); for (let i = 0; i < 11; i++) add(g, cyl(0.06, 0.06, 0.95, 5), 0x8a5e35, [-4 + i * 0.8, 0.47, -1.5]); for (const y of [0.4, 0.75]) add(g, box(8.2, 0.08, 0.06), 0x8a5e35, [0, y, -1.5]); put(g, tree(s, () => 0.4, 1.4), -3.2, -2.1)
    return shrink(g, 1.15)
  },
  kunka(s) {
    const g = G(), k = 0x6f7a3a, d = 0x4f5a2a, r = 0xf07a24, reed = s === 'zima' ? 0xc9a869 : 0x6f9a3f
    add(g, cyl(3.7, 3.8, 0.12, 36), water(s), [0, 0.06, 0.2], { scale: [1, 1, 0.6] }); add(g, cyl(2, 2.2, 0.3, 24), 0x6fa54c, [0, 0.22, 0.3], { ...o, scale: [1, 1, 0.75] })
    // žába s oranžovým břichem
    add(g, ball(1.6, 24, 16), k, [0, 1.65, 0], { ...o, scale: [1, 0.95, 0.85] }); add(g, ball(1.3, 22, 16), r, [0, 1.5, 0.5], { ...o, scale: [0.92, 0.98, 0.8] }); for (const [x, y, q] of [[-0.4, 1.3, 0.22], [0.45, 1.75, 0.2], [0.2, 0.95, 0.18], [-0.55, 1.95, 0.16]] as const) add(g, ball(q, 10, 8), 0x1d2438, [x, y, 1.5 - Math.abs(y - 1.5) * 0.25], { ...o, scale: [1.3, 0.9, 0.35] })
    add(g, ball(1.3, 24, 14), k, [0, 3.05, 0.2], { ...o, scale: [1.12, 0.72, 0.85] }); tube(g, [[-0.95, 2.95, 0.98], [-0.5, 2.72, 1.2], [0, 2.66, 1.27], [0.5, 2.72, 1.2], [0.95, 2.95, 0.98]], 0.05, 0x1d2438)
    for (const x of [-0.75, 0.75]) { add(g, ball(0.45, 16, 12), k, [x, 3.85, 0.35], o); add(g, ball(0.33, 14, 10), 0xf4d35e, [x, 3.9, 0.6], o); add(g, ball(0.18, 12, 9), 0x1d1a18, [x, 3.9, 0.84], { ...o, scale: [0.8, 1.1, 0.6] }) }
    for (const x of [-1, 1]) { add(g, ball(0.75, 16, 12), d, [x * 1.55, 0.8, 0.15], { ...o, scale: [0.8, 1, 1.15] }); add(g, cyl(0.17, 0.14, 1.3, 9), k, [x * 1.05, 0.95, 1], { ...o, rot: [0.2, 0, x * 0.2] }); for (let i = -1; i <= 1; i++) { add(g, ball(0.14, 8, 6), r, [x * 1.15 + i * 0.2, 0.42, 1.35], o); add(g, ball(0.15, 8, 6), k, [x * 1.8 + i * 0.24, 0.42, 1], o) } }
    for (const [x, z, h] of [[-3, -0.5, 2.8], [-2.6, -0.9, 3.4], [-3.4, 0.1, 2.1], [2.8, -0.8, 3.1], [3.2, -0.3, 2.3], [2.4, -1.2, 2.5]] as const) { add(g, cyl(0.04, 0.05, h, 5), reed, [x, h / 2, z]); add(g, cyl(0.12, 0.12, 0.55, 8), 0x7a4a25, [x, h, z], o); for (const q of [-1, 1]) add(g, cone(0.1, h * 0.75, 4), reed, [x + q * 0.17, h * 0.36, z], { rot: [0, 0, -q * 0.2] }) }
    add(g, cyl(0.6, 0.6, 0.08, 20), 0x5c9c3f, [2.6, 0.16, 1.2], { scale: [1, 1, 0.7] }); add(g, ball(0.2, 10, 8), 0xffffff, [2.6, 0.32, 1.2], o)
    return g
  },
  planety(s) {
    const g = G(), st = 0xb4bcc0
    add(g, cyl(3.9, 4.1, 0.25, 36), s === 'zima' ? 0xe6eef2 : st, [0, 0.12, 0], { scale: [1, 1, 0.62] }); for (const r of [1.6, 2.5, 3.4]) add(g, new THREE.TorusGeometry(r, 0.05, 6, 48), 0xf4b90a, [0, 0.28, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.62, 1] })
    // Slunce
    add(g, cyl(0.28, 0.4, 1.3, 12), 0x9aa3a8, [0, 0.9, 0]); add(g, ball(1.25, 26, 18), 0xf6c02c, [0, 2.75, 0], o); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; add(g, cone(0.2, 0.62, 4), 0xf08a2b, [Math.cos(a) * 1.68, 2.75 + Math.sin(a) * 1.68, 0], { rot: [0, 0, a - Math.PI / 2] }) }
    // planety na tyčích
    const p = (x: number, z: number, y: number, r: number, c: number) => { add(g, cyl(0.05, 0.06, y, 6), 0x59636e, [x, y / 2 + 0.1, z]); add(g, ball(r, 22, 16), c, [x, y + r * 0.8, z], o) }
    p(-2, 0.9, 1.1, 0.26, 0x9c8f82); p(2.1, 1, 1.3, 0.38, 0xe8b27a); p(-3.3, 0.3, 2.3, 0.45, 0x2f7fc8); add(g, ball(0.25, 10, 8), 0x37a35a, [-3.25, 2.78, 0.66], { ...o, scale: [1, 0.8, 0.4] }); p(3.2, 0.2, 2.9, 0.34, 0xc9502f)
    p(2.5, -1, 4.3, 0.55, 0xe3c27a); add(g, new THREE.TorusGeometry(0.88, 0.1, 6, 34), 0xc9a24f, [2.5, 4.74, -1], { ...o, rot: [1.25, 0.25, 0], scale: [1, 1, 0.4] }); p(-2.5, -1, 4.2, 0.68, 0xd99a6c); for (const y of [-0.2, 0.18]) add(g, new THREE.TorusGeometry(0.67, 0.045, 6, 30), 0xb5643c, [-2.5, 4.74 + y, -1], { ...o, rot: [Math.PI / 2, 0, 0] })
    return g
  },
  arkady(s) {
    const g = G(), w = 0xf6ecd8, t = 0xd9c3a0, roof = s === 'zima' ? SNOW : 0xb5452f
    add(g, box(6.6, 0.25, 2.6), 0xb4bcc0, [0, 0.12, 0]); add(g, box(6.2, 3.7, 1.2), w, [0, 2.1, -0.5]); add(g, gable(1.9, 1.3, 6.6), roof, [0, 4, -0.4], { rot: [0, Math.PI / 2, 0] })
    // dvě patra oblouků
    for (const y of [0.25, 2.1]) { add(g, box(6.3, 0.22, 1), t, [0, y + 1.72, 0.55]); for (let i = 0; i < 7; i++) add(g, cyl(0.13, 0.16, 1.1, 10), w, [-3 + i, y + 0.55, 0.9], o); for (let i = 0; i < 6; i++) { add(g, new THREE.TorusGeometry(0.42, 0.11, 8, 16, Math.PI), t, [-2.5 + i, y + 1.1, 0.9], o); add(g, box(0.66, 0.95, 0.06), 0x6c7a88, [-2.5 + i, y + 0.6, 0.14]) } add(g, box(6.3, 0.22, 0.24), w, [0, y + 1.6, 0.92]) }
    for (let i = 0; i < 18; i++) add(g, cyl(0.05, 0.07, 0.34, 6), t, [-2.9 + i * 0.34, 2.28, 0.95]); add(g, box(6.2, 0.08, 0.14), t, [0, 2.5, 0.95])
    // věž s bání
    add(g, box(1.3, 1.5, 1.2), w, [0, 5, -0.4]); add(g, cyl(0.34, 0.34, 0.05, 20), 0xffffff, [0, 5.15, 0.23], { rot: [Math.PI / 2, 0, 0] }); add(g, box(0.04, 0.24, 0.03), 0x1d1a18, [0, 5.22, 0.27]); add(g, ball(0.72, 14, 10), s === 'zima' ? 0xe9f0f4 : 0x4f8f7b, [0, 5.85, -0.4], { scale: [1, 0.8, 1] }); add(g, cone(0.2, 0.7, 8), 0x4f8f7b, [0, 6.65, -0.4]); add(g, ball(0.08), 0xe8b93a, [0, 7.05, -0.4])
    for (const x of [-4.1, 4.1]) put(g, tree(s, () => 0.9, 1.2), x, 0.2)
    return shrink(g, 0.78)
  },
  sochy(s) {
    const g = G(), st = 0xd8d2c4, dk = 0xb3ab9a
    // barokní brána hřbitova
    add(g, box(8.4, 0.9, 0.5), 0xe9dfc8, [0, 0.45, -0.3]); add(g, box(8.6, 0.16, 0.62), dk, [0, 0.95, -0.3]); for (const x of [-1.35, 1.35]) { add(g, box(0.85, 3, 0.9), 0xe9dfc8, [x, 1.5, -0.3]); add(g, box(1.05, 0.2, 1.1), dk, [x, 3.05, -0.3]) }
    add(g, box(3.9, 0.7, 0.9), 0xe9dfc8, [0, 3.45, -0.3]); add(g, new THREE.TorusGeometry(0.92, 0.14, 8, 20, Math.PI), dk, [0, 2.15, 0.12], o); add(g, gable(3.2, 0.95, 0.9), dk, [0, 3.8, -0.3]); add(g, cyl(0.28, 0.28, 0.06, 18), 0xf4b90a, [0, 4.15, 0.18], { rot: [Math.PI / 2, 0, 0] })
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) add(g, cyl(0.035, 0.035, 2, 5), 0x3c4550, [k * (0.14 + i * 0.17), 1.05, -0.1]); for (const y of [0.5, 1.7]) add(g, box(1.8, 0.06, 0.06), 0x3c4550, [0, y, -0.1])
    if (s === 'zima') add(g, box(8.5, 0.12, 0.55), SNOW, [0, 1.07, -0.3])
    // sochy na zdi i na bráně
    for (const [x, k, a] of [[-3.5, 1.1, 1], [3.5, 1.1, -1]] as const) put(g, statue(s, k, a), x, 0.5); for (const [x, y] of [[-1.5, 3.1], [1.5, 3.1]] as const) { add(g, cone(0.26, 1, 10), st, [x, y + 1.2, -0.3], o); add(g, ball(0.19, 10, 8), st, [x, y + 1.85, -0.3], o) }
    for (const x of [-4.6, 4.6]) { add(g, cone(0.55, 3.2, 10), s === 'zima' ? 0x417d65 : 0x2c6d48, [x, 1.8, -1], o); if (s === 'zima') add(g, cone(0.35, 1.3, 10), SNOW, [x, 2.85, -1], o) }
    return shrink(g, 0.95)
  },
  ambit(s) {
    const g = G(), w = 0xfaf3e3, roof = s === 'zima' ? SNOW : 0x9c4a34
    add(g, cyl(4, 4.3, 0.4, 24), hill(s), [0, 0.15, 0], { scale: [1, 1, 0.75] })
    // krytá chodba kolem kostela
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, x = Math.cos(a) * 3.3, z = Math.sin(a) * 2.3; if (i === 4) continue; const q = G(); q.position.set(x, 0.3, z); q.rotation.y = -a + Math.PI / 2; add(q, box(1.28, 1.1, 0.5), w, [0, 0.55, 0]); add(q, gable(0.95, 0.5, 1.4), roof, [0, 1.1, 0], { rot: [0, Math.PI / 2, 0] }); for (const k of [-1, 1]) { add(q, box(0.55, 0.55, 0.04), 0x59636e, [0, 0.42, k * 0.26]); add(q, cyl(0.27, 0.27, 0.04, 14), 0x59636e, [0, 0.7, k * 0.26], { rot: [Math.PI / 2, 0, 0] }) } g.add(q) }
    add(g, box(0.9, 1.9, 0.6), w, [0, 1.2, 2.3]); add(g, gable(1.2, 0.7, 0.8), roof, [0, 2.15, 2.3]); add(g, box(0.5, 1, 0.1), 0x6b4226, [0, 0.8, 2.62])
    const c = church(s); c.scale.setScalar(1.12); put(g, c, 0, -0.5, 0.35)
    return shrink(g, 0.92)
  },
  stola(s) {
    const g = G(), w = 0x8a5e35, d = 0x6b4226
    add(g, ball(3.6, 20, 12), hill(s), [0, 0, -1.6], { scale: [1.15, 1.15, 0.7] }); for (const [x, y, z, r] of [[-2.2, 0.5, 0.6, 0.9], [2.2, 0.5, 0.6, 0.95], [-1.9, 1.7, 0.3, 0.75], [1.9, 1.8, 0.3, 0.75], [0, 3.1, 0.2, 0.8], [-1.1, 2.7, 0.3, 0.7], [1.1, 2.7, 0.3, 0.7]] as const) add(g, rock(r), [0x8d9196, 0x7c8187][Math.round(r * 20) % 2]!, [x, y, z], { rot: [x, y, r] })
    // vchod s výdřevou a kladívky
    add(g, box(2.2, 2.3, 0.3), 0x1d2438, [0, 1.15, 0.75]); for (const x of [-1.15, 1.15]) add(g, box(0.34, 2.5, 0.5), w, [x, 1.25, 1], { rot: [0, 0, -Math.sign(x) * -0.06] }); add(g, box(3, 0.38, 0.55), d, [0, 2.55, 1]); add(g, box(1.3, 1, 0.12), 0xf4b90a, [0, 3.45, 1.05]); for (const k of [-1, 1]) { add(g, box(0.1, 0.95, 0.06), 0x5b3a1e, [0, 3.42, 1.14], { rot: [0, 0, k * 0.75] }); add(g, box(0.38, 0.18, 0.1), 0x3c4550, [k * 0.3, 3.72, 1.16], { rot: [0, 0, -k * 0.75] }) }
    // koleje a vozík se stříbrem
    for (const x of [-0.4, 0.4]) add(g, box(0.08, 0.1, 3), 0x7d868c, [x + 0.15, 0.16, 2.2]); for (let i = 0; i < 6; i++) add(g, box(1.3, 0.08, 0.2), d, [0.15, 0.07, 1 + i * 0.5])
    add(g, box(1.6, 0.9, 1.3), 0x59636e, [0.15, 1, 2.2]); add(g, box(1.75, 0.12, 1.45), 0x3c4550, [0.15, 1.45, 2.2]); for (const x of [-0.4, 0.7]) for (const z of [1.75, 2.65]) add(g, cyl(0.28, 0.28, 0.12, 14), 0x1d2438, [x, 0.42, z], { rot: [0, 0, Math.PI / 2] }); for (let i = 0; i < 9; i++) add(g, rock(0.27), i % 3 ? 0xdfe9f0 : 0xb9c9d6, [-0.35 + (i % 3) * 0.48, 1.62 + (i > 5 ? 0.25 : 0), 1.85 + (Math.floor(i / 3) % 3) * 0.36], { rot: [i, i * 2, 0] })
    // kahan
    add(g, cyl(0.06, 0.06, 0.4, 6), 0x3c4550, [1.75, 2.2, 1.2]); add(g, cyl(0.2, 0.24, 0.4, 10), 0xffe28a, [1.75, 1.85, 1.2], o); put(g, pine(s, 0.95), -3.4, -0.4); put(g, pine(s, 1.05), 3.5, -0.6)
    return g
  },
  jelen(s) {
    const g = G(), b = 0x9c5f34, d = 0x6b4226, l = 0xe3c9a0, a = 0xe9dcc0
    add(g, ball(1, 20, 14), b, [0, 2.5, 0], { ...o, scale: [1.5, 0.9, 0.8] }); add(g, ball(0.75, 16, 12), b, [1, 2.75, 0], o); for (const [x, z] of [[-1, 0.35], [-1, -0.35], [1, 0.35], [1, -0.35]] as const) { add(g, cyl(0.2, 0.11, 2.1, 9), b, [x, 1.15, z], o); add(g, cyl(0.12, 0.15, 0.22, 8), 0x2d2420, [x, 0.11, z]) }
    add(g, cyl(0.34, 0.6, 1.8, 12), b, [1.45, 3.65, 0], { ...o, rot: [0, 0, -0.3] }); add(g, ball(0.5, 14, 10), d, [1.4, 3.1, 0.05], { ...o, scale: [0.9, 1.3, 0.95] }); add(g, ball(0.46, 16, 12), b, [1.9, 4.6, 0], { ...o, scale: [1.25, 0.95, 0.85] }); add(g, ball(0.3, 14, 10), l, [2.4, 4.45, 0], { ...o, scale: [1.25, 0.85, 0.85] }); add(g, ball(0.13, 10, 8), 0x1d1a18, [2.76, 4.52, 0], o)
    eye(g, 2.05, 4.75, 0.36, 0.08); for (const z of [0.5, -0.5]) add(g, ball(0.25, 10, 8), b, [1.6, 4.85, z], { ...o, scale: [0.6, 0.6, 1.2] }); add(g, ball(0.28, 10, 8), l, [-1.45, 2.75, 0], o)
    // paroží
    for (const z of [0.25, -0.25]) { const k = z > 0 ? -1 : 1, X = (x: number) => 1.75 + k * x; tube(g, [[1.75, 4.95, z], [X(0.55), 5.45, z * 2], [X(0.95), 6.2, z * 2.6], [X(0.8), 6.95, z * 3]], 0.09, a); for (const [x, y, q] of [[0.3, 5.6, 0.5], [0.62, 6.35, 0.35], [1.25, 6.45, -0.6]] as const) add(g, cone(0.09, 0.8, 7), a, [X(x), y, z * 2.4], { ...o, rot: [0, 0, k * q] }) }
    // ohrada
    for (const x of [-4, -2.9, -1.8, 3, 4.1]) { add(g, cyl(0.1, 0.12, 1.5, 7), 0x8a5e35, [x, 0.75, 1]); if (s === 'zima') add(g, ball(0.14, 8, 6), SNOW, [x, 1.5, 1], { scale: [1, 0.5, 1] }) } for (const y of [0.5, 1.1]) { add(g, box(3, 0.12, 0.08), 0x9c6c3e, [-3, y, 1.1]); add(g, box(1.8, 0.12, 0.08), 0x9c6c3e, [3.5, y, 1.1]) }
    put(g, pine(s, 1.5), -3, -1.4); put(g, pine(s, 1.25), 3.7, -1.5); put(g, pine(s, 1), -4.3, -0.6)
    return shrink(g, 0.84)
  },
  sova(s) {
    const g = G(), b = 0x8a6a4a, d = 0x5f4630, l = 0xe9dcc0
    // kmen s větví
    add(g, cyl(0.5, 0.65, 2.2, 12), 0x6b4f3a, [0, 1.1, 0]); add(g, cyl(0.2, 0.24, 4.4, 9), 0x6b4f3a, [0, 2.1, 0.1], { rot: [0, 0, Math.PI / 2] }); if (s === 'zima') for (const x of [-1.7, 1.75]) add(g, ball(0.5, 12, 8), SNOW, [x, 2.32, 0.1], { ...o, scale: [1.2, 0.3, 0.55] })
    add(g, ball(1.3, 24, 18), b, [0, 3.5, 0], { ...o, scale: [0.95, 1.15, 0.8] }); add(g, ball(1, 22, 16), l, [0, 3.3, 0.38], { ...o, scale: [0.85, 1.1, 0.75] }); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r % 2); i++) add(g, cone(0.1, 0.24, 4), d, [-0.5 + i * 0.33 + (r % 2) * 0.17, 2.85 + r * 0.38, 1.13 - Math.abs(r - 1) * 0.06], { rot: [Math.PI, 0, 0], scale: [1, 1, 0.4] })
    add(g, ball(1.12, 24, 16), b, [0, 4.95, 0.05], { ...o, scale: [1.1, 0.88, 0.9] }); for (const x of [-0.46, 0.46]) { add(g, cyl(0.54, 0.54, 0.16, 26), l, [x, 5, 0.9], { ...o, rot: [Math.PI / 2, 0, -x * 0.3] }); add(g, ball(0.31, 18, 12), 0xf4b90a, [x, 5, 0.98], { ...o, scale: [1, 1, 0.5] }); add(g, ball(0.17, 14, 10), 0x1d1a18, [x, 5, 1.12], { ...o, scale: [1, 1, 0.5] }); add(g, cone(0.28, 0.75, 6), d, [x * 1.7, 5.85, 0.1], { rot: [0, 0, -x * 0.6] }) }
    add(g, cone(0.15, 0.42, 6), 0xe8a13a, [0, 4.68, 1.15], { rot: [Math.PI - 0.3, 0, 0] })
    for (const k of [-1, 1]) { add(g, ball(0.75, 16, 12), d, [k * 1.12, 3.4, 0], { ...o, scale: [0.42, 1.35, 0.85], rot: [0, 0, k * 0.12] }); for (let i = -1; i <= 1; i++) add(g, ball(0.13, 8, 6), 0xe8a13a, [k * 0.42 + i * 0.17, 2.3, 0.4], { ...o, scale: [0.8, 0.9, 1.4] }) }
    // jezírko se slatí
    add(g, cyl(1.5, 1.6, 0.12, 26), water(s), [-3, 0.06, 0.7], { scale: [1.1, 1, 0.6] }); add(g, cyl(0.5, 0.55, 0.16, 14), 0x7a9a4a, [-3.1, 0.14, 0.7], { scale: [1.1, 1, 0.7] }); put(g, pine(s, 0.45), -3.1, 0.7, 0.2); put(g, pine(s, 1.35), 3.3, -0.8); put(g, pine(s, 1.1), -3.2, -1.3); put(g, pine(s, 0.9), 4.2, 0.3)
    return shrink(g, 0.92)
  },
  motyl(s) {
    const g = G(), y = 0xf6b72c, r = 0xe0562b, b = 0x1c5fa8, k = 0x2b2320, q = G()
    // lom
    for (const [x, h, c] of [[-4, 3, 0xb7aba0], [-2.9, 2.2, 0xa59a90], [3, 2.4, 0xa59a90], [4.1, 3.3, 0xb7aba0]] as const) { add(g, box(1.3, h, 1.2), c, [x, h / 2, -1.2], { rot: [0, x * 0.1, 0] }); if (s === 'zima') add(g, box(1.35, 0.14, 1.25), SNOW, [x, h + 0.05, -1.2], { rot: [0, x * 0.1, 0] }) }
    for (const [x, z, t] of [[-2.2, 0.5, 0.55], [2.3, 0.6, 0.6], [3.2, 0.9, 0.4]] as const) add(g, rock(t), 0xb7aba0, [x, 0.25, z], { rot: [x, z, t] })
    // velký motýl
    q.position.set(0, 3.1, 0.3); q.rotation.x = -0.12
    for (const e of [-1, 1]) {
      add(q, ball(1.35, 24, 16), k, [e * 1.5, 0.95, 0], { ...o, scale: [1.08, 0.88, 0.1], rot: [0, 0, e * 0.5] }); add(q, ball(1.18, 24, 16), y, [e * 1.5, 0.95, 0.07], { ...o, scale: [1.06, 0.86, 0.1], rot: [0, 0, e * 0.5] }); add(q, ball(1, 22, 14), k, [e * 1.1, -0.85, 0], { ...o, scale: [0.95, 1, 0.1], rot: [0, 0, -e * 0.5] }); add(q, ball(0.85, 22, 14), r, [e * 1.1, -0.85, 0.07], { ...o, scale: [0.93, 0.98, 0.1], rot: [0, 0, -e * 0.5] })
      for (const [x, v, t, c] of [[1.95, 1.35, 0.36, b], [1.2, 0.75, 0.2, k], [1.35, -1.05, 0.26, b]] as const) add(q, ball(t, 14, 10), c, [e * x, v, 0.19], { ...o, scale: [1, 1, 0.25] })
      tube(q, [[e * 0.08, 1.15, 0.1], [e * 0.3, 1.9, 0.1], [e * 0.75, 2.3, 0.1]], 0.045, k); add(q, ball(0.13, 10, 8), k, [e * 0.78, 2.33, 0.1], o)
    }
    add(q, ball(0.3, 14, 12), k, [0, 0, 0.08], { ...o, scale: [0.85, 4, 0.85] }); add(q, ball(0.33, 14, 10), k, [0, 1.15, 0.1], o); for (const x of [-0.14, 0.14]) add(q, ball(0.08, 8, 6), 0xffffff, [x, 1.22, 0.38], o); g.add(q)
    // květ pod ním
    add(g, cyl(0.06, 0.08, 1.4, 6), 0x3f8a3f, [0, 0.6, 0.3]); for (let i = 0; i < 7; i++) add(g, ball(0.24, 10, 8), 0xd96bb0, [Math.cos(i * 0.9) * 0.4, 1.32, 0.3 + Math.sin(i * 0.9) * 0.35], { ...o, scale: [1, 0.5, 1] }); add(g, ball(0.24, 10, 8), 0xf4b90a, [0, 1.4, 0.3], o)
    return g
  },
  kaple(s) {
    const g = G(), w = 0xfaf3e3, roof = s === 'zima' ? SNOW : 0x47545c
    add(g, cone(5, 3.4, 10), hill(s), [0, 1.2, -0.4]); add(g, cyl(1.9, 2.5, 0.5, 10), s === 'zima' ? SNOW : 0x8ab866, [0, 2.25, -0.4])
    // osmiboká kaple s lucernou
    add(g, cyl(1.3, 1.3, 1.7, 8), w, [0, 3.3, -0.3]); add(g, cyl(1.5, 1.45, 0.16, 8), 0xe3d3b0, [0, 4.15, -0.3]); add(g, cone(1.6, 1.3, 8), roof, [0, 4.85, -0.3]); add(g, cyl(0.3, 0.34, 0.5, 8), w, [0, 5.6, -0.3]); add(g, cone(0.45, 0.65, 8), roof, [0, 6.15, -0.3]); add(g, box(0.07, 0.6, 0.07), 0xe8b93a, [0, 6.7, -0.3]); add(g, box(0.34, 0.07, 0.07), 0xe8b93a, [0, 6.75, -0.3])
    add(g, box(0.6, 1, 0.1), 0x6b4226, [0, 2.95, 0.9]); add(g, cyl(0.3, 0.3, 0.1, 16), 0x6b4226, [0, 3.45, 0.9], { rot: [Math.PI / 2, 0, 0] }); for (const x of [-0.93, 0.93]) add(g, box(0.3, 0.6, 0.06), 0x5d8fb8, [x, 3.4, 0.55], { rot: [0, Math.sign(x) * 0.785, 0] })
    for (let i = 0; i < 8; i++) add(g, box(0.95, 0.14, 0.4), 0xb4bcc0, [Math.sin(i * 0.8) * 0.5, 0.15 + i * 0.29, 3 - i * 0.28])
    // měděná ruda a zarostlá štola
    for (const [x, y, z, r] of [[-2.7, 0.5, 1.5, 0.65], [-2.1, 0.3, 2, 0.4], [-3.3, 0.3, 1.8, 0.4]] as const) { add(g, rock(r), 0xb5643c, [x, y, z], { rot: [x, r, z] }); add(g, rock(r * 0.45), 0x37a38a, [x + r * 0.45, y + r * 0.45, z + r * 0.45]) }
    add(g, box(1.1, 1.1, 0.3), 0x2b2320, [2.6, 0.65, 1.5]); for (const x of [2, 3.2]) add(g, box(0.18, 1.3, 0.4), 0x8a5e35, [x, 0.65, 1.55]); add(g, box(1.6, 0.2, 0.45), 0x6b4226, [2.6, 1.35, 1.55]); put(g, pine(s, 0.9), -3.6, -0.3, 0.2); put(g, pine(s, 0.95), 3.8, -0.2, 0.2)
    return shrink(g, 0.84)
  },
} satisfies Partial<Record<LandmarkId, (s: Season) => THREE.Group>>
