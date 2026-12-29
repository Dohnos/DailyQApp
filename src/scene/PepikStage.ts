import * as THREE from 'three'
import type { Gear, Slot } from '../../shared/shop.ts'
import { add, cyl, outline, type Season } from './kit.ts'
import { MATES, Pepik } from './pepik.ts'

const light = (s: THREE.Scene) => {
  s.add(new THREE.HemisphereLight(0xffffff, 0xd8cfae, 1.9))
  const l = new THREE.DirectionalLight(0xfff4de, 2.2); l.position.set(-4, 6, 7); s.add(l)
}
type View = [yaw: number, x: number, y: number, size: number]
const VIEWS: Record<Slot | 'tvar' | 'cely', View> = {
  tvar: [0.3, 0, 2.28, 1.75], cely: [0.3, 0.1, 1.55, 3.5], hlava: [0.35, 0, 2.5, 1.75], kosile: [0.3, 0, 1.3, 1.5], krk: [0.25, 0, 1.42, 1.3], zada: [2.5, 0, 1.45, 2.1], hul: [0.5, -0.5, 1.1, 2.6], partak: [0.65, 0, 0.66, 1.75],
}

/** Postavička na podstavci v profilu a v obchodě. Otáčí se tažením. */
export class PepikStage {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60)
  private turn = new THREE.Group()
  private pepik?: Pepik
  private view: View = VIEWS.cely
  private yaw = 0.3
  private at = new THREE.Vector3(0.1, 1.55, 3.9)
  private drag = 0
  private raf = 0
  private last = 0
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(private canvas: HTMLCanvasElement, private season: Season) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    light(this.scene)
    const base = new THREE.Group()
    add(base, cyl(1.55, 1.65, 0.3, 40), 0x8a5a2b, [0.2, -0.15, 0.2], { smooth: true }); add(base, cyl(1.5, 1.5, 0.02, 40), 0xe3bd84, [0.2, 0.01, 0.2], { smooth: true })
    for (const r of [0.5, 0.95, 1.25]) add(base, new THREE.TorusGeometry(r, 0.012, 6, 48), 0xb98850, [0.2, 0.02, 0.2], { rot: [Math.PI / 2, 0, 0], smooth: true })
    this.turn.add(outline(base)); this.scene.add(this.turn)
    canvas.addEventListener('pointerdown', this.down); canvas.addEventListener('pointermove', this.move)
    this.raf = requestAnimationFrame(this.tick)
  }

  wear(gear: Gear, joy = false) {
    if (this.pepik) { this.turn.remove(this.pepik.root); this.pepik.dispose() }
    this.pepik = new Pepik(this.season, gear)
    this.turn.add(this.pepik.root)
    if (joy) this.pepik.set('joy')
  }
  cheer() { this.pepik?.set('joy') }
  /** Natočí Pepíka tak, aby byla vybraná věc vidět. */
  look(slot?: Slot) { this.yaw = slot === 'zada' ? 2.6 : slot === 'hul' ? 0.5 : 0.3 }

  private down = (e: PointerEvent) => { this.drag = e.clientX; this.canvas.setPointerCapture(e.pointerId) }
  private move = (e: PointerEvent) => { if (this.canvas.hasPointerCapture(e.pointerId)) { this.yaw += (e.clientX - this.drag) * 0.012; this.drag = e.clientX } }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick)
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016); this.last = now
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    const s = this.renderer.getSize(new THREE.Vector2())
    if (s.x !== w || s.y !== h) { this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix() }
    this.pepik?.update(dt)
    this.turn.rotation.y += (this.yaw - this.turn.rotation.y) * (this.calm ? 1 : Math.min(1, dt * 7))
    const d = (Math.max(this.view[3], (3.6 * h) / w) * 1.02) / 2 / Math.tan((24 * Math.PI) / 360) + 1
    this.camera.position.set(this.at.x, this.at.y + 0.9, d); this.camera.lookAt(this.at.x, this.at.y - 0.12, 0)
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this.raf); this.canvas.removeEventListener('pointerdown', this.down); this.canvas.removeEventListener('pointermove', this.move)
    this.pepik?.dispose(); this.renderer.dispose()
  }
}

let shared: THREE.WebGLRenderer | null = null
const cache = new Map<string, HTMLCanvasElement>()
/** Malý obrázek Pepíka nebo věci z obchodu. Kreslí se jedním společným plátnem a pamatuje se. */
export function snapshot(gear: Gear, season: Season, view: Slot | 'tvar' | 'cely', size = 200): HTMLCanvasElement | null {
  const key = JSON.stringify([gear, season, view, size]), known = cache.get(key)
  if (known) return known
  try {
    shared ??= new THREE.WebGLRenderer({ antialias: true, alpha: true })
    shared.setPixelRatio(1); shared.setSize(size, size, false)
    const s = new THREE.Scene(); light(s)
    const v = VIEWS[view], cam = new THREE.PerspectiveCamera(20, 1, 0.1, 40), holder = new THREE.Group()
    let p: Pepik | null = null
    if (view === 'partak') holder.add(outline(MATES[gear.partak!]!())); else { p = new Pepik(season, gear, true); for (let i = 0; i < 12; i++) p.update(0.05); holder.add(p.root) }
    holder.rotation.y = v[0]; s.add(holder)
    const d = v[3] / 2 / Math.tan((20 * Math.PI) / 360)
    cam.position.set(v[1], v[2] + 0.25, d + 0.4); cam.lookAt(v[1], v[2], 0)
    shared.render(s, cam)
    const c = document.createElement('canvas'); c.width = c.height = size
    c.getContext('2d')!.drawImage(shared.domElement, 0, 0)
    p?.dispose(); cache.set(key, c)
    return c
  } catch { return null }
}
