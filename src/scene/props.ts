import * as THREE from 'three'
import type { LandmarkId } from '../../shared/types.ts'
import { DOMINANTY } from './dominanty.ts'
import { add, ball, box, cone, cyl, gable, rock, type Season } from './kit.ts'

const SNOW = 0xf7fbfd
const G = () => new THREE.Group()

export function pine(s: Season, k = 1) {
  const g = G(), o = { smooth: true }
  add(g, cyl(0.1, 0.14, 0.5, 8), 0x6b4a2f, [0, 0.25, 0], o)
  const c = s === 'zima' ? [0x2f6350, 0x37705a, 0x417d65] : [0x23603f, 0x2c6d48, 0x367b52]
  ;[[0.95, 1.2, 0.95], [0.75, 1.05, 1.6], [0.5, 0.95, 2.2]].forEach(([r, h, y], i) => {
    add(g, cone(r!, h!, 14), c[i]!, [0, y!, 0], o)
    if (s === 'zima') add(g, cone(r! * 0.6, h! * 0.58, 14), SNOW, [0, y! + h! * 0.225, 0], o)
  })
  g.scale.setScalar(k)
  return g
}

export function tree(s: Season, r: () => number, k = 1) {
  const g = G(), o = { smooth: true }
  if (s === 'zima') {
    // holé větve se sněhem
    add(g, cyl(0.08, 0.17, 1.5, 8), 0x6b4f3a, [0, 0.75, 0], o)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.1 + r(), l = 0.75 + r() * 0.35, y = 1.05 + i * 0.15, t = 0.75 - i * 0.07
      const x = Math.sin(a) * Math.sin(t), z = Math.cos(a) * Math.sin(t)
      const b = add(g, cyl(0.03, 0.065, l, 6), 0x6b4f3a, [(x * l) / 2, y + (Math.cos(t) * l) / 2, (z * l) / 2], o)
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, Math.cos(t), z).normalize())
      add(g, ball(0.17, 10, 8), SNOW, [x * l, y + Math.cos(t) * l, z * l], { ...o, scale: [1.25, 0.62, 1.25] })
    }
  } else {
    add(g, cyl(0.1, 0.16, 1.1, 8), 0x7a5636, [0, 0.55, 0], o)
    const pal = { jaro: [0xf3a9bd, 0xf9c9d5, 0x8fc65c], leto: [0x4c9641, 0x3d8439, 0x64aa4c], podzim: [0xe58a2b, 0xd0502a, 0xecb03a] }[s]
    const c = pal[Math.floor(r() * pal.length)]!, tall = r() > 0.6
    if (tall) add(g, ball(0.62, 16, 12), c, [0, 1.9, 0], { ...o, scale: [0.85, 1.75, 0.85] })
    else for (const [x, y, z, q] of [[0, 1.72, 0, 0.66], [0.5, 1.42, 0.12, 0.44], [-0.5, 1.46, 0.08, 0.46], [0.08, 1.3, 0.38, 0.42]] as const) add(g, ball(q, 16, 12), c, [x, y, z], o)
  }
  g.scale.setScalar(k)
  return g
}

export function house(s: Season, wall: number, roof: number, w = 1.7, h = 1.15, d = 1.5) {
  const g = G()
  add(g, box(w, h, d), wall, [0, h / 2, 0])
  add(g, gable(w + 0.3, w * 0.52, d + 0.3), roof, [0, h, 0])
  if (s === 'zima') add(g, gable(w + 0.16, w * 0.5, d + 0.34), SNOW, [0, h + 0.09, 0])
  add(g, box(0.2, 0.6, 0.2), 0x9c5a44, [w * 0.24, h + w * 0.42, -d * 0.2])
  add(g, box(0.34, 0.62, 0.05), 0x6b4226, [w * 0.2, 0.31, d / 2 + 0.01])
  add(g, box(0.4, 0.4, 0.05), 0xffffff, [-w * 0.2, h * 0.55, d / 2 + 0.01])
  add(g, box(0.3, 0.3, 0.06), 0x5d8fb8, [-w * 0.2, h * 0.55, d / 2 + 0.02])
  return g
}

export function church(s: Season) {
  const g = G()
  add(g, box(1.5, 1.5, 2.4), 0xfaf3e3, [0, 0.75, -0.6])
  add(g, gable(1.8, 1.1, 2.6), s === 'zima' ? SNOW : 0xb5452f, [0, 1.5, -0.6])
  add(g, box(1, 3, 1), 0xfaf3e3, [0, 1.5, 0.9])
  add(g, ball(0.62, 12, 8), 0x4f8f7b, [0, 3.15, 0.9], { scale: [1, 0.8, 1] })
  add(g, cone(0.26, 1, 8), 0x4f8f7b, [0, 3.95, 0.9])
  add(g, ball(0.09), 0xe8b93a, [0, 4.5, 0.9])
  add(g, cyl(0.26, 0.26, 0.05, 20), 0xffffff, [0, 2.4, 1.41], { rot: [Math.PI / 2, 0, 0] })
  add(g, box(0.4, 0.8, 0.05), 0x6b4226, [0, 0.4, 1.41])
  return g
}

export function flowers(s: Season, r: () => number) {
  const g = G()
  if (s === 'zima') return g
  const c = { jaro: [0xffd23e, 0xffffff, 0xd96bb0], leto: [0xe0392f, 0xffffff, 0x4a7fd6], podzim: [0xc98a2b, 0xb5452f] }[s]
  for (let i = 0; i < 5; i++) {
    const x = r() * 0.9, z = r() * 0.5
    add(g, cyl(0.012, 0.012, 0.24, 4), 0x3f8a3f, [x, 0.12, z])
    add(g, rock(0.065), c[Math.floor(r() * c.length)]!, [x, 0.26, z])
  }
  return g
}

export function cloud() {
  const g = G(), white = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })
  for (const [x, y, r] of [[0, 0, 0.9], [0.9, -0.1, 0.65], [-0.95, -0.15, 0.6], [0.35, 0.45, 0.6]] as const) add(g, ball(r, 14, 10), white, [x, y, 0], { scale: [1, 0.72, 0.8] })
  g.traverse((o) => { o.castShadow = o.receiveShadow = false })
  return g
}

export function mountains(s: Season, r: () => number, tall: number) {
  const g = G()
  const c = { zima: [0xb8cfe0, 0xa7c2d6], jaro: [0x8fbf9a, 0x7fb090], leto: [0x7fb087, 0x6fa37c], podzim: [0xb59b7a, 0xa38f86] }[s]
  for (let i = 0; i < 16; i++) {
    const h = tall * (0.55 + r() * 0.7), w = h * (1.1 + r() * 0.5), x = -46 + i * 6.4 + r() * 3
    add(g, cone(w, h, 6), c[i % 2]!, [x, h / 2 - 2, -r() * 5], { rot: [0, r() * 3, 0] })
    if (s === 'zima' || tall > 8) add(g, cone(w * 0.36, h * 0.36, 6), SNOW, [x, h * 0.82 - 1.94, -r() * 0.1], { rot: [0, r() * 3, 0] })
  }
  g.traverse((o) => { o.castShadow = o.receiveShadow = false })
  return g
}

function vines(s: Season) {
  const g = G()
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) {
    const x = -2.7 + i * 0.9, z = -row * 1.1
    add(g, cyl(0.035, 0.04, 0.95, 5), 0x7a5636, [x, 0.47, z])
    add(g, rock(0.3), s === 'zima' ? 0x8a6a4a : s === 'podzim' ? 0xd98a2b : 0x5c9c3f, [x, 0.75, z], { scale: s === 'zima' ? [0.7, 0.35, 0.35] : [1.2, 0.9, 0.7] })
    if (s === 'zima') add(g, ball(0.16, 8, 6), SNOW, [x, 0.88, z], { scale: [1.2, 0.5, 0.7] })
    else add(g, rock(0.1), 0x5b2f6e, [x + 0.1, 0.5, z + 0.18])
  }
  return g
}

export const windows = (g: THREE.Object3D, w: number, h: number, cols: number, rows: number, z: number, y0: number, color = 0x5d8fb8, sz = 0.24) => {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) add(g, box(sz, sz * 1.35, 0.05), color, [-w / 2 + ((c + 0.5) * w) / cols, y0 + ((r + 0.5) * h) / rows, z])
}

/** Zmenší vysokou stavbu, aby na mobilu nelezla pod logo a tlačítka. */
export function shrink(g: THREE.Group, k: number) { const o = G(); g.scale.setScalar(k); o.add(g); return o }

/** Dominanta každého místa. Základna na y = 0, výška zhruba 4–6. */
export const LANDMARKS: Record<LandmarkId, (s: Season) => THREE.Group> = {
  ...DOMINANTY,
  rondel(s) {
    const g = G()
    add(g, new THREE.TorusGeometry(2.1, 0.22, 6, 28), s === 'zima' ? 0xdfe9ee : 0xa9793f, [0, 0.06, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.6] })
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2
      if ([6, 7, 19, 20].includes(i)) continue
      add(g, cyl(0.12, 0.14, 1.7 + (i % 3) * 0.14, 6), i % 2 ? 0x8a5e35 : 0x9c6c3e, [Math.cos(a) * 1.7, 0.85, Math.sin(a) * 1.7])
      if (s === 'zima') add(g, ball(0.13, 8, 6), SNOW, [Math.cos(a) * 1.7, 1.74 + (i % 3) * 0.07, Math.sin(a) * 1.7], { scale: [1, 0.5, 1] })
    }
    // malovaná nádoba uprostřed, nadživotní velikosti
    const pot = [[0.02, 0], [0.62, 0], [1.15, 0.9], [1.3, 1.7], [1.05, 2.5], [0.62, 3], [0.6, 3.4], [0.86, 3.8], [0.74, 3.8], [0.45, 3.3]].map(([x, y]) => new THREE.Vector2(x, y))
    add(g, new THREE.LatheGeometry(pot, 28), 0xc4683a, [0, 0.05, 0], { smooth: true })
    for (const [y, r] of [[1.35, 1.24], [2.05, 1.23]] as const) add(g, new THREE.TorusGeometry(r, 0.06, 8, 32), 0xf6e7c8, [0, y, 0], { rot: [Math.PI / 2, 0, 0], smooth: true })
    for (let i = 0; i < 18; i++) add(g, box(0.09, 0.52, 0.06), i % 2 ? 0xf6e7c8 : 0x5b2f1c, [Math.sin(i * 0.349) * 1.29, 1.7, Math.cos(i * 0.349) * 1.29], { rot: [0, i * 0.349, i % 2 ? 0.5 : -0.5] })
    const v = vines(s); v.position.set(0.4, 0, -2.6); g.add(v)
    return g
  },
  cukr(s) {
    const g = G()
    add(g, box(3, 0.4, 3), 0x9aa3a8, [0, 0.2, 0]); add(g, box(2.5, 0.35, 2.5), 0xb4bcc0, [0, 0.55, 0])
    const c = new THREE.BoxGeometry(2.3, 2.3, 2.3, 7, 7, 7), p = c.attributes.position!
    for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 17.3 + p.getY(i) * 31.7 + p.getZ(i) * 23.1); p.setXYZ(i, p.getX(i) * (1 + n * 0.018), p.getY(i) * (1 + n * 0.014), p.getZ(i) * (1 - n * 0.018)) }
    c.computeVertexNormals()
    add(g, c, 0xdde6ee, [0, 2.2, 0], { rot: [0, 0.6, 0] })
    add(g, box(0.62, 0.62, 0.62), 0xdde6ee, [1.7, 0.31, 1.3], { rot: [0, 0.3, 0] }); add(g, box(0.55, 0.55, 0.55), 0xdde6ee, [-1.75, 0.27, 1.2], { rot: [0, 0.9, 0] })
    const h = house(s, 0xf3d98b, 0xb5452f, 2.2, 1.7, 1.6); h.position.set(-3.6, 0, -1.6); g.add(h)
    return g
  },
  zirafa(s) {
    const g = G(), y = 0xf0bd4f, b = 0x9c5a2a
    add(g, ball(0.8, 14, 10), y, [0, 2.3, 0], { scale: [1.35, 0.85, 0.75], smooth: true })
    for (const [x, z] of [[-0.7, 0.3], [-0.7, -0.3], [0.7, 0.3], [0.7, -0.3]] as const) { add(g, cyl(0.13, 0.11, 2, 8), y, [x, 1, z]); add(g, cyl(0.14, 0.15, 0.2, 8), 0x5b3a1e, [x, 0.1, z]) }
    add(g, cyl(0.2, 0.36, 2.9, 10), y, [1.2, 3.8, 0], { rot: [0, 0, -0.28], smooth: true })
    add(g, ball(0.36, 14, 10), y, [1.78, 5.25, 0], { scale: [1.35, 0.85, 0.8], smooth: true })
    add(g, ball(0.2, 12, 8), 0xe8d3a8, [2.2, 5.15, 0], { smooth: true })
    for (const z of [0.12, -0.12]) { add(g, cyl(0.035, 0.035, 0.34, 6), b, [1.62, 5.65, z]); add(g, ball(0.075, 8, 6), b, [1.62, 5.85, z]) }
    for (const z of [0.29, -0.29]) { add(g, ball(0.055, 8, 6), 0x1d1a18, [1.92, 5.35, z]); add(g, cone(0.1, 0.32, 6), y, [1.5, 5.4, z * 1.5], { rot: [z > 0 ? 1.2 : -1.2, 0, 0] }) }
    for (const [x, yy, r] of [[-0.6, 2.5, 0.2], [0, 2.6, 0.24], [0.55, 2.4, 0.2], [-0.25, 2.1, 0.18], [0.35, 2, 0.16], [0.98, 3.2, 0.14], [1.15, 3.8, 0.13], [1.32, 4.4, 0.11]] as const) for (const z of [1, -1]) add(g, rock(r), b, [x, yy, z * (yy > 3 ? 0.24 - (yy - 3) * 0.05 : 0.5)], { scale: [1, 1, 0.35] })
    add(g, cyl(0.03, 0.02, 0.9, 5), b, [-1.1, 2, 0], { rot: [0, 0, -0.35] })
    for (let i = 0; i < 8; i++) add(g, cyl(0.06, 0.06, 0.9, 6), 0x8a5e35, [-2.6 + i * 0.75, 0.45, 1.3]); add(g, box(5.4, 0.08, 0.06), 0x8a5e35, [0, 0.65, 1.3])
    const t = tree(s, () => 0.4, 1.2); t.position.set(-2.4, 0, -1.4); g.add(t)
    return g
  },
  kun(s) {
    const g = G(), w = 0xf4f3ef, m = 0xcfd3d6
    add(g, ball(0.8, 16, 12), w, [0, 2, 0], { scale: [1.5, 0.9, 0.8], smooth: true })
    for (const [x, z, r] of [[-0.8, 0.28, 0], [-0.8, -0.28, 0], [0.8, 0.28, 0], [0.95, -0.28, -0.7]] as const) { add(g, cyl(0.17, 0.11, 1.6, 8), w, [x + (r ? 0.3 : 0), r ? 1.15 : 0.85, z], { rot: [0, 0, r * -1] }); add(g, cyl(0.13, 0.15, 0.2, 8), 0x3a3230, [x + (r ? 0.75 : 0), r ? 0.55 : 0.1, z], { rot: [0, 0, r * -1] }) }
    add(g, cyl(0.28, 0.48, 1.5, 10), w, [1.35, 2.85, 0], { rot: [0, 0, -0.5], smooth: true })
    add(g, ball(0.34, 14, 10), w, [1.95, 3.5, 0], { scale: [1.5, 0.85, 0.75], rot: [0, 0, -0.55], smooth: true })
    add(g, ball(0.2, 12, 8), 0xd9c9c0, [2.3, 3.25, 0], { smooth: true })
    for (const z of [0.12, -0.12]) { add(g, cone(0.09, 0.32, 6), w, [1.68, 3.95, z]); add(g, ball(0.05, 8, 6), 0x1d1a18, [2, 3.65, z * 2.1]) }
    for (let i = 0; i < 6; i++) add(g, ball(0.2, 8, 6), m, [1.45 - i * 0.12, 3.7 - i * 0.26, 0], { scale: [0.9, 1, 0.5] })
    add(g, cyl(0.16, 0.05, 1.4, 8), m, [-1.35, 1.7, 0], { rot: [0, 0, -0.35] })
    for (let i = 0; i < 9; i++) add(g, cyl(0.07, 0.07, 1, 6), 0xffffff, [-3 + i * 0.75, 0.5, 1.3]); for (const y of [0.4, 0.8]) add(g, box(6.1, 0.1, 0.06), 0xffffff, [0, y, 1.3])
    const h = house(s, 0xf3d98b, 0x9c4a34, 3, 1.5, 1.8); h.position.set(-3.2, 0, -2.4); g.add(h)
    return g
  },
  tezni(s) {
    const g = G(), c = 0x6b4226
    for (const [x, z, a, b] of [[-0.75, 0.6, -0.13, 0.12], [0.75, 0.6, -0.13, -0.12], [-0.75, -0.6, 0.13, 0.12], [0.75, -0.6, 0.13, -0.12]] as const) add(g, box(0.2, 4.4, 0.2), c, [x, 2.2, z], { rot: [a, 0, -b] })
    for (const y of [1.2, 2.5, 3.6]) { add(g, box(1.6 - y * 0.18, 0.14, 0.14), c, [0, y, 0.75 - y * 0.13]); add(g, box(1.6 - y * 0.18, 0.14, 0.14), c, [0, y, -0.75 + y * 0.13]) }
    add(g, new THREE.TorusGeometry(0.62, 0.08, 8, 24), 0x39424a, [0, 4.5, 0.1]); for (let i = 0; i < 4; i++) add(g, box(1.2, 0.06, 0.06), 0x39424a, [0, 4.5, 0.1], { rot: [0, 0, (i * Math.PI) / 4] })
    add(g, gable(1.6, 0.6, 1.3), s === 'zima' ? SNOW : 0x8a3a2c, [0, 5.15, 0])
    const h = house(s, 0xc9b79a, 0x5c4a42, 2.6, 1.4, 1.8); h.position.set(2.7, 0, -0.4); g.add(h)
    for (let i = 0; i < 9; i++) add(g, cyl(0.24, 0.24, 0.07, 18), 0xdfe5e8, [-2.3 + (i % 3) * 0.12, 0.05 + i * 0.075, 0.9 - (i % 2) * 0.08], { smooth: true })
    add(g, rock(0.8), 0x7d868c, [-2.8, 0.3, -0.6]); add(g, rock(0.55), 0x949da3, [-1.9, 0.2, -0.9])
    return g
  },
  brana(s) {
    const g = G(), a = 0xd9b27c, b = 0xc79a63, d = 0xb98850
    const col = (x: number, w: number, h: number, z = 0) => { let y = 0; for (let i = 0; y < h; i++) { const t = 0.5 + (i % 3) * 0.16; add(g, cyl(w * (0.92 + (i % 2) * 0.1), w, t, 7), [a, b, d][i % 3]!, [x + ((i % 2) - 0.5) * 0.12, y + t / 2, z], { rot: [0, i * 0.7, 0] }); y += t } return y }
    col(-1.9, 0.95, 3); col(1.9, 1.1, 3)
    for (let i = 0; i < 7; i++) add(g, box(0.95, 0.62, 1.4 - (i % 2) * 0.2), [a, b][i % 2]!, [-2 + i * 0.68, 3.3 + Math.sin((i / 6) * Math.PI) * 0.35, 0], { rot: [0, 0, (0.5 - i / 6) * 0.35] })
    if (s === 'zima') add(g, box(4.4, 0.16, 1.2), SNOW, [0, 3.9, 0])
    col(-4, 0.7, 4.6, -1.4); col(4, 0.75, 5.2, -1.6); col(-3.2, 0.5, 2, 0.9)
    for (const [x, y, z] of [[-1.9, 3.9, 0.1], [4, 5.2, -1.6], [-4, 4.7, -1.4]] as const) { const t = pine(s, 0.42); t.position.set(x, y, z); g.add(t) }
    return g
  },
  sklo(s) {
    const g = G()
    const h = house(s, 0xf0e3cf, 0x5c4a42, 3.4, 1.7, 2); h.position.set(-1.6, 0, -1); g.add(h)
    add(g, cyl(0.26, 0.38, 4.6, 10), 0xb5553f, [-3.2, 2.3, -1.4]); add(g, cyl(0.3, 0.3, 0.2, 10), 0xffffff, [-3.2, 4.2, -1.4])
    const pts = [[0.02, 0], [0.75, 0], [0.8, 0.14], [0.3, 0.4], [0.24, 0.7], [0.62, 1.2], [0.95, 1.9], [0.86, 2.6], [0.6, 3.1], [0.78, 3.6], [0.72, 3.6], [0.52, 3.1]].map(([x, y]) => new THREE.Vector2(x, y))
    add(g, new THREE.LatheGeometry(pts, 26), new THREE.MeshLambertMaterial({ color: 0x2f8fd0, transparent: true, opacity: 0.86, side: THREE.DoubleSide }), [1.5, 0.25, 0.6])
    add(g, cyl(1, 1.1, 0.25, 20), 0x8a5e35, [1.5, 0.12, 0.6])
    add(g, new THREE.TorusGeometry(0.93, 0.05, 8, 28), 0xe8b93a, [1.5, 2.2, 0.6], { rot: [Math.PI / 2, 0, 0], smooth: true })
    for (const [x, c] of [[2.9, 0xe0392f], [3.6, 0x37a35a]] as const) { add(g, ball(0.34, 16, 12), c, [x, 0.5, 0.9], { smooth: true }); add(g, cyl(0.1, 0.14, 0.3, 10), c, [x, 0.9, 0.9], { smooth: true }); add(g, cyl(0.25, 0.28, 0.16, 12), 0x8a5e35, [x, 0.08, 0.9]) }
    return g
  },
  zamek(s) {
    const g = G(), w = 0xf6ecd8
    add(g, box(5, 2.3, 1.8), w, [0, 1.15, 0])
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) add(g, box(0.5, 0.42, 0.03), 0xcdb590, [-2.24 + i * 0.56, 0.3 + j * 0.56, 0.91])
    windows(g, 4.6, 0.8, 7, 1, 0.94, 1.25)
    add(g, gable(2.1, 0.95, 5.2), s === 'zima' ? SNOW : 0xb5452f, [0, 2.3, 0], { rot: [0, Math.PI / 2, 0] })
    for (const x of [-1.6, 0, 1.6]) { add(g, box(1, 0.8, 0.1), w, [x, 2.7, 0.95]); add(g, gable(1.1, 0.6, 0.12), 0xcdb590, [x, 3.1, 0.95]); add(g, box(0.24, 0.36, 0.04), 0x5d8fb8, [x, 2.75, 1.02]) }
    add(g, box(0.9, 1.1, 0.06), 0x6b4226, [0, 0.55, 0.96])
    // houslový podstavec pro pana Dvořáka
    const v = G(); v.position.set(3.7, 0.4, 0.9); v.rotation.z = -0.18
    add(v, cyl(0.5, 0.5, 0.2, 18), 0xb5602a, [0, 0.5, 0], { rot: [Math.PI / 2, 0, 0], smooth: true }); add(v, cyl(0.4, 0.4, 0.2, 18), 0xb5602a, [0, 1.15, 0], { rot: [Math.PI / 2, 0, 0], smooth: true })
    add(v, box(0.13, 1.6, 0.12), 0x3a2418, [0, 1.75, 0.1]); add(v, ball(0.13, 10, 8), 0x3a2418, [0, 2.6, 0.1]); add(v, box(0.03, 1.9, 0.02), 0xffffff, [0, 1.5, 0.18])
    g.add(v)
    return g
  },
  orloj(s) {
    const g = G(), w = 0xe9d9b6
    add(g, box(1.7, 4.3, 1.7), w, [0, 2.15, 0])
    add(g, box(1.95, 0.16, 1.95), 0xcdb590, [0, 4.3, 0])
    add(g, cone(1.2, 1.9, 4), s === 'zima' ? 0xdfe9ef : 0x47545c, [0, 5.3, 0], { rot: [0, Math.PI / 4, 0] })
    for (const [x, z] of [[-0.8, 0.8], [0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]] as const) { add(g, cone(0.2, 0.9, 6), 0x47545c, [x, 4.8, z]); add(g, ball(0.06, 8, 6), 0xe8b93a, [x, 5.28, z]) }
    add(g, ball(0.09, 8, 6), 0xe8b93a, [0, 6.3, 0])
    const face = (y: number, r: number, a: number, b: number) => { const o = { rot: [Math.PI / 2, 0, 0] as [number, number, number], smooth: true }; add(g, cyl(r, r, 0.1, 30), 0xe8b93a, [0, y, 0.88], o); add(g, cyl(r * 0.87, r * 0.87, 0.12, 30), a, [0, y, 0.89], o); add(g, cyl(r * 0.5, r * 0.5, 0.14, 26), b, [0, y, 0.9], o) }
    face(2.75, 0.72, 0x1f4e86, 0x2f8f9c); face(1.15, 0.6, 0xf3ead2, 0xc79a35)
    add(g, box(0.05, 0.62, 0.03), 0xf5d36a, [0.14, 2.95, 0.99], { rot: [0, 0, -0.5] }); add(g, box(0.05, 0.42, 0.03), 0xf5d36a, [-0.12, 2.66, 0.99], { rot: [0, 0, 1] })
    windows(g, 1.1, 0.5, 2, 1, 0.87, 3.6, 0x3a6da0)
    for (const [x, c, h] of [[2, 0xf0b27a, 2.3], [-2, 0xa9cfa0, 2.1], [3.7, 0xf3d98b, 2.5], [-3.7, 0xe8a49a, 2.4]] as const) { const o = house(s, c, 0xb5452f, 1.6, h, 1.6); windows(o, 1.4, h - 0.9, 2, 2, 0.83, 0.8); o.position.set(x, 0, -0.5); g.add(o) }
    return g
  },
  hrad(s) {
    const g = G(), st = 0xc4bba9, dk = 0xa89f8e
    add(g, cyl(3.2, 4.1, 1.2, 9), s === 'zima' ? 0xe6eef2 : 0x7aa758, [0, 0.45, -0.3])
    const tower = (x: number, z: number, w: number, h: number, roof?: number) => { add(g, box(w, h, w), st, [x, 1 + h / 2, z]); for (let i = -1; i <= 1; i++) for (const zz of [-1, 1]) add(g, box(w * 0.22, 0.28, 0.2), dk, [x + i * w * 0.38, 1.14 + h, z + zz * w * 0.42]); add(g, box(0.16, 0.42, 0.04), 0x3c3a38, [x, 1 + h * 0.62, z + w / 2 + 0.02]); if (roof !== undefined) add(g, cone(w * 0.85, 1.2, 4), roof, [x, 1.6 + h, z], { rot: [0, Math.PI / 4, 0] }) }
    tower(-1.5, -0.4, 1.4, 3.3); tower(1.6, -0.6, 1.2, 2.5, s === 'zima' ? SNOW : 0x9c4a34)
    add(g, box(2.4, 1.5, 0.8), st, [0.1, 1.7, -0.5]); add(g, box(4.6, 1, 0.3), dk, [0, 1.35, 1.15]); add(g, box(0.75, 0.9, 0.34), 0x5b3a1e, [0, 1.3, 1.16])
    add(g, cyl(0.03, 0.03, 1.1, 5), 0x5b3a1e, [-1.5, 5.1, -0.4]); add(g, box(0.7, 0.42, 0.03), 0xc92a23, [-1.13, 5.4, -0.4])
    return g
  },
  syr(s) {
    const g = G(), c = [0xe9b63f, 0xf0c558, 0xdca431]
    add(g, box(3.6, 0.2, 2.4), 0x8a5e35, [0, 0.35, 0]); for (const x of [-1.5, 1.5]) for (const z of [-0.9, 0.9]) add(g, box(0.2, 0.3, 0.2), 0x6b4226, [x, 0.15, z])
    for (let i = 0; i < 4; i++) { const t = new THREE.TorusGeometry(0.62, 0.36, 12, 28); add(g, t, c[i % 3]!, [-0.75 + (i % 2) * 0.1, 0.78 + i * 0.62, 0], { rot: [Math.PI / 2, 0, i], smooth: true, scale: [1, 1, 0.85] }) }
    for (const [x, y, r] of [[1.05, 0.95, 0.2], [0.95, 0.8, 1.2]] as const) add(g, new THREE.TorusGeometry(0.42, 0.24, 12, 26), c[1]!, [x, y, r - 0.4], { rot: [r > 1 ? 1.2 : Math.PI / 2, 0, 0], smooth: true })
    for (const [x, z] of [[-1.3, 0.4], [-0.4, 0], [0.5, -0.2]] as const) for (let i = 0; i < 6; i++) add(g, ball(0.09 + i * 0.012, 8, 6), 0xb7cf7a, [x + Math.sin(i * 1.1) * 0.22, 3.5 + i * 0.3, z], { smooth: true })
    const h = house(s, 0xdfe9c8, 0xb5452f, 2, 1.5, 1.7); h.position.set(3.4, 0, -1.2); g.add(h)
    return g
  },
  mrakodrap(s) {
    const g = G()
    add(g, box(3.4, 5.4, 1.4), 0xb5553f, [0, 2.7, 0])
    for (let r = 0; r < 8; r++) add(g, box(3.1, 0.36, 0.05), 0xbfe0ee, [0, 0.75 + r * 0.6, 0.71])
    for (let c = 0; c < 7; c++) add(g, box(0.14, 5.4, 0.1), 0xf0e6d6, [-1.65 + c * 0.55, 2.7, 0.72])
    for (let r = 0; r < 10; r++) add(g, box(3.5, 0.09, 1.5), 0xf0e6d6, [0, 0.45 + r * 0.55, 0])
    add(g, box(1, 1.1, 1.6), 0xb5553f, [1.9, 5.3, 0]); add(g, box(2, 0.5, 1), 0xf0e6d6, [-0.3, 5.65, 0])
    if (s === 'zima') add(g, box(2.1, 0.12, 1.1), SNOW, [-0.3, 5.95, 0])
    for (const x of [-3.2, 3.6]) { const h = house(s, 0xb5553f, 0x5c4a42, 1.6, 1.3, 1.5); h.position.set(x, 0, 0); g.add(h) }
    // bota jako pomník
    add(g, box(0.5, 0.75, 0.42), 0x5b2f1c, [1.6, 0.75, 1.9]); add(g, ball(0.36, 14, 10), 0x5b2f1c, [2.05, 0.6, 1.9], { scale: [1.3, 0.72, 0.68], smooth: true }); add(g, box(1.25, 0.12, 0.5), 0x2a1a12, [1.92, 0.36, 1.9]); add(g, box(1.6, 0.3, 0.9), 0xb4bcc0, [1.9, 0.15, 1.9])
    return g
  },
  truba(s) {
    const g = G()
    add(g, cone(4.2, 2.4, 9), s === 'zima' ? 0xe6eef2 : 0x7aa758, [0, 0.7, -0.6]); add(g, cyl(1.7, 2.1, 0.5, 9), s === 'zima' ? SNOW : 0x8ab866, [0, 1.45, -0.6])
    add(g, cyl(0.75, 0.82, 3.2, 16), 0xd2c7b0, [0, 3.1, -0.6]); add(g, cyl(0.98, 0.8, 0.4, 16), 0x7a5636, [0, 4.6, -0.6])
    for (let i = 0; i < 12; i++) add(g, box(0.09, 0.5, 0.09), 0x7a5636, [Math.cos((i / 12) * 6.283) * 0.9, 5, -0.6 + Math.sin((i / 12) * 6.283) * 0.9])
    add(g, cyl(0.7, 0.7, 0.6, 14), 0xd2c7b0, [0, 5, -0.6]); add(g, cone(1.25, 1.3, 16), s === 'zima' ? 0xe9f0f4 : 0x9c4a34, [0, 5.95, -0.6]); add(g, ball(0.08), 0xe8b93a, [0, 6.65, -0.6])
    for (let i = 0; i < 3; i++) add(g, box(0.14, 0.34, 0.05), 0x3c3a38, [0.1, 2.3 + i * 0.75, 0.2])
    for (const [x, z, c] of [[-2.5, 1.3, 0x8a5e35], [2.4, 1.2, 0x9c6c3e], [0.2, 1.9, 0x7a4f2c]] as const) { const h = house(s, c, 0x5c4a42, 1.5, 0.85, 1.3); h.position.set(x, 0, z); g.add(h) }
    return g
  },
  vez(s) {
    const g = G()
    for (const [x, c] of [[-2.9, 0xf3d98b], [-1.55, 0xa9cfa0], [1.7, 0xe8a49a], [3.05, 0xb9d3e8]] as const) { const h = house(s, c, 0xb5452f, 1.3, 1.9, 1.6); windows(h, 1.1, 0.8, 2, 1, 0.83, 1); add(h, cyl(0.16, 0.16, 0.6, 8), 0x3c3a38, [0, 0.3, 0.79]); h.position.set(x, 0, 0); g.add(h) }
    const t = G(); t.rotation.z = 0.035
    add(t, cyl(0.68, 0.76, 4.1, 18), 0xf4ead4, [0, 2.05, -0.2]); add(t, cyl(0.9, 0.7, 0.3, 18), 0xcdb590, [0, 4.15, -0.2]); add(t, cyl(0.6, 0.62, 0.8, 16), 0xf4ead4, [0, 4.6, -0.2]); add(t, cone(0.85, 1.5, 16), s === 'zima' ? 0xe9f0f4 : 0x4f8f7b, [0, 5.7, -0.2]); add(t, ball(0.09), 0xe8b93a, [0, 6.5, -0.2])
    add(t, cyl(0.34, 0.34, 0.06, 22), 0xffffff, [0, 3.4, 0.5], { rot: [Math.PI / 2, 0, 0] }); add(t, box(0.04, 0.26, 0.03), 0x1d1a18, [0, 3.48, 0.55]); g.add(t)
    // chodský pes
    const d = G(); d.position.set(1, 0, 1.7)
    add(d, ball(0.34, 12, 9), 0x2d2420, [0, 0.62, 0], { scale: [1.5, 0.9, 0.8], smooth: true }); for (const x of [-0.32, 0.32]) for (const z of [-0.14, 0.14]) add(d, cyl(0.07, 0.06, 0.5, 7), 0xb5702f, [x, 0.25, z])
    add(d, ball(0.25, 12, 9), 0x2d2420, [0.55, 1, 0], { smooth: true }); add(d, ball(0.14, 10, 8), 0xb5702f, [0.78, 0.94, 0], { smooth: true, scale: [1.3, 0.8, 0.9] }); add(d, ball(0.05), 0x111111, [0.95, 0.98, 0]); for (const z of [-0.13, 0.13]) add(d, cone(0.08, 0.26, 5), 0x2d2420, [0.46, 1.26, z]); add(d, cyl(0.07, 0.03, 0.55, 6), 0x2d2420, [-0.6, 0.85, 0], { rot: [0, 0, 0.8] })
    g.add(d)
    return g
  },
  jezero(s) {
    const g = G(), ice = s === 'zima', body = 0x8fa3b3, dark = 0x4c5f72, reed = ice ? 0xc9a869 : s === 'podzim' ? 0xc08a3c : 0x6f9a3f
    add(g, cyl(3.5, 3.6, 0.16, 36), ice ? 0xf1f7fa : 0xd9c08c, [0, 0.06, 0], { scale: [1, 1, 0.72] }); add(g, cyl(3.15, 3.15, 0.1, 36), ice ? 0xb9ddea : 0x4f9fcf, [0, 0.13, 0], { scale: [1, 1, 0.7] })
    for (const [x, z, r] of [[0.1, 0.5, 0.75], [0.1, 0.5, 1.1], [-1.9, 0.9, 0.4]] as const) add(g, new THREE.TorusGeometry(r, 0.03, 5, 30), 0xffffff, [x, 0.2, z], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.55, 1] })
    // volavka na jedné noze
    add(g, cyl(0.075, 0.075, 2.3, 8), 0xe0a23a, [0.1, 1.3, 0.5]); add(g, cyl(0.07, 0.07, 0.95, 8), 0xe0a23a, [0.42, 2.05, 0.6], { rot: [0, 0, 0.9] }); add(g, cyl(0.06, 0.06, 0.7, 8), 0xe0a23a, [0.55, 1.6, 0.6], { rot: [0, 0, -0.75] })
    add(g, ball(0.78, 18, 12), body, [-0.05, 2.85, 0.5], { scale: [1.5, 0.82, 0.8], rot: [0, 0, 0.28], smooth: true }); add(g, ball(0.6, 16, 10), dark, [-0.42, 2.78, 0.62], { scale: [1.75, 0.6, 0.95], rot: [0, 0, 0.34], smooth: true }); add(g, cone(0.3, 0.95, 8), dark, [-1.35, 2.38, 0.5], { rot: [0, 0, 1.95], scale: [1, 1, 0.6] })
    const neck = new THREE.CatmullRomCurve3([[0.75, 3.05], [1.3, 3.5], [0.98, 4.15], [0.85, 4.7], [1.15, 5.15]].map(([x, y]) => new THREE.Vector3(x, y, 0.5)))
    add(g, new THREE.TubeGeometry(neck, 26, 0.19, 10), 0xf2f0e8, [0, 0, 0], { smooth: true })
    add(g, ball(0.34, 16, 12), 0xf2f0e8, [1.25, 5.3, 0.5], { scale: [1.25, 0.85, 0.8], smooth: true }); add(g, cone(0.15, 1.25, 8), 0xf0a93a, [2.15, 5.2, 0.5], { rot: [0, 0, -Math.PI / 2 - 0.08] })
    add(g, cone(0.1, 1, 6), 0x1d2438, [0.62, 5.42, 0.5], { rot: [0, 0, 1.9] }); for (const z of [0.76, 0.24]) { add(g, ball(0.15, 12, 8), 0x1d2438, [1.18, 5.42, z], { scale: [1.5, 0.5, 0.4], smooth: true }); add(g, ball(0.06, 8, 6), 0x1d1a18, [1.42, 5.3, z + (z > 0.5 ? 0.02 : -0.02)]) }
    // rákosí s doutníky
    for (const [x, z, h] of [[-2.7, 0.7, 2.3], [-2.35, 1, 1.7], [-2.95, 0.2, 1.9], [-2.1, -1.1, 2.6], [-2.5, -0.8, 2.1], [2.6, -0.6, 2.2], [2.9, 0.1, 1.7], [2.25, -1.1, 2.7], [2.65, 0.7, 1.5]] as const) {
      add(g, cyl(0.035, 0.05, h, 5), reed, [x, h / 2, z]); add(g, cyl(0.105, 0.105, 0.5, 8), 0x7a4a25, [x, h, z], { smooth: true })
      for (const k of [-1, 1]) add(g, cone(0.09, h * 0.75, 4), reed, [x + k * 0.16, h * 0.36, z + 0.05], { rot: [0, 0, -k * 0.2] })
      if (ice) add(g, ball(0.12, 8, 6), SNOW, [x, h + 0.27, z], { scale: [1, 0.6, 1] })
    }
    // kachna
    add(g, ball(0.3, 12, 8), 0x8a6a4a, [-1.75, 0.36, 0.95], { scale: [1.5, 0.75, 0.9], smooth: true }); add(g, ball(0.18, 12, 8), 0x2f7a4a, [-1.38, 0.72, 0.95], { smooth: true }); add(g, box(0.2, 0.06, 0.13), 0xf0a93a, [-1.15, 0.69, 0.95])
    return g
  },
  // Karlovarský kraj
  meznik(s) {
    const g = G(), st = 0xc3c8c6, dk = 0x9aa19f, wood = 0x8a5e35
    // hraniční kámen, nadživotní velikosti
    add(g, box(2.3, 0.5, 1.7), dk, [0, 0.25, 0]); add(g, box(1.8, 3.6, 1.2), st, [0, 2.2, 0]); add(g, cone(1.27, 0.9, 4), 0xcf2a27, [0, 4.45, 0], { rot: [0, Math.PI / 4, 0], scale: [1, 1, 0.68] })
    add(g, box(1.84, 0.22, 1.24), 0xcf2a27, [0, 3.55, 0])
    // šipka na západ
    add(g, box(0.9, 0.2, 0.06), 0x1d2438, [0.12, 2.5, 0.62]); add(g, cone(0.32, 0.5, 3), 0x1d2438, [-0.5, 2.5, 0.62], { rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.15] })
    if (s === 'zima') add(g, ball(0.5, 12, 8), SNOW, [0, 4.75, 0], { scale: [1, 0.55, 0.75], smooth: true })
    // altánek
    for (const x of [2.1, 3.9]) for (const z of [-1.5, 0.1]) add(g, cyl(0.09, 0.1, 1.9, 6), wood, [x, 0.95, z])
    add(g, cone(1.75, 1.15, 4), s === 'zima' ? SNOW : 0x9c4a34, [3, 2.45, -0.7], { rot: [0, Math.PI / 4, 0] }); add(g, box(1.3, 0.12, 0.5), wood, [3, 0.55, -0.7])
    // potok a lávka
    add(g, box(2, 0.08, 4), s === 'zima' ? 0xb9ddea : 0x4f9fcf, [-2.7, 0.05, 0]); for (let i = 0; i < 7; i++) add(g, box(0.36, 0.1, 1.1), wood, [-3.9 + i * 0.4, 0.42 + Math.sin((i / 6) * Math.PI) * 0.3, 0.6])
    for (const z of [0.1, 1.1]) for (const x of [-3.9, -2.7, -1.5]) add(g, cyl(0.05, 0.05, 0.8, 5), wood, [x, x === -2.7 ? 1.05 : 0.8, z])
    const t = pine(s, 1.05); t.position.set(-2.9, 0, -2.2); g.add(t)
    return g
  },
  konik(s) {
    const g = G(), w = 0xe9edf0, m = 0x9aa6b0, hoof = 0x3a3f4a
    // potok, ze kterého kůň pije
    add(g, cyl(2.1, 2.2, 0.12, 28), s === 'zima' ? 0xf1f7fa : 0x6fae4a, [2.3, 0.05, 0.4], { scale: [1.25, 1, 0.62] }); add(g, cyl(1.9, 1.9, 0.1, 28), 0x4f9fcf, [2.3, 0.1, 0.4], { scale: [1.2, 1, 0.55] })
    for (const r of [0.35, 0.65]) add(g, new THREE.TorusGeometry(r, 0.035, 5, 26), 0xffffff, [2.45, 0.18, 0.4], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.6, 1] })
    add(g, ball(1.05, 18, 12), w, [-0.75, 3, 0.3], { scale: [1.6, 0.92, 0.82], smooth: true }); add(g, ball(0.8, 16, 12), w, [0.45, 2.95, 0.3], { smooth: true })
    for (const [x, z] of [[-1.75, 0.65], [-1.6, -0.1], [0.35, 0.65], [0.6, -0.1]] as const) { add(g, cyl(0.27, 0.15, 2.4, 9), w, [x, 1.45, z], { smooth: true }); add(g, cyl(0.17, 0.22, 0.3, 9), hoof, [x, 0.18, z]) }
    // skloněný krk a hlava u hladiny
    const neck = new THREE.CatmullRomCurve3([[0.6, 3.35], [1.35, 3.1], [1.85, 2.2], [2.1, 1.45]].map(([x, y]) => new THREE.Vector3(x, y, 0.3)))
    add(g, new THREE.TubeGeometry(neck, 20, 0.42, 12), w, [0, 0, 0], { smooth: true })
    add(g, ball(0.42, 16, 12), w, [2.2, 1.25, 0.3], { scale: [0.95, 1.5, 0.85], rot: [0, 0, 0.25], smooth: true }); add(g, ball(0.27, 12, 9), 0xc3b3ad, [2.42, 0.62, 0.3], { smooth: true })
    for (const z of [0.08, 0.52]) { add(g, cone(0.12, 0.42, 6), w, [1.92, 1.95, z], { rot: [0, 0, 0.5] }); add(g, ball(0.075, 8, 6), 0x1d1a18, [2.3, 1.4, z + (z > 0.3 ? 0.14 : -0.14)]) }
    for (let i = 0; i < 8; i++) { const p = neck.getPoint(i / 7); add(g, ball(0.27, 9, 7), m, [p.x + 0.22 - i * 0.075 + 0.05, p.y + 0.34 - i * 0.015, 0.3], { scale: [0.85, 1, 0.5] }) }
    add(g, cyl(0.2, 0.07, 1.9, 8), m, [-2.5, 2.35, 0.3], { rot: [0, 0, -0.28], smooth: true })
    const h = house(s, 0xf3d98b, 0x9c4a34, 1.9, 1.4, 1.6); h.position.set(-3.7, 0, -1.6); g.add(h)
    return g
  },
  skalnivez(s) {
    const g = G(), st = 0xc9bda3, rk = [0x8d9196, 0x7c8187, 0x9ea2a5]
    for (const [x, y, z, r] of [[0, 0.5, 0, 1.7], [-1.3, 0.35, 0.3, 1.1], [1.35, 0.4, 0.2, 1.15], [0.2, 1.2, -0.3, 1.25], [-0.6, 0.3, 1, 0.8], [0.8, 0.25, 1.1, 0.7]] as const) add(g, rock(r), rk[Math.round(r * 10) % 3]!, [x, y, z], { rot: [x, r, z] })
    add(g, cyl(0.92, 1.02, 3.5, 18), st, [0.1, 3.5, -0.2]); add(g, cyl(1.08, 0.94, 0.28, 18), 0xa89f8e, [0.1, 5.3, -0.2])
    for (const [a, y] of [[0, 2.7], [0.7, 3.9], [-0.6, 4.6]] as const) add(g, box(0.2, 0.46, 0.1), 0x3c3a38, [0.1 + Math.sin(a) * 0.95, y, -0.2 + Math.cos(a) * 0.95], { rot: [0, a, 0] })
    // vyhlídka se zábradlím
    for (let i = 0; i < 12; i++) add(g, cyl(0.035, 0.035, 0.55, 5), 0x3c4550, [0.1 + Math.cos(i * 0.5236) * 0.98, 5.7, -0.2 + Math.sin(i * 0.5236) * 0.98]); add(g, new THREE.TorusGeometry(0.98, 0.045, 6, 26), 0x3c4550, [0.1, 5.96, -0.2], { rot: [Math.PI / 2, 0, 0] })
    if (s === 'zima') for (const [x, y, z, r] of [[-1.35, 1.25, 0.3, 0.75], [1.45, 1.35, 0.2, 0.75]] as const) add(g, ball(r, 12, 8), SNOW, [x, y, z], { scale: [1.1, 0.35, 0.9], smooth: true })
    // kostel Dobrého pastýře pod hradem
    add(g, box(1.3, 1.2, 1.9), 0xfaf3e3, [3.3, 0.6, -0.3]); add(g, gable(1.6, 1.25, 2.1), s === 'zima' ? SNOW : 0x5c4a42, [3.3, 1.2, -0.3]); add(g, box(0.4, 0.6, 0.4), 0xfaf3e3, [3.3, 2.5, 0.2]); add(g, cone(0.36, 0.75, 4), 0x47545c, [3.3, 3.15, 0.2], { rot: [0, Math.PI / 4, 0] }); add(g, box(0.36, 0.6, 0.05), 0x6b4226, [3.3, 0.3, 0.67])
    for (const [x, z, k] of [[-3, -0.6, 1], [-3.8, 0.5, 0.75]] as const) { const t = pine(s, k); t.position.set(x, 0, z); g.add(t) }
    return shrink(g, 0.82)
  },
  rozhledna(s) {
    const g = G(), st = 0xb9b2a4, dk = 0x968f82, hole = 0x3a3f4a
    add(g, cyl(3, 3.8, 0.7, 10), s === 'zima' ? 0xe6eef2 : 0x7aa758, [0, 0.25, 0]); add(g, box(3.1, 0.35, 3.1), dk, [0, 0.75, 0])
    // mohutná hranatá věž se čtyřmi vyhlídkovými patry
    add(g, box(2.3, 1.7, 2.3), st, [0, 1.75, 0]); add(g, box(1.85, 2.9, 1.85), st, [0, 4, 0])
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(0.5, 2, 0.5), dk, [x * 1.08, 1.85, z * 1.08])
    add(g, box(2.6, 0.22, 2.6), dk, [0, 2.7, 0])
    for (const y of [3.7, 4.65]) add(g, box(2.02, 0.14, 2.02), dk, [0, y, 0])
    add(g, box(2.25, 0.28, 2.25), dk, [0, 5.5, 0]); for (let i = -1; i <= 1; i++) for (const z of [-0.95, 0.95]) add(g, box(0.42, 0.4, 0.3), st, [i * 0.82, 5.82, z])
    for (const y of [3.2, 4.17, 5.05]) for (const x of [-0.45, 0.45]) add(g, box(0.36, 0.52, 0.08), hole, [x, y, 0.93])
    add(g, box(0.8, 1, 0.1), hole, [0, 1.4, 1.17]); add(g, cyl(0.4, 0.4, 0.1, 16), hole, [0, 1.9, 1.17], { rot: [Math.PI / 2, 0, 0] })
    for (let i = 0; i < 3; i++) add(g, box(1.7 - i * 0.2, 0.16, 0.5), dk, [0, 0.62 + i * 0.12, 2.1 - i * 0.28])
    if (s === 'zima') add(g, box(1.7, 0.12, 1.5), SNOW, [0, 5.72, 0])
    for (const [x, z, k] of [[-2.7, -0.7, 1.05], [2.8, -0.8, 1.15], [-3.5, 0.6, 0.75]] as const) { const t = pine(s, k); t.position.set(x, 0.1, z); g.add(t) }
    return shrink(g, 0.8)
  },
  krystal(s) {
    const g = G(), c = [0x7a8f3a, 0x8c6b2f, 0x5f7a34, 0xa07c36]
    for (const [x, z, r] of [[0, 0, 1.5], [-1.5, 0.3, 1], [1.5, 0.2, 1.1], [0.4, 0.9, 0.8], [-0.7, -0.8, 1.1]] as const) add(g, rock(r), 0x8d9196, [x, 0.2, z], { rot: [x, z, r], scale: [1, 0.7, 1] })
    if (s === 'zima') for (const [x, z, r] of [[-1.75, 0.45, 0.6], [1.75, 0.4, 0.62]] as const) add(g, ball(r, 12, 8), SNOW, [x, 0.95, z], { scale: [1.2, 0.35, 0.9], smooth: true })
    // čtyřboké sloupky egeranu se špičkou
    const prism = (x: number, z: number, w: number, h: number, lean: number, turn: number, k: number) => {
      const p = G(); p.position.set(x, 0.5, z); p.rotation.set(turn * 0.12, 0, lean); const q = G(); q.rotation.y = turn; p.add(q)
      add(q, box(w, h, w), c[k % 4]!, [0, h / 2, 0]); add(q, cone(w * 0.707, w * 0.75, 4), c[(k + 3) % 4]!, [0, h + w * 0.375, 0], { rot: [0, Math.PI / 4, 0] })
      for (const y of [0.35, 0.68]) add(q, box(w * 1.03, 0.05, w * 1.03), 0xc9b25a, [0, h * y, 0]); g.add(p)
    }
    prism(0, 0, 1.05, 4.1, 0.04, 0.6, 0); prism(-0.75, 0.2, 0.75, 3, 0.36, 0.3, 1); prism(0.8, 0.15, 0.8, 3.2, -0.34, 0.9, 2); prism(-1.2, 0.5, 0.5, 1.8, 0.7, 0.5, 3); prism(1.25, 0.6, 0.52, 1.7, -0.72, 0.2, 1); prism(0.25, 0.85, 0.5, 1.7, -0.08, 0.4, 3)
    // lupa pro hledače kamenů
    const l = G(); l.position.set(-3, 0.2, 0.9); l.rotation.z = 0.45
    add(l, cyl(0.12, 0.14, 1.3, 8), 0x8a5e35, [0, 0.65, 0]); add(l, new THREE.TorusGeometry(0.62, 0.1, 8, 28), 0xe8b93a, [0, 1.95, 0], { smooth: true }); add(l, cyl(0.58, 0.58, 0.04, 26), 0xbfe0ee, [0, 1.95, 0], { rot: [Math.PI / 2, 0, 0] }); g.add(l)
    return g
  },
  vezzamku(s) {
    const g = G(), w = 0xf3e6c8, roof = s === 'zima' ? SNOW : 0xb5452f
    add(g, cyl(3.3, 4, 0.9, 9), s === 'zima' ? 0xe6eef2 : 0x7aa758, [0, 0.35, 0]); for (const [x, z, r] of [[-2.6, 1.3, 0.6], [2.7, 1.2, 0.7], [1.7, 1.8, 0.45]] as const) add(g, rock(r), 0x8d9196, [x, 0.6, z], { rot: [x, r, 0] })
    // mohutný palác a z jeho střechy stará kulatá věž
    add(g, box(4.2, 2.3, 2), w, [0, 1.9, -0.2]); windows(g, 3.8, 1.7, 6, 2, 0.83, 1.15); add(g, gable(2.3, 1.25, 4.4), roof, [0, 3.05, -0.2], { rot: [0, Math.PI / 2, 0] })
    add(g, cyl(0.72, 0.76, 2.6, 18), 0xc9bda3, [0.5, 4.2, -0.2]); add(g, cyl(0.86, 0.74, 0.22, 18), 0xa89f8e, [0.5, 5.55, -0.2]); add(g, cone(0.95, 1.05, 18), s === 'zima' ? 0xe9f0f4 : 0x47545c, [0.5, 6.15, -0.2]); add(g, ball(0.08), 0xe8b93a, [0.5, 6.75, -0.2])
    for (const a of [-0.5, 0.45]) add(g, box(0.2, 0.42, 0.08), 0x3c3a38, [0.5 + Math.sin(a) * 0.74, 5, -0.2 + Math.cos(a) * 0.74], { rot: [0, a, 0] })
    add(g, box(1.5, 1.6, 1.5), w, [-2.4, 1.5, 0.2]); add(g, cone(1.2, 1, 4), roof, [-2.4, 2.8, 0.2], { rot: [0, Math.PI / 4, 0] }); add(g, box(0.3, 0.44, 0.05), 0x5d8fb8, [-2.4, 1.6, 0.97])
    add(g, box(0.8, 1.05, 0.1), 0x6b4226, [0.9, 1.25, 0.83])
    return shrink(g, 0.8)
  },
  hradmost(s) {
    const g = G(), st = 0xcfc3aa, dk = 0xa89f8e, roof = s === 'zima' ? SNOW : 0x9c4a34
    for (const [x, z, r] of [[1.2, 0, 1.7], [2.5, 0.3, 1.2], [0.2, 0.5, 1], [2.2, 1, 0.8]] as const) add(g, rock(r), 0x8d9196, [x, 0.3, z], { rot: [x, z, r], scale: [1, 0.8, 1] })
    // starý palác se strmou střechou a nižší křídlo
    add(g, box(1.9, 2.8, 1.8), st, [0.9, 2.5, -0.3]); windows(g, 1.6, 1.7, 2, 2, 0.62, 2.1, 0x3a6da0, 0.22); g.children.slice(-4).forEach((m) => { m.position.x += 0.9 }); add(g, gable(2.2, 1.9, 2), roof, [0.9, 3.9, -0.3])
    add(g, box(1.7, 1.7, 1.5), 0xf3e6c8, [2.6, 1.95, -0.3]); add(g, gable(1.8, 0.9, 1.9), roof, [2.6, 2.8, -0.3], { rot: [0, Math.PI / 2, 0] }); for (const x of [2.15, 2.65, 3.15]) { add(g, box(0.32, 0.5, 0.06), 0x3c3a38, [x, 2.2, 0.47]); add(g, cyl(0.16, 0.16, 0.06, 12), 0x3c3a38, [x, 2.45, 0.47], { rot: [Math.PI / 2, 0, 0] }) }
    // kamenný most přes příkop
    add(g, box(3, 0.34, 0.9), dk, [-1.5, 1.45, 0.5]); for (const x of [-2.8, -1.7, -0.6]) add(g, box(0.42, 1.4, 0.8), st, [x, 0.65, 0.5]); for (const z of [0.1, 0.9]) add(g, box(3, 0.26, 0.12), st, [-1.5, 1.75, z]); add(g, box(0.75, 1.15, 0.12), 0x5b3a1e, [0.35, 2.15, 0.64])
    // hrázděná stodola v předhradí
    const h = house(s, 0xfaf3e3, 0x8a4a3a, 2, 1.4, 1.6); h.position.set(-3.9, 0, -0.7)
    for (const x of [-0.95, -0.32, 0.32, 0.95]) add(h, box(0.1, 1.4, 0.05), 0x5b3a1e, [x, 0.7, 0.82]); for (const y of [0.06, 0.72, 1.36]) add(h, box(2, 0.1, 0.05), 0x5b3a1e, [0, y, 0.82]); for (const x of [-0.64, 0.64]) add(h, box(0.08, 0.85, 0.05), 0x5b3a1e, [x, 1.04, 0.82], { rot: [0, 0, x > 0 ? 0.7 : -0.7] }); g.add(h)
    return g
  },
  vlak(s) {
    const g = G(), k = 0x23804a, d = 0x1d2438, r = 0xcf2a27, o = { smooth: true }
    add(g, box(8.4, 0.16, 2.2), s === 'zima' ? 0xeaf3f8 : 0x9aa3a8, [0, 0.08, 0]); for (let i = 0; i < 13; i++) add(g, box(0.22, 0.1, 1.8), 0x6b4226, [-3.9 + i * 0.65, 0.2, 0]); for (const z of [-0.6, 0.6]) add(g, box(8.4, 0.12, 0.1), 0x7d868c, [0, 0.31, z])
    // parní lokomotiva
    add(g, box(3.9, 0.3, 1.3), r, [1.4, 1, 0]); add(g, cyl(0.72, 0.72, 2.5, 20), k, [2, 1.9, 0], { rot: [0, 0, Math.PI / 2], ...o }); add(g, cyl(0.76, 0.76, 0.2, 20), d, [3.3, 1.9, 0], { rot: [0, 0, Math.PI / 2], ...o }); for (const x of [1.3, 2.3]) add(g, cyl(0.745, 0.745, 0.1, 20), 0xe8b93a, [x, 1.9, 0], { rot: [0, 0, Math.PI / 2], ...o })
    add(g, box(1.3, 2, 1.5), k, [0.1, 2.1, 0]); add(g, box(1.7, 0.2, 1.8), s === 'zima' ? SNOW : d, [0.1, 3.2, 0]); add(g, box(0.7, 0.65, 1.56), 0xbfe0ee, [0.1, 2.5, 0])
    add(g, cyl(0.34, 0.2, 1.1, 14), d, [2.8, 3, 0], o); add(g, ball(0.32, 12, 9), 0xe8b93a, [1.8, 2.65, 0], o); add(g, ball(0.2, 12, 8), 0xfff3c4, [3.42, 2.35, 0], o); add(g, cone(0.6, 0.9, 4), r, [3.6, 0.75, 0], { rot: [0, Math.PI / 4, -0.5] })
    for (const [x, y, q] of [[2.9, 4, 0.42], [2.45, 4.6, 0.55], [1.75, 5.15, 0.66]] as const) add(g, ball(q, 14, 10), 0xffffff, [x, y, 0], o)
    const wheel = (x: number, q: number) => { for (const z of [-0.68, 0.68]) { add(g, cyl(q, q, 0.16, 20), d, [x, q + 0.36, z], { rot: [Math.PI / 2, 0, 0] }); add(g, cyl(q * 0.7, q * 0.7, 0.18, 20), r, [x, q + 0.36, z], { rot: [Math.PI / 2, 0, 0] }); add(g, cyl(q * 0.2, q * 0.2, 0.22, 10), 0xe8b93a, [x, q + 0.36, z], { rot: [Math.PI / 2, 0, 0] }) } }
    wheel(0.3, 0.5); wheel(1.5, 0.5); wheel(2.7, 0.38); wheel(-3.3, 0.36); wheel(-1.6, 0.36); add(g, box(1.5, 0.1, 0.08), 0xdfe5e8, [0.9, 0.86, 0.82])
    // vagon
    add(g, box(2.7, 1.5, 1.4), 0xb5452f, [-2.45, 1.85, 0]); add(g, box(2.9, 0.18, 1.6), s === 'zima' ? SNOW : 0x47545c, [-2.45, 2.7, 0]); for (const x of [-3.3, -2.45, -1.6]) add(g, box(0.52, 0.6, 1.46), 0xf5e7b8, [x, 2.05, 0]); add(g, box(2.72, 0.1, 1.44), 0xe8b93a, [-2.45, 1.45, 0])
    return g
  },
  pramen(s) {
    const g = G(), wood = 0x8a5e35, st = 0xb4bcc0, o = { smooth: true }
    // dřevěný altán nad pramenem
    add(g, cyl(2.5, 2.7, 0.3, 8), st, [0, 0.15, 0]); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (Math.PI / 4); add(g, cyl(0.12, 0.14, 2.9, 8), wood, [Math.cos(a) * 2.1, 1.7, Math.sin(a) * 2.1]) }
    add(g, cyl(2.4, 2.4, 0.22, 8), 0x9c6c3e, [0, 3.2, 0]); add(g, cone(2.85, 1.6, 8), s === 'zima' ? SNOW : 0x23804a, [0, 4.1, 0]); add(g, cyl(0.6, 0.7, 0.5, 8), 0xfaf3e3, [0, 4.95, 0]); add(g, cone(0.95, 0.75, 8), s === 'zima' ? SNOW : 0x23804a, [0, 5.55, 0]); add(g, ball(0.13, 10, 8), 0xe8b93a, [0, 6.02, 0], o)
    // kamenná mísa a tryskající voda
    add(g, cyl(1.05, 0.75, 0.8, 20), 0x949da3, [0, 0.7, 0], o); add(g, cyl(0.92, 0.92, 0.08, 20), 0x4f9fcf, [0, 1.1, 0], o); add(g, cyl(0.1, 0.16, 1.2, 10), 0x8fd0ee, [0, 1.7, 0], o); add(g, ball(0.26, 12, 9), 0xcdeefa, [0, 2.35, 0], o)
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; add(g, ball(0.13, 10, 8), 0x8fd0ee, [Math.cos(a) * 0.5, 2.05, Math.sin(a) * 0.5], o); add(g, ball(0.1, 10, 8), 0x8fd0ee, [Math.cos(a) * 0.72, 1.55, Math.sin(a) * 0.72], o) }
    // potůček a cedulka
    add(g, box(0.7, 0.08, 2.2), s === 'zima' ? 0xb9ddea : 0x4f9fcf, [0, 0.08, 3.2]); add(g, cyl(0.07, 0.08, 1.7, 6), wood, [3.3, 0.85, 0.8]); add(g, box(1.2, 0.8, 0.1), 0xf4b90a, [3.3, 1.8, 0.85]); add(g, ball(0.2, 14, 10), 0x1c5fa8, [3.3, 1.72, 0.92], { ...o, scale: [1, 1, 0.3] }); add(g, cone(0.17, 0.34, 12), 0x1c5fa8, [3.3, 1.97, 0.92], { ...o, scale: [1, 1, 0.3] })
    const t = tree(s, () => 0.4, 1.3); t.position.set(-3.6, 0, -0.8); g.add(t)
    return shrink(g, 0.84)
  },
  hradmic(s) {
    const g = G(), st = 0xd2c7b0, roof = s === 'zima' ? SNOW : 0xb5452f
    for (const [x, z, r] of [[0, 0, 2], [-1.7, 0.3, 1.3], [1.5, 0.2, 1.4], [0.6, 1.1, 1], [-0.7, 1.2, 0.9]] as const) add(g, rock(r), [0x9ea2a5, 0x8d9196][Math.round(r * 10) % 2]!, [x - 0.6, 0.25, z], { rot: [x, z, r], scale: [1, 0.75, 1] })
    // třípatrový hrad na žulové skále
    add(g, box(3.1, 3.1, 2), st, [-0.6, 2.8, -0.2]); windows(g, 2.7, 2.6, 4, 3, 0.83, 1.5, 0x3a6da0, 0.22); g.children.slice(-12).forEach((m) => { m.position.x -= 0.6 }); add(g, gable(2.3, 1.7, 3.3), roof, [-0.6, 4.35, -0.2], { rot: [0, Math.PI / 2, 0] })
    add(g, box(0.9, 1.5, 0.5), 0xbfb298, [-0.6, 2, 0.95]); add(g, cyl(0.45, 0.45, 0.5, 14), 0xbfb298, [-0.6, 2.75, 0.95], { rot: [Math.PI / 2, 0, 0] }); add(g, box(0.45, 0.8, 0.06), 0x5b3a1e, [-0.6, 1.75, 1.22])
    add(g, box(0.3, 0.8, 0.3), 0x9c5a44, [0.4, 5.6, -0.5])
    // velký fotbalový míč
    const b = G(); b.position.set(2.9, 1.15, 1.2); b.rotation.set(0.3, 0.2, 0.15); add(b, ball(1.15, 26, 18), 0xffffff, [0, 0, 0], { smooth: true })
    const p = new THREE.IcosahedronGeometry(1, 0).attributes.position!, seen = new Set<string>()
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), key = v.toArray().map((n) => n.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); const m = add(b, cyl(0.4, 0.4, 0.08, 5), 0x1d2438, [v.x * 1.12, v.y * 1.12, v.z * 1.12]); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v) }
    g.add(b)
    return shrink(g, 0.84)
  },
}
/** Měřítko pohoří na obzoru podle krajiny. */
export const HORIZON: Partial<Record<LandmarkId, number>> = { sklo: 11, tezni: 9, brana: 8, truba: 8, zirafa: 6, teplomer: 11, sova: 11, vysilac: 11, kaple: 11, stola: 10, bobr: 8, jelen: 8, viklan: 7, rychta: 7, zricenina: 7 }
