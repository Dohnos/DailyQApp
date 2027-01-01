import '@fontsource-variable/signika'
import '@fontsource/sansita/800.css'
import '@fontsource-variable/sansita-swashed'
import '../src/styles.css'
import './film.css'
import type * as THREE from 'three'
import type { Walk } from '../shared/route.ts'
import type { Gear } from '../shared/shop.ts'
import type { LandmarkId, Scope } from '../shared/types.ts'
import { setPortraitSource } from '../src/scene/badge.ts'
import type { Season } from '../src/scene/kit.ts'
import type { Mood } from '../src/scene/pepik.ts'
import { SKY, World, type Frame } from '../src/scene/World.ts'
import type { Line, Scene } from './scenar.ts'

/** Časový plán od vyrob.ts: kdy která věta začíná a končí a jak je hlas v každém snímku silný (pohyb pusy). */
export interface Plan { /** Den cesty, ke kterému video patří, a jeho obec. */ date: string; town: string; place: string; season: Season; walk: Walk; total: number; lines: (Line & { from: number; to: number })[]; mouth: number[] }
/** Kamera a krok světa se tu řídí po snímcích, ne podle hodin. */
interface Rig { step(dt: number): void; frame: Frame; first: boolean; turn: number; arrived?: () => void; pepik: { update(dt: number): void; mouth: THREE.Object3D; head: THREE.Object3D }; renderer: THREE.WebGLRenderer }

const FPS = 30
const seeded = (seed: number) => () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x80000000 }
// každý pracovník počítá stejný film, proto musí být i náhoda stejná
Math.random = seeded(7)

export const plan = (window as unknown as { PLAN: Plan }).PLAN
const { lines, season } = plan
export const said = (s: Scene) => lines.find((l) => l.scene === s)!
export const at = (s: Scene) => said(s).from
export const $ = (s: string) => document.querySelector<HTMLElement>(s)!
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const COLOR: Record<Scope, string> = { svet: '#1c5fa8', cesko: '#cf2a27', kraj: '#23804a', obec: '#f4b90a', mapa: '' }
export const mark = (s: Scope, size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 26 26"><rect x="1" y="1" width="24" height="24" fill="#fff" stroke="#1d2438" stroke-width="2"/>${s === 'mapa' ? '<path d="M13 6l7 13H6z" fill="#8a5a2b"/>' : `<rect x="2" y="9" width="22" height="8" fill="${COLOR[s]}"/>`}</svg>`

/** Postaví svět, naučí Pepíka mluvit a vrátí ovládání kamery. */
export async function studio(place: { id: string; name: string; landmark: LandmarkId }) {
  const root = document.documentElement.style
  root.setProperty('--sky1', SKY[season][0]); root.setProperty('--sky2', SKY[season][1])
  root.setProperty('--ground', { zima: '#fafdfe', jaro: '#86c65a', leto: '#79bb4c', podzim: '#b0b04c' }[season])
  await Promise.all(['600 40px "Signika Variable"', '700 40px "Signika Variable"', '800 40px "Sansita"', '800 40px "Sansita Swashed Variable"'].map((f) => document.fonts.load(f, 'VÍTÁ VÁS ŘĚŠ český')))
  const world = new World(document.getElementById('svet') as HTMLCanvasElement, season, place, {}, plan.walk), rig = world as unknown as Rig
  world.sleep(true)
  setPortraitSource((l, bare) => world.portrait(l, bare))
  const render = rig.renderer.render.bind(rig.renderer), skip = () => {}
  let voice = 0, mouth = 0, next = 0, done = 0
  /** Převlečený Pepík je nová postavička, mluvit se musí naučit znovu. */
  const talk = () => {
    const p = rig.pepik, move = p.update.bind(p)
    p.update = (dt) => { move(dt); mouth += (voice - mouth) * 0.6; p.mouth.scale.set(1.15 + mouth * 0.25, 1 + mouth * 1.05, 1.1); p.head.rotation.x -= mouth * 0.05 }
  }
  talk()
  const stand = (stop: number) => { void world.goTo(stop, false); rig.arrived = undefined }
  return {
    world, stand,
    view: (x: number, y: number, w: number, h: number, frame: Frame, snap = false, lean = 0.45) => { world.view(x, y, w, h, lean); rig.frame = frame; if (snap) rig.first = true },
    walk: (from: number, to: number) => { stand(from); rig.turn = 1.2 * plan.walk.side; void world.goTo(to) },
    mood: (m: Mood) => world.mood(m),
    dress: (gear: Gear, then: Mood) => { world.dress(gear); talk(); world.mood(then) },
    /** Spustí film: události v čase, místa střihu, konec hlavičky a kreslení karet. */
    roll(events: [number, () => void][], cuts: number[], end: number, draw: (t: number) => void, sizes: string[]) {
      events.sort((a, b) => a[0] - b[0])
      /** Posune film na daný snímek. Přeskočené snímky se jen spočítají, nekreslí. */
      const show = (frame: number) => {
        for (; done <= frame; done++) {
          while (next < events.length && events[next]![0] <= done / FPS) events[next++]![1]()
          voice = plan.mouth[done] ?? 0
          rig.renderer.render = done === frame ? render : skip
          rig.step(1 / FPS)
        }
        const t = frame / FPS, line = lines[lines.findLastIndex((l) => t >= l.from - 0.08)], cap = line?.cap && t < line.to + 0.3 ? line.cap : '', text = $('.cap b')
        $('.cap').style.visibility = cap ? 'visible' : 'hidden'
        if (cap) { text.textContent = cap; text.className = cap.length > 48 ? 'long' : '' }
        $('.top').style.visibility = t < end ? 'visible' : 'hidden'
        draw(t)
        const cut = cuts.find((c) => Math.abs(t - c) < 0.34), wipe = $('.wipe')
        wipe.style.visibility = cut === undefined ? 'hidden' : 'visible'
        if (cut !== undefined) wipe.style.transform = `translateX(${-100 + ((t - cut + 0.34) / 0.68) * 156}%) skewX(-12deg)`
      }
      Object.assign(window, { show, sizes: () => sizes.map((s) => [s, Math.round($(s).getBoundingClientRect().bottom)]), ready: true })
    },
  }
}
/** Karta naskočí v čase `from` a zmizí v čase `to`. */
export const pop = (e: HTMLElement, t: number, from: number, to = Infinity) => {
  const on = t >= from && t < to, p = Math.min(1, (t - from) / 0.28)
  e.style.visibility = on ? 'visible' : 'hidden'
  e.style.transform = on ? `scale(${1 + Math.sin(p * Math.PI) * 0.07 - (1 - p) ** 3 * 0.5})` : ''
}
