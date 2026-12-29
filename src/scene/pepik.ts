import * as THREE from 'three'
import { add, ball, box, cone, cyl, type Season } from './kit.ts'

const SKIN = 0xf2b48c

function plaid() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = '#d9362e'; g.fillRect(0, 0, 64, 64)
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32)
  g.fillStyle = 'rgba(90,10,10,.5)'; g.fillRect(47, 0, 3, 64); g.fillRect(0, 47, 64, 3)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(5, 3)
  t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshLambertMaterial({ map: t })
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

  constructor(season: Season) {
    const cold = season === 'zima'
    const s = { smooth: true }
    const shirt = plaid()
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

    // batoh s karimatkou
    const pack = new THREE.Group()
    pack.position.set(0, 1.28, -0.52)
    add(pack, ball(0.4, 20, 14), 0x3f7a4a, [0, 0, 0], { ...s, scale: [1, 1.15, 0.72] })
    add(pack, ball(0.24, 16, 12), 0x336640, [0, -0.14, -0.22], { ...s, scale: [1.1, 0.85, 0.6] })
    add(pack, cyl(0.13, 0.13, 0.9, 16), 0x3b74b8, [0, 0.5, 0], { ...s, rot: [0, 0, Math.PI / 2] })
    for (const x of [-0.28, 0.28]) add(pack, cyl(0.137, 0.137, 0.05, 16), 0x5b3a1e, [x, 0.5, 0], { ...s, rot: [0, 0, Math.PI / 2] })
    this.body.add(pack)
    for (const x of [-0.27, 0.27]) add(this.body, new THREE.TorusGeometry(0.4, 0.045, 8, 20, Math.PI), 0x2e5c39, [x, 1.3, -0.02], { ...s, rot: [0, Math.PI / 2, 0], scale: [1.12, 1.12, 1] })

    for (const [arm, side] of [[this.armL, 1], [this.armR, -1]] as const) {
      arm.position.set(0.5 * side, 1.5, 0.04)
      add(arm, new THREE.CapsuleGeometry(0.13, 0.28, 6, 14), shirt, [0.05 * side, -0.2, 0], { rot: [0, 0, 0.22 * side] })
      add(arm, new THREE.CapsuleGeometry(0.09, 0.18, 6, 12), cold ? shirt : SKIN, [0.11 * side, -0.46, 0.03], { ...s, rot: [-0.2, 0, 0.12 * side] })
      add(arm, ball(0.13), cold ? 0xe0b12e : SKIN, [0.14 * side, -0.64, 0.07], s)
    }
    // hůl s prvními štítky
    const stick = new THREE.Group()
    stick.position.set(-0.15, -0.64, 0.14)
    add(stick, cyl(0.04, 0.032, 2.05, 10), 0x9a6a3a, [0, 0.12, 0], s)
    add(stick, new THREE.TorusGeometry(0.11, 0.038, 8, 16, Math.PI * 1.15), 0x9a6a3a, [-0.0, 1.14, 0.1], { ...s, rot: [0, Math.PI / 2, 0] })
    add(stick, cone(0.03, 0.1, 8), 0x9aa3ab, [0, -0.93, 0], { ...s, rot: [Math.PI, 0, 0] })
    for (const [y, c] of [[0.78, 0xe8b93a], [0.62, 0xc9d2d8], [0.46, 0xd08a4a]] as const) add(stick, cyl(0.05, 0.05, 0.1, 10), c, [0, y, 0.004], s)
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

    if (cold) {
      add(h, new THREE.SphereGeometry(0.53, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0xc92a23, [0, 0.36, -0.02], s)
      add(h, new THREE.TorusGeometry(0.5, 0.09, 10, 28), 0xffffff, [0, 0.42, -0.02], { ...s, rot: [Math.PI / 2, 0, 0] })
      add(h, ball(0.15, 14, 10), 0xffffff, [0, 0.95, -0.02], s)
      add(this.body, new THREE.TorusGeometry(0.33, 0.115, 10, 24), 0x2f8f46, [0, 1.74, 0.02], { ...s, rot: [Math.PI / 2 - 0.1, 0, 0] })
      add(this.body, box(0.2, 0.5, 0.08), 0x2f8f46, [0.17, 1.46, 0.45], { ...s, rot: [-0.12, 0, 0.12] })
    } else {
      add(h, cyl(0.74, 0.76, 0.05, 30), 0x3c6b3f, [0, 0.52, -0.03], { ...s, rot: [-0.09, 0, 0.04] })
      add(h, cyl(0.36, 0.5, 0.36, 26), 0x3c6b3f, [0, 0.7, -0.05], { ...s, rot: [-0.09, 0, 0.04] })
      add(h, cyl(0.475, 0.51, 0.1, 26), 0x7a2a22, [0, 0.58, -0.035], { ...s, rot: [-0.09, 0, 0.04] })
      add(h, cone(0.07, 0.5, 6), 0xf3efe4, [0.44, 0.86, -0.06], { ...s, rot: [0.25, 0, -0.35], scale: [1, 1, 0.4] })
    }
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
  }
}
