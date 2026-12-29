import * as THREE from 'three'
import type { DayResult } from '../../shared/types.ts'
import { tierOf } from '../../shared/scoring.ts'
import { drawBadge } from './badge.ts'
import { add, cone, cyl, outline, rng } from './kit.ts'

const LEN = 9.4
const SLOTS = 31

/** Turistická hůl se štítky. Otáčí se tažením do stran. */
export class StickScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60)
  private stick = new THREE.Group()
  private badges = new THREE.Group()
  private raf = 0
  private speed = 0.25
  private drag: { x: number } | null = null
  private last = 0
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c2a0, 2.3))
    const l = new THREE.DirectionalLight(0xffffff, 2.2); l.position.set(-4, 5, 8); this.scene.add(l)
    const s = { smooth: true }
    // dřevo s jemnými suky
    const wood = cyl(0.27, 0.23, LEN, 26); wood.computeVertexNormals()
    add(this.stick, wood, 0xa8733e, [0, 0, 0], s)
    const r = rng('hul')
    for (let i = 0; i < 9; i++) { const a = r() * 6.3; add(this.stick, new THREE.SphereGeometry(0.07, 10, 8), 0x8a5a2b, [Math.cos(a) * 0.205, -4 + i * 0.95, Math.sin(a) * 0.205], { ...s, scale: [1, 1.6, 1] }) }
    add(this.stick, new THREE.TorusGeometry(0.72, 0.265, 16, 34, Math.PI * 1.08), 0xa8733e, [0.72, LEN / 2, 0], s)
    add(this.stick, new THREE.SphereGeometry(0.265, 16, 12), 0xa8733e, [1.44, LEN / 2, 0], s)
    add(this.stick, cone(0.22, 0.7, 18), 0x9aa3ab, [0, -LEN / 2 - 0.3, 0], { ...s, rot: [Math.PI, 0, 0] })
    add(this.stick, cyl(0.255, 0.245, 0.3, 24), 0x7d868c, [0, -LEN / 2 + 0.1, 0], s)
    outline(this.stick)
    this.stick.add(this.badges)
    this.scene.add(this.stick)
    canvas.addEventListener('pointerdown', this.down)
    addEventListener('pointermove', this.move)
    addEventListener('pointerup', this.up)
    addEventListener('pointercancel', this.up)
    this.raf = requestAnimationFrame(this.tick)
  }

  show(results: DayResult[]) {
    for (const b of this.badges.children) { const m = b as THREE.Mesh; m.geometry.dispose(); const x = m.material as THREE.MeshBasicMaterial; x.map?.dispose(); x.dispose() }
    this.badges.clear()
    const few = results.length <= 6
    const w = few ? 1.55 : 1.05, h = w * 1.2, rad = 0.31
    results.forEach((res) => {
      const slot = few ? results.indexOf(res) : +res.date.slice(8) - 1
      const c = document.createElement('canvas')
      drawBadge(c, res.place.name, res.place.landmark, tierOf(res.total))
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
      // prohnutý plíšek
      const g = new THREE.PlaneGeometry(w, h, 12, 1), p = g.attributes.position!
      for (let i = 0; i < p.count; i++) { const a = p.getX(i) / 0.9; p.setXYZ(i, Math.sin(a) * 0.9, p.getY(i), Math.cos(a) * 0.9 - 0.9 + rad) }
      g.computeVertexNormals()
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }))
      const pivot = few ? [0, 0.42, -0.42][slot % 3]! : ((slot % 3) * Math.PI * 2) / 3
      m.position.y = few ? LEN / 2 - 1.15 - slot * 1.34 : LEN / 2 - 1.1 - slot * ((LEN - 2.2) / SLOTS)
      m.rotation.y = pivot
      this.badges.add(m)
    })
    this.stick.rotation.y = 0
    this.speed = 0.25
  }

  private down = (e: PointerEvent) => { this.drag = { x: e.clientX } }
  private move = (e: PointerEvent) => { if (this.drag) { this.speed = (e.clientX - this.drag.x) * 0.4; this.stick.rotation.y += (e.clientX - this.drag.x) * 0.012; this.drag.x = e.clientX } }
  private up = () => { this.drag = null }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick)
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016); this.last = now
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    const s = this.renderer.getSize(new THREE.Vector2())
    if (s.x !== w || s.y !== h) { this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix() }
    if (!this.drag) {
      this.speed *= 1 - Math.min(1, dt * 2)
      this.stick.rotation.y += this.speed * dt
      if (!this.calm && Math.abs(this.speed) < 0.05) this.stick.rotation.y += (Math.sin(now / 1900) * 0.5 - (((this.stick.rotation.y + Math.PI) % (2 * Math.PI)) - Math.PI)) * dt * 0.7
    }
    // celá hůl i s ohbím se musí vejít na výšku
    const d = Math.max((LEN + 2.9) / 2, ((2.9 / 2) * h) / w) / Math.tan((28 * Math.PI) / 360)
    this.camera.position.set(0, 0.35, d); this.camera.lookAt(0, 0.35, 0)
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    this.canvas.removeEventListener('pointerdown', this.down)
    removeEventListener('pointermove', this.move); removeEventListener('pointerup', this.up); removeEventListener('pointercancel', this.up)
    this.show([])
    this.renderer.dispose()
  }
}
