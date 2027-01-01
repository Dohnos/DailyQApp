import * as THREE from 'three'
import type { LandmarkId } from '../../shared/types.ts'
import type { Gear } from '../../shared/shop.ts'
import { STRAIGHT, type Walk } from '../../shared/route.ts'
import { add, bake, BASE, box, cone, cyl, height, outline, plant, R, rng, smooth, toon, type Season } from './kit.ts'
import { Pepik, type Mood } from './pepik.ts'
import { church, cloud, flowers, HORIZON, house, LANDMARKS, mountains, pine, tree } from './props.ts'

export const FONT = '"Signika Variable", "Trebuchet MS", sans-serif'
/** Dva tóny oblohy: vnější a kruh kolem slunce. */
export const SKY: Record<Season, [string, string]> = {
  zima: ['#7fb9da', '#cfe6f0'], jaro: ['#6cc0e6', '#cdebf2'], leto: ['#46a9df', '#bfe6f2'], podzim: ['#e9b96a', '#f8e3b4'],
}
/** Barvy směrovek: svět, Česko, kraj, obec, mapa. */
export const STOP_COLORS = [0x1c5fa8, 0xcf2a27, 0x23804a, 0xf4b90a, 0x8a5a2b]
/** Rozestup zastávek. 0 = cedule, 1–5 = otázky, 6 = cíl. */
const STEP = 0.4
export const FINISH = 6
const FOV = 34

function groundColors(season: Season): number[] {
  return {
    zima: [0xf4f9fc, 0xeaf3f8, 0xfafdfe, 0xe2edf4], jaro: [0x86c65a, 0x98d066, 0xf2d43c, 0x79bb52],
    leto: [0x79bb4c, 0x8cc758, 0xe9cb5b, 0x6cae45], podzim: [0xb0b04c, 0xc9a94a, 0x9c8a46, 0xa8b553],
  }[season]
}

/** Dnešní cesta: zákruty do stran a kopce. Měří se od cedule ve směru chůze, u cedule je vždy rovno. */
interface Trail { side: 1 | -1; wind(s: number): number; rise(s: number): number; ground(theta: number, z: number): number }
function trail({ side, seed }: Walk): Trail {
  if (!seed) return { side, wind: () => 0, rise: () => 0, ground: height }
  const r = rng(`cesta ${seed}`), sway = 1 + r() * 0.9, bends = (5 + r() * 2.6) * (r() > 0.5 ? 1 : -1), hill = 0.35 + r() * 0.5, waves = (4 + r() * 3) * (r() > 0.5 ? 1 : -1)
  const wind = (s: number) => smooth(0.2, 0.7, s) * sway * Math.sin((s - 0.2) * bends), rise = (s: number) => smooth(0.2, 0.7, s) * hill * Math.sin((s - 0.2) * waves)
  return { side, wind, rise, ground: (th, z) => height(th, z - wind(th * side)) + rise(th * side) }
}

function planet(season: Season, { side, wind, ground }: Trail) {
  const seg = 380, rows = 54, z0 = -24, z1 = 16.5
  const pos: number[] = [], col: number[] = []
  const pal = groundColors(season).map((c) => new THREE.Color(c))
  const path = new THREE.Color(season === 'zima' ? 0xd3dfe6 : 0xe3cfa0)
  // řady trojúhelníků kopírují cestu, aby měla v zákrutách hladký okraj
  const v = (i: number, j: number) => {
    const th = (i / seg) * Math.PI * 2, z = z0 + ((z1 - z0) * j) / rows + wind((th * R * side) / BASE), h = R + ground((th * R) / BASE, z), p = z / R
    return [h * Math.cos(p) * Math.sin(th), h * Math.cos(p) * Math.cos(th), h * Math.sin(p)]
  }
  // šev je na odvrácené straně planety, aby Pepík mohl jít na obě strany
  for (let i = -seg / 2; i < seg / 2; i++) for (let j = 0; j < rows; j++) {
    const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1)
    pos.push(...a, ...c, ...b, ...a, ...d, ...c)
    const z = z0 + ((z1 - z0) * (j + 0.5)) / rows
    // políčka jako patchwork české krajiny
    const field = Math.abs(Math.floor(i / 9 + Math.sin(j * 0.7) * 1.2) * 7 + Math.floor((z + 40) / 3.4) * 5) % pal.length
    const k = Math.abs(z + 0.05) < 0.85 ? path : pal[z > -3.5 ? 0 : field]!
    const shade = 1 + (((i * 13 + j * 7) % 5) - 2) * 0.007
    for (let n = 0; n < 6; n++) col.push(k.r * shade, k.g * shade, k.b * shade)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  const m = new THREE.Mesh(g, toon({ vertexColors: true }))
  m.receiveShadow = true
  return m
}

/** Rozdělí dlouhý název na řádky podle šířky cedule. */
export function signLines(name: string): string[] {
  const up = name.toLocaleUpperCase('cs')
  if (up.length <= 13) return [up]
  const words = up.split(' ')
  let best = [up], score = Infinity
  for (let i = 1; i < words.length; i++) {
    const l = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const s = Math.max(l[0]!.length, l[1]!.length)
    if (s < score) { score = s; best = l }
  }
  return best
}

function signTexture(name: string) {
  const W = 1024, H = 512, c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H)
  g.strokeStyle = '#1d2438'; g.lineWidth = 15
  g.beginPath(); g.roundRect(30, 30, W - 60, H - 60, 54); g.stroke()
  g.fillStyle = '#1d2438'; g.textAlign = 'center'; g.textBaseline = 'middle'
  const lines = signLines(name)
  g.font = `600 82px ${FONT}`
  g.letterSpacing = '6px'
  g.fillText('VÍTÁ VÁS', W / 2, lines.length > 1 ? 118 : 146)
  g.letterSpacing = '2px'
  let size = lines.length > 1 ? 140 : 210
  const fit = () => { g.font = `700 ${size}px ${FONT}`; return Math.max(...lines.map((l) => g.measureText(l).width)) }
  while (fit() > W - 130) size -= 4
  lines.forEach((l, i) => g.fillText(l, W / 2, lines.length > 1 ? 250 + i * size * 1.02 : 318))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function sign(name: string, season: Season) {
  const g = new THREE.Group(), w = 4.3, h = 2.15, y = 2.35
  for (const x of [-1.5, 1.5]) add(g, cyl(0.07, 0.07, 1.4, 10), 0x8d979d, [x, 0.68, -0.05], { smooth: true })
  const r = 0.26, s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  add(g, new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), 0xb9c1c6, [0, y, -0.08])
  const front = new THREE.ShapeGeometry(s, 8), p = front.attributes.position!, uv = front.attributes.uv!
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  add(g, front, new THREE.MeshBasicMaterial({ map: signTexture(name) }), [0, y, 0.005])
  if (season === 'zima') {
    for (const [x, k] of [[-1.5, 1], [-0.7, 1.25], [0.2, 1.1], [1, 1.35], [1.65, 0.9]] as const) add(g, new THREE.SphereGeometry(0.34, 14, 10), 0xf7fbfd, [x, y + h / 2 + 0.01, -0.04], { scale: [1.5 * k, 0.42 * k, 0.55], smooth: true })
  }
  return g
}

function signpost(color: number, season: Season, side: 1 | -1) {
  const g = new THREE.Group()
  add(g, cyl(0.07, 0.09, 2.5, 8), 0x8a5e35, [0, 1.25, 0])
  const s = new THREE.Shape([[-0.75, -0.24], [0.6, -0.24], [0.95, 0], [0.6, 0.24], [-0.75, 0.24]].map(([x, y]) => new THREE.Vector2(x! * side, y)))
  add(g, new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), color, [0.2 * side, 2.05, 0.06])
  add(g, box(1.05, 0.09, 0.02), 0xffffff, [0.08 * side, 2.05, 0.15])
  add(g, cone(0.16, 0.2, 6), season === 'zima' ? 0xffffff : 0x6b4226, [0, 2.6, 0])
  return g
}

const WALLS = [0xf3d98b, 0xe8a49a, 0xa9cfa0, 0xf6ecd8, 0xb9d3e8, 0xf0b27a]

export interface Frame { x: number; y: number; w: number; h: number }

export class World {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 140)
  private spin = new THREE.Group()
  private far = new THREE.Group()
  /** Obzor a mraky se točí s kamerou, aby za krajinou nikdy nekončily. */
  private back = new THREE.Group()
  private trail: Trail
  private yaw = 0
  private yawTo = 0
  private clouds: THREE.Object3D[] = []
  private pepik: Pepik
  private holder = new THREE.Group()
  private flakes?: THREE.Points
  private bits: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = []
  private angle = 0
  private goal = 0
  private turn = 0.3
  private look = new THREE.Vector3(1.75, 1.9, 0)
  private need = new THREE.Vector2(7, 6)
  private cam = { x: 1.75, y: 1.9, d: 20 }
  private frame: Frame = { x: 0, y: 0, w: 1, h: 1 }
  private pointer = new THREE.Vector2()
  private raf = 0
  private last = 0
  private first = true
  private asleep = false
  private arrived?: () => void
  private readonly season: Season
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  private readonly onMove = (e: PointerEvent) => this.pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
  private readonly onShow = () => { this.last = 0; if (!document.hidden && !this.asleep && !this.raf) this.raf = requestAnimationFrame(this.tick) }

  constructor(canvas: HTMLCanvasElement, season: Season, place: { id: string; name: string; landmark: LandmarkId }, gear: Gear = {}, readonly walk: Walk = STRAIGHT) {
    this.trail = trail(walk)
    const { side } = walk
    this.season = season
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.scene.fog = new THREE.Fog(SKY[season][1], 22, 74)

    this.scene.add(new THREE.HemisphereLight(0xffffff, season === 'zima' ? 0xc3d9e8 : 0xb7c98a, 2.1))
    const sun = new THREE.DirectionalLight(season === 'podzim' ? 0xffe2b8 : 0xfff4de, 2.3)
    sun.position.set(-9, R + 16, 12)
    sun.target.position.set(1, R, 0)
    sun.castShadow = true
    sun.shadow.mapSize.set(1536, 1536)
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -11, near: 1, far: 46 })
    sun.shadow.bias = -0.0006
    sun.shadow.normalBias = 0.04
    this.back.add(this.far)
    this.scene.add(sun, sun.target, this.spin, this.back)

    const r = rng(place.id)
    this.spin.add(planet(season, this.trail), this.village(r, place.landmark))
    const board = outline(sign(place.name, season))
    this.spin.add(this.put(board, 0.135, -1.7, -0.06 * side))
    board.rotateZ((0.135 * side * BASE) / R)
    const mark = outline(bake(LANDMARKS[place.landmark](season)), 'fine')
    // u cedule stojí na kopečku, aby vykukovala nad ní
    const mound = new THREE.Group()
    add(mound, cone(9, 4.6, 14), groundColors(season)[0]!, [0, -0.6, 0])
    this.spin.add(this.put(bake(mound), 0.09, -13, 0, -1.4), (() => { const m = this.put(mark, 0.09, -12.6, -0.05, 0.2); m.scale.setScalar(1.35); return m })())
    this.spin.add(this.put(mark.clone(), STEP * FINISH + 0.1, -5.2, -0.1, -0.1))
    STOP_COLORS.forEach((c, i) => this.spin.add(this.put(outline(bake(signpost(c, season, side))), STEP * (i + 1) + 0.085, -1.35, -0.12 * side)))

    const hills = bake(mountains(season, r, HORIZON[place.landmark] ?? 3.6))
    hills.position.set(0, R - 1.5, -40)
    this.far.add(hills)
    for (let i = 0; i < 6; i++) {
      const c = cloud()
      c.position.set(-20 + i * 8 + r() * 3, R + 10.5 + r() * 5, -24 - r() * 9)
      c.scale.setScalar(1 + r() * 0.9)
      this.clouds.push(c); this.back.add(c)
    }

    this.pepik = new Pepik(season, gear)
    this.holder.position.y = R
    this.holder.add(this.pepik.root)
    this.scene.add(this.holder)
    this.weather()

    addEventListener('pointermove', this.onMove, { passive: true })
    document.addEventListener('visibilitychange', this.onShow)
    this.raf = requestAnimationFrame(this.tick)
  }

  /** Postaví věc k dnešní cestě: `s` je vzdálenost od cedule ve směru chůze, `z` odstup od cesty. */
  private put<T extends THREE.Object3D>(o: T, s: number, z: number, turn = 0, lift = 0): T {
    return plant(o, s * this.trail.side, z + this.trail.wind(s), turn, lift, this.trail.ground)
  }

  private village(r: () => number, landmark: LandmarkId) {
    const g = new THREE.Group(), s = this.season
    const put = (o: THREE.Object3D, th: number, z: number, turn = r() * 6) => g.add(this.put(o, th, z, turn, -0.05))
    const free = (th: number, z: number, d: number) => {
      const x = th * BASE
      if (z > -15 && Math.abs(x - 2) < 6 + d) return false
      if (z > -8.5 && Math.abs(x - (STEP * FINISH + 0.1) * BASE) < 5.4 + d) return false
      return !(z > -4.6 && th > -0.08 && th < 0.26)
    }
    const homes = ['orloj', 'mrakodrap', 'vez', 'rozhledna'].includes(landmark) ? 26 : 15
    for (let i = 0; i < homes; i++) {
      const th = -0.75 + r() * 3.9, z = -4.4 - r() * 8
      if (free(th, z, 1)) put(house(s, WALLS[Math.floor(r() * WALLS.length)]!, r() > 0.4 ? 0xb5452f : 0x8a4a3a), th, z, (r() - 0.5) * 0.9)
    }
    put(church(s), 0.62, -8.5, -0.3)
    const woods = ['sklo', 'brana', 'tezni', 'truba', 'meznik', 'skalnivez', 'bobr', 'teplomer', 'vysilac', 'milir', 'viklan', 'zricenina', 'stola', 'jelen', 'sova', 'kaple'].includes(landmark) ? 0.8 : 0.35
    for (let i = 0; i < 130; i++) {
      const th = -0.9 + r() * 4.2, z = i % 5 ? -5 - r() * 12 : -2.9 - r() * 1.5
      if (free(th, z, 0)) put(r() < woods ? pine(s, 0.8 + r() * 0.6) : tree(s, r, 0.8 + r() * 0.5), th, z)
    }
    for (let i = 0; i < 70; i++) put(flowers(s, r), -0.5 + r() * 3.4, r() > 0.45 ? 1.2 + r() * 2.4 : -1.2 - r() * 1.4)
    for (let i = 0; i < 40; i++) {
      const p = new THREE.Group()
      add(p, cyl(0.05, 0.06, 0.7, 6), 0x8a5e35, [0, 0.35, 0]); add(p, box(1.05, 0.07, 0.05), 0x9c6c3e, [0.5 * this.trail.side, 0.5, 0])
      const th = 0.36 + i * 0.043
      if (i % 11 < 7) put(p, th, -2.5, 0)
    }
    return bake(g)
  }

  private weather() {
    if (this.calm || this.season === 'leto') return
    const n = this.season === 'zima' ? 260 : 60, p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 24; p[i * 3 + 1] = Math.random() * 13; p[i * 3 + 2] = Math.random() * 14 - 8 }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    const c = document.createElement('canvas'); c.width = c.height = 32
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 14, 0, 7); x.fill()
    const color = { zima: 0xffffff, jaro: 0xf9c3d2, podzim: 0xe08a2e, leto: 0xffffff }[this.season]
    this.flakes = new THREE.Points(g, new THREE.PointsMaterial({ color, size: this.season === 'zima' ? 0.12 : 0.16, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }))
    this.flakes.position.y = R - 1
    this.scene.add(this.flakes)
  }

  /** Volné místo obrazovky v px, do kterého se má vejít Pepík. */
  setFrame(f: Frame, view: 'domu' | 'cesta' | 'cil') {
    this.frame = f
    const v = { domu: [1.95, 3.1, 7, 7.4], cesta: [0.85, 1.75, 5.1, 4], cil: [1.2, 2.3, 6.4, 5] }[view]
    this.view(v[0]!, v[1]!, v[2]!, v[3]!, view === 'cesta' ? 1 : 0.45, view === 'cil' ? 5.5 : 1.35)
  }

  /** Záběr v metrech kolem Pepíka, x ve směru chůze. `lean` říká, jak moc se kamera natočí podle světové strany, `deep` jak daleko za cestou stojí to hlavní. */
  view(x: number, y: number, w: number, h: number, lean: number, deep = 1.35) {
    this.yawTo = -this.walk.side * this.walk.tilt * 0.5 * lean
    // věci za cestou se při natočení kamery posunou do strany, záběr jde s nimi
    this.look.set(x * this.walk.side + Math.sin(this.yawTo) * deep * 0.8, y, 0)
    this.need.set(w, h)
  }

  goTo(stop: number, animate = true): Promise<void> {
    this.goal = stop * STEP * this.walk.side
    this.arrived?.()
    if (!animate || this.calm || Math.abs(this.goal - this.angle) < 0.001) { this.angle = this.goal; return Promise.resolve() }
    this.pepik.set('walk')
    return new Promise((ok) => (this.arrived = ok))
  }

  mood(m: Mood) { this.pepik.set(m) }

  /** Když krajinu zakrývá jiná stránka, nekreslí se. */
  sleep(on: boolean) { this.asleep = on; this.onShow() }

  /** Převlékne Pepíka bez stavění celé krajiny znovu. */
  dress(gear: Gear) {
    this.holder.remove(this.pepik.root); this.pepik.dispose()
    this.pepik = new Pepik(this.season, gear)
    this.holder.add(this.pepik.root)
  }

  confetti() {
    if (this.calm) return
    const geo = new THREE.PlaneGeometry(0.16, 0.24), colors = [...STOP_COLORS.slice(0, 4), 0xffffff]
    for (let i = 0; i < 46; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % 5], side: THREE.DoubleSide }))
      m.position.set((Math.random() - 0.5) * 0.8, R + 2.4, 0.4)
      this.scene.add(m)
      this.bits.push({ m, life: 1.9, v: new THREE.Vector3((Math.random() - 0.5) * 7, 4 + Math.random() * 4.5, (Math.random() - 0.3) * 4) })
    }
  }

  private tick = (now: number) => {
    this.raf = 0
    if (document.hidden || this.asleep) return
    this.raf = requestAnimationFrame(this.tick)
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016)
    this.last = now
    this.step(dt)
  }

  private step(dt: number) {
    const gap = this.goal - this.angle, walking = Math.abs(gap) > 0.0015
    if (walking) {
      const v = Math.min(Math.max(0.26, Math.abs(gap) * 0.45), Math.max(0.05, Math.abs(gap) * 3))
      this.angle += Math.sign(gap) * Math.min(Math.abs(gap), v * dt)
    } else if (this.arrived) {
      this.angle = this.goal
      this.pepik.set('idle')
      const done = this.arrived; this.arrived = undefined; done()
    }
    const { side, wind, rise } = this.trail, s = this.angle * side, slope = (wind(s + 0.02) - wind(s - 0.02)) / (0.04 * BASE)
    this.turn += ((walking ? side * (1.2 - slope) : side * 0.32 + this.yaw) - this.turn) * Math.min(1, dt * 7)
    this.holder.position.set(0, R + rise(s), wind(s))
    this.pepik.root.rotation.y = this.turn
    this.spin.rotation.z = (this.angle * BASE) / R
    this.far.position.x = -this.angle * 3.4
    this.pepik.update(dt)
    for (const [i, c] of this.clouds.entries()) { c.position.x += dt * (0.1 + i * 0.02); if (c.position.x > 28) c.position.x = -28 }
    if (this.flakes) {
      const p = this.flakes.geometry.attributes.position as THREE.BufferAttribute
      const fall = this.season === 'zima' ? 0.8 : 0.55
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) - dt * fall * (0.7 + (i % 5) * 0.14)
        if (y < 0) y = 13
        p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(now(i, y)) * dt * 0.35)
      }
      p.needsUpdate = true
    }
    this.bits = this.bits.filter((b) => {
      b.life -= dt; b.v.y -= dt * 9; b.v.multiplyScalar(1 - dt * 0.9)
      b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 7; b.m.rotation.y += dt * 5
      if (b.life > 0) return true
      this.scene.remove(b.m); (b.m.material as THREE.Material).dispose(); return false
    })
    this.aim(dt)
    this.renderer.render(this.scene, this.camera)
  }

  private aim(dt: number) {
    const W = innerWidth, H = innerHeight, f = this.frame
    const size = this.renderer.getSize(new THREE.Vector2())
    if (size.x !== W || size.y !== H) this.renderer.setSize(W, H, false)
    const tan = 2 * Math.tan((FOV * Math.PI) / 360)
    const d = (Math.max(this.need.x / f.w, this.need.y / f.h) * H) / tan
    const k = this.first || this.calm ? 1 : 1 - Math.exp(-dt * 3.4)
    this.cam.x += (this.look.x - this.cam.x) * k
    this.cam.y += (this.look.y - this.cam.y) * k
    this.cam.d += (d - this.cam.d) * k
    const ox = W / 2 - (f.x + f.w / 2), oy = H / 2 - (f.y + f.h / 2)
    this.camera.aspect = W / H
    const v = this.camera.view
    const cx = v && !this.first ? v.offsetX + (ox - v.offsetX) * k : ox, cy = v && !this.first ? v.offsetY + (oy - v.offsetY) * k : oy
    this.camera.setViewOffset(W, H, cx, cy, W, H)
    this.yaw += (this.yawTo - this.yaw) * k
    this.back.rotation.y = this.yaw
    const px = this.calm ? 0 : this.pointer.x * 0.5, sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), { x, y, d: far } = this.cam, foot = this.holder.position
    const tx = x * cos, tz = foot.z - x * sin
    this.camera.position.set(tx + px * cos + far * sin, foot.y + y + far * 0.1, tz - px * sin + far * cos)
    this.camera.lookAt(tx, foot.y + y, tz)
    this.first = false
  }

  /** Obrázek dominanty na štítek. */
  portrait(landmark: LandmarkId, bare = false, size = 420): HTMLCanvasElement {
    const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 80)
    s.add(new THREE.HemisphereLight(0xffffff, 0xb7c98a, 2.2))
    const l = new THREE.DirectionalLight(0xfff4de, 2.4); l.position.set(-6, 10, 9); s.add(l)
    const o = outline(bake(LANDMARKS[landmark]('leto')), 'fine')
    s.add(o)
    if (!bare) add(s, cyl(16, 16, 0.2, 40), 0x86c65a, [0, -0.1, -6])
    const b = new THREE.Box3().setFromObject(o), h = Math.min(6.6, b.max.y)
    cam.position.set(1.6, h * 0.62, 16.5); cam.lookAt(0.1, h * 0.46, 0)
    const old = this.renderer.getSize(new THREE.Vector2()), pr = this.renderer.getPixelRatio()
    this.renderer.setPixelRatio(1); this.renderer.setSize(size, size, false)
    this.renderer.render(s, cam)
    const c = document.createElement('canvas'); c.width = c.height = size
    c.getContext('2d')!.drawImage(this.renderer.domElement, 0, 0)
    this.renderer.setPixelRatio(pr); this.renderer.setSize(old.x, old.y, false)
    return c
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    removeEventListener('pointermove', this.onMove)
    document.removeEventListener('visibilitychange', this.onShow)
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose() })
    this.renderer.dispose()
  }
}

const now = (i: number, y: number) => y * 1.3 + i
