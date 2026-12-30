import '@fontsource-variable/signika'
import '@fontsource/sansita/800.css'
import '@fontsource-variable/sansita-swashed'
import '../src/styles.css'
import type * as THREE from 'three'
import type { Walk } from '../shared/route.ts'
import { PLACES } from '../shared/places.ts'
import type { Scope } from '../shared/types.ts'
import { drawBadge, setPortraitSource } from '../src/scene/badge.ts'
import type { Season } from '../src/scene/kit.ts'
import type { Mood } from '../src/scene/pepik.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH, SKY, World, type Frame } from '../src/scene/World.ts'
import { WEB, type Line, type Scene } from './scenar.ts'

/** Časový plán od vyrob.ts: kdy která věta začíná a končí a jak je hlas v každém snímku silný (pohyb pusy). */
export interface Plan { place: string; season: Season; walk: Walk; total: number; lines: (Line & { from: number; to: number })[]; mouth: number[] }
/** Kamera a krok světa se tu řídí po snímcích, ne podle hodin. */
interface Rig { step(dt: number): void; frame: Frame; first: boolean; angle: number; goal: number; turn: number; arrived?: () => void; pepik: { update(dt: number): void; mouth: THREE.Object3D; head: THREE.Object3D }; renderer: THREE.WebGLRenderer }

const FPS = 30
const seeded = (seed: number) => () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x80000000 }
// každý pracovník počítá stejný film, proto musí být i náhoda stejná
Math.random = seeded(7)

const plan = (window as unknown as { PLAN: Plan }).PLAN
const place = PLACES.find((p) => p.id === plan.place)!, { lines, season } = plan
const at = (s: Scene) => lines.find((l) => l.scene === s)!.from
const $ = (s: string) => document.querySelector<HTMLElement>(s)!
const root = document.documentElement.style
root.setProperty('--sky1', SKY[season][0]); root.setProperty('--sky2', SKY[season][1])
root.setProperty('--ground', { zima: '#fafdfe', jaro: '#86c65a', leto: '#79bb4c', podzim: '#b0b04c' }[season])
await Promise.all(['600 40px "Signika Variable"', '700 40px "Signika Variable"', '800 40px "Sansita"', '800 40px "Sansita Swashed Variable"'].map((f) => document.fonts.load(f, 'VÍTÁ VÁS ŘĚŠ český')))

const world = new World(document.getElementById('svet') as HTMLCanvasElement, season, place, {}, plan.walk)
world.sleep(true)
const rig = world as unknown as Rig
setPortraitSource((l, bare) => world.portrait(l, bare))

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const COLOR: Record<Scope, string> = { svet: '#1c5fa8', cesko: '#cf2a27', kraj: '#23804a', obec: '#f4b90a', mapa: '' }
const mark = (s: Scope, size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 26 26"><rect x="1" y="1" width="24" height="24" fill="#fff" stroke="#1d2438" stroke-width="2"/>${s === 'mapa' ? '<path d="M13 6l7 13H6z" fill="#8a5a2b"/>' : `<rect x="2" y="9" width="22" height="8" fill="${COLOR[s]}"/>`}</svg>`
const [ab, write, choice, slider] = place.questions
const teasers: [Scope, string][] = [['cesko', write.text], ['kraj', choice.text], ['obec', slider.text], ['mapa', `Kde leží ${place.name}? Zapíchni hůl do mapy.`]]
$('#o').innerHTML = `<div class="top"><span>Český</span> Pepík</div><div class="cap"><b></b></div>
<div class="card svet"><p class="tag">${mark('svet', 34)}<b>Ze světa</b></p><h1>${esc(ab.text)}</h1><div class="arrows"><div class="arrow left"><b>A</b>${esc(ab.options[0]!)}</div><div class="arrow right"><b>B</b>${esc(ab.options[1]!)}</div></div></div>
<div class="write2">Napiš do komentáře A, nebo B</div>
<ul class="more">${teasers.map(([s, t]) => `<li>${mark(s, 46)}<span>${esc(t)}</span></li>`).join('')}</ul>
<ul class="join3"><li><div><canvas class="face" width="360" height="360"></canvas></div><b>Registruj se</b></li><li><div><canvas class="bdg" width="600" height="720"></canvas></div><b>Sbírej štítky</b></li><li><div><p class="steps3"><i>2</i><i>1</i><i>3</i></p></div><b>Ukaž se v žebříčku</b></li></ul>
<div class="logo"><span>Český</span><br>Pepík</div><div class="slogan">Hraj s námi!</div><div class="go web">${WEB}</div><div class="wipe"></div>`
drawBadge(document.querySelector<HTMLCanvasElement>('.bdg')!, place.name, place.landmark, 'zlato')
const face = snapshot({}, season, 'tvar', 360)
if (face) document.querySelector<HTMLCanvasElement>('.face')!.getContext('2d')!.drawImage(face, 0, 0)
// otázka na dva řádky potřebuje nižší směrovky, jinak by výzva spadla pod ovládání Instagramu
if ($('.card').offsetHeight > 330) $('.card').classList.add('tall')
$('.write2').style.top = `${$('.card').getBoundingClientRect().bottom + 14}px`

const move = rig.pepik.update.bind(rig.pepik)
let voice = 0, mouth = 0
rig.pepik.update = (dt) => { move(dt); mouth += (voice - mouth) * 0.6; rig.pepik.mouth.scale.set(1.15 + mouth * 0.25, 1 + mouth * 1.05, 1.1); rig.pepik.head.rotation.x -= mouth * 0.05 }
const view = (x: number, y: number, w: number, h: number, frame: Frame, snap = false, lean = 0.45) => { world.view(x, y, w, h, lean); rig.frame = frame; if (snap) rig.first = true }
const stand = (stop: number) => { void world.goTo(stop, false); rig.arrived = undefined }
const mood = (m: Mood) => world.mood(m)
const FULL = { x: 0, y: 170, w: 540, h: 510 }, HIGH = { x: 0, y: 168, w: 540, h: 208 }

const walk = at('cesta') - 0.2, more = at('dalsi') - 0.3, join = at('ucet') - 0.25, end = at('konec') - 0.25, cuts = [walk, more, join, end]
const walkEnd = lines.filter((l) => l.scene === 'cesta').at(-1)!.to
const joinLine = lines.find((l) => l.scene === 'ucet')!, third = (joinLine.to - joinLine.from) / 3
const events: [number, () => void][] = [
  [0, () => { stand(0); view(0.05, 1.95, 2.5, 2.6, FULL, true) }],
  [at('cedule') - 0.15, () => { view(1.95, 2.6, 6.4, 7, FULL); mood('wave') }],
  [walk, () => { stand(4); rig.turn = 1.2 * plan.walk.side; view(1.2, 2.6, 6.4, 6, FULL, true, 1); void world.goTo(FINISH) }],
  [Math.min(walk + 3.6, walkEnd - 0.4), () => { stand(FINISH); mood('plant') }],
  [at('otazka') - 0.25, () => { view(1.1, 2.2, 6, 4.6, HIGH); mood('shrug') }],
  [at('b'), () => mood('shrug')], [at('komentar'), () => mood('wave')],
  [more, () => { stand(1); rig.turn = 1.2 * plan.walk.side; view(0.8, 1.9, 5.2, 4.2, HIGH, true, 1); void world.goTo(5) }],
  [join, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, HIGH, true) }],
  [joinLine.from + third, () => { mood('joy'); world.confetti() }],
  [end, () => { stand(0); view(1.95, 2.6, 6.6, 6, { x: 0, y: 290, w: 540, h: 260 }, true); mood('wave') }],
  [lines.at(-1)!.to - 0.9, () => { mood('joy'); world.confetti() }],
]
events.sort((a, b) => a[0] - b[0])

const pop = (e: HTMLElement, t: number, from: number, to = Infinity) => {
  const on = t >= from && t < to, p = Math.min(1, (t - from) / 0.28)
  e.style.visibility = on ? 'visible' : 'hidden'
  e.style.transform = on ? `scale(${1 + Math.sin(p * Math.PI) * 0.07 - (1 - p) ** 3 * 0.5})` : ''
}
const render = rig.renderer.render.bind(rig.renderer), skip = () => {}
let next = 0, done = 0
/** Posune film na daný snímek. Přeskočené snímky se jen spočítají, nekreslí. */
function show(frame: number) {
  for (; done <= frame; done++) {
    while (next < events.length && events[next]![0] <= done / FPS) events[next++]![1]()
    voice = plan.mouth[done] ?? 0
    rig.renderer.render = done === frame ? render : skip
    rig.step(1 / FPS)
  }
  const t = frame / FPS
  const i = lines.findLastIndex((l) => t >= l.from - 0.08), line = lines[i], cap = line?.cap && t < line.to + 0.3 ? line.cap : ''
  $('.cap').style.visibility = cap ? 'visible' : 'hidden'
  const text = $('.cap b')
  if (cap) { text.textContent = cap; text.className = cap.length > 48 ? 'long' : '' }
  $('.top').style.visibility = t < end ? 'visible' : 'hidden'
  pop($('.card'), t, at('otazka') - 0.15, more); pop($('.left'), t, at('a') - 0.05, more); pop($('.right'), t, at('b') - 0.05, more); pop($('.write2'), t, at('komentar') - 0.05, more)
  document.querySelectorAll<HTMLElement>('.more li').forEach((e, k) => pop(e, t, more + 0.3 + k * 0.3, join))
  document.querySelectorAll<HTMLElement>('.join3 li').forEach((e, k) => pop(e, t, joinLine.from - 0.05 + k * third, end))
  pop($('.logo'), t, end + 0.15); pop($('.slogan'), t, at('konec') - 0.02); pop($('.web'), t, at('konec') + 0.9)
  const cut = cuts.find((c) => Math.abs(t - c) < 0.34), wipe = $('.wipe')
  wipe.style.visibility = cut === undefined ? 'hidden' : 'visible'
  if (cut !== undefined) wipe.style.transform = `translateX(${-100 + ((t - cut + 0.34) / 0.68) * 156}%) skewX(-12deg)`
}
Object.assign(window, { show, sizes: () => ['.card', '.write2', '.more', '.join3'].map((s) => [s, Math.round($(s).getBoundingClientRect().bottom)]), ready: true })
