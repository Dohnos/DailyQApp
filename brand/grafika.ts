import '@fontsource-variable/signika'
import '@fontsource/sansita/800.css'
import '@fontsource-variable/sansita-swashed'
import '../src/styles.css'
import type * as THREE from 'three'
import { PLACES } from '../shared/places.ts'
import type { Walk } from '../shared/route.ts'
import { REGIONS } from '../shared/regions.ts'
import type { LandmarkId, Scope } from '../shared/types.ts'
import { drawBadge, drawShadow, setPortraitSource } from '../src/scene/badge.ts'
import type { Season } from '../src/scene/kit.ts'
import type { Mood } from '../src/scene/pepik.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH, SKY, World, type Frame } from '../src/scene/World.ts'
import { WEB } from '../video/scenar.ts'
import { journey, TOWNS, walkTo, YEARS } from './cesta.ts'
import './cesta.css'
import { callToPlay } from './vyzva.ts'
import logo from './logo/logo.svg?raw'

/** Zadání od vyrob.ts: který obrázek a u denní sady která obec. */
export interface Job { id: string; walk?: Walk; season: Season; place?: string; tomorrow?: string; number?: number }
interface Rig { scene: THREE.Scene; step(dt: number): void; frame: Frame; first: boolean; turn: number; goal: number; angle: number; pepik: { update(dt: number): void } }

let seed = 7
Math.random = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x80000000 }
const job = (window as unknown as { JOB: Job }).JOB, { season } = job, W = innerWidth, H = innerHeight
const today = PLACES.find((p) => p.id === job.place), next = PLACES.find((p) => p.id === job.tomorrow)
const body = document.body, o = document.getElementById('o')!, root = document.documentElement.style
root.setProperty('--sky1', SKY[season][0]); root.setProperty('--sky2', SKY[season][1])
root.setProperty('--ground', { zima: '#fafdfe', jaro: '#86c65a', leto: '#79bb4c', podzim: '#b0b04c' }[season])
body.className = `f-${job.id} ${job.id.split('-')[0]}`
await Promise.all(['600 40px "Signika Variable"', '700 40px "Signika Variable"', '800 40px "Sansita"', '800 40px "Sansita Swashed Variable"'].map((f) => document.fonts.load(f, 'VÍTÁ VÁS ŘĚŠ český')))

const place = job.id === 'start-2' ? { id: 'start', name: 'Tvoje obec', landmark: 'hrad' as LandmarkId } : today ?? { id: 'brand', name: 'Česko', landmark: 'hrad' as LandmarkId }
const world = new World(document.getElementById('svet') as HTMLCanvasElement, season, place, {}, job.walk), rig = world as unknown as Rig
world.sleep(true)
// vzdálená kamera by jinak scénu utopila v mlze
if (rig.scene.fog) Object.assign(rig.scene.fog, { near: 45, far: 150 })
setPortraitSource((l, bare) => world.portrait(l, bare))
/** Postaví scénu: zastávka, záběr v metrech, místo na obrazovce a nálada. */
function scene(stop: number, view: [x: number, y: number, w: number, h: number], frame: Frame, mood: Mood, seconds = 0.9) {
  void world.goTo(stop, false); rig.turn = 0.32 * world.walk.side
  world.view(...view, 0.45); rig.frame = frame; rig.first = true
  world.mood(mood)
  for (let t = 0; t < seconds; t += 1 / 30) rig.step(1 / 30)
}
const SIGN: [number, number, number, number] = [1.95, 2.45, 6.6, 5.6], CASTLE: [number, number, number, number] = [1.1, 2.2, 6, 4.6]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const COLOR: Record<Scope, string> = { svet: '#1c5fa8', cesko: '#cf2a27', kraj: '#23804a', obec: '#f4b90a', mapa: '#8a5a2b' }
const mark = (s: Scope, size: number) => `<svg class="mk" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="#1d2438"/><path d="M1.800 1.800h20.400v20.400H1.800z" fill="#fff"/>${s === 'mapa' ? `<path d="M12 5.500 19.500 18.500h-15z" fill="${COLOR.mapa}"/>` : `<path d="M1.800 8.400h20.400v7.200H1.800z" fill="${COLOR[s]}"/>`}</svg>`
const go = (t: string) => `<div class="go">${t}</div>`
const sign = `<div class="sign">${logo}</div>`
const badge = (cls: string) => `<canvas class="bdg ${cls}" width="300" height="360"></canvas>`
const drawBadges = (l: [string, LandmarkId, 'bronz' | 'stribro' | 'zlato'][]) => document.querySelectorAll<HTMLCanvasElement>('.bdg').forEach((c, i) => { const b = document.createElement('canvas'); drawBadge(b, ...l[i]!); c.width = 300; c.height = 360; c.getContext('2d')!.drawImage(b, 0, 0) })
const head = (size: number) => { const c = document.querySelector<HTMLCanvasElement>('.head')!, p = snapshot({}, season, 'tvar', size)!; c.width = c.height = size; c.getContext('2d')!.drawImage(p, 0, 0) }
const question = (answer: boolean) => { const [ab] = today!.questions; return `<div class="card svet"><p class="tag">${mark('svet', 34)}<b>Ze světa</b></p><h1>${esc(ab.text)}</h1><div class="arrows"><div class="arrow left ${answer ? (ab.correct === 0 ? 'ok' : 'dim') : ''}"><b>A</b>${esc(ab.options[0])}</div><div class="arrow right ${answer ? (ab.correct === 1 ? 'ok' : 'dim') : ''}"><b>B</b>${esc(ab.options[1])}</div></div>${answer ? `<p class="why">${esc(ab.explain)}</p>` : ''}</div>` }
const day = () => `<p class="day"><b>${job.number}. den cesty</b> ${REGIONS[today!.region]}</p>`

const wide = (big: string, small: string) => `<div class="say">${logo}<h1>${big}</h1><p>${small}</p>${go(WEB)}</div>`
const BIG = 'Každý den v jiné obci', SMALL = 'Pět otázek, jedna mapa a štítek na hůl.'
const picks: Record<string, [string, () => string]> = {
  hra: ['#1c5fa8', () => `<div class="four">${(['svet', 'cesko', 'kraj', 'obec'] as Scope[]).map((s) => mark(s, 74)).join('')}</div>`],
  obce: ['#cf2a27', () => '<div class="plate2"><small>Vítá vás</small><b>Česko</b></div>'],
  stitky: ['#23804a', () => badge('')],
  zebricek: ['#f4b90a', () => '<p class="steps3"><i>2</i><i>1</i><i>3</i></p>'],
}
const draw: Record<string, () => void> = {
  og() { o.innerHTML = wide(BIG, SMALL); scene(0, SIGN, { x: W * 0.5, y: 14, w: W * 0.5, h: H - 40 }, 'wave') },
  'pepik-u-cedule'() { scene(0, SIGN, { x: W * 0.3, y: 8, w: W * 0.4, h: H - 34 }, 'wave') },
  'facebook-titulka'() { o.innerHTML = wide(BIG, SMALL); scene(0, SIGN, { x: W * 0.5, y: 10, w: W * 0.4, h: H - 30 }, 'wave') },
  'x-hlavicka'() { o.innerHTML = wide(BIG, SMALL); scene(0, SIGN, { x: W * 0.63, y: 6, w: W * 0.36, h: H - 22 }, 'wave') },
  'youtube-banner'() { o.innerHTML = wide(BIG, SMALL); scene(0, [1.95, 2.45, 6.6, 5.2], { x: W * 0.5, y: H / 2 - 108, w: 380, h: 214 }, 'wave') },
  'banner-970x250'() { o.innerHTML = wide(BIG, SMALL); scene(0, SIGN, { x: W * 0.56, y: 6, w: W * 0.42, h: H - 22 }, 'wave') },
  'banner-728x90'() { o.innerHTML = `${logo}<h1>Každý den v jiné obci</h1>${go('Hrát')}<canvas class="head"></canvas>`; head(400) },
  'banner-300x250'() { o.innerHTML = `${sign}<h1>${BIG}</h1>${go('Hraj s námi')}`; scene(0, SIGN, { x: 0, y: 48, w: W, h: 104 }, 'wave') },
  'banner-300x600'() { o.innerHTML = `${sign}<h1>${BIG}</h1><p>${SMALL}</p>${go('Hraj s námi')}`; scene(0, SIGN, { x: 0, y: 92, w: W, h: 250 }, 'wave') },
  'prispevek-1'() { o.innerHTML = `${sign}<h1>Pepík se každý den probudí jinde</h1>${go(WEB)}`; scene(0, SIGN, { x: 0, y: 96, w: W, h: 330 }, 'wave') },
  'prispevek-2'() {
    const how: [Scope, string, string][] = [['svet', 'Ze světa', 'Vyber A, nebo B'], ['cesko', 'Z Česka', 'Napiš odpověď'], ['kraj', 'Z kraje', 'Vyber jednu ze čtyř'], ['obec', 'Přímo odsud', 'Odhadni číslo'], ['mapa', 'Hůl do mapy', 'Najdi obec na mapě']]
    o.innerHTML = `<h1>Pět značek,<br>pět otázek</h1><ul>${how.map(([s, a, b]) => `<li>${mark(s, 62)}<p><b>${a}</b>${b}</p></li>`).join('')}</ul>${go(WEB)}`
  },
  'prispevek-3'() { o.innerHTML = `<h1>Za každý den štítek na hůl</h1><div class="fan3">${badge('')}${badge('')}${badge('')}</div><p class="tiers"><b>Bronzový</b><b>Stříbrný</b><b>Zlatý</b></p><p>Čím víc bodů, tím vzácnější kov.</p>${go(WEB)}`; drawBadges([['Domažlice', 'vez', 'bronz'], ['Štramberk', 'truba', 'stribro'], ['Praha', 'orloj', 'zlato']]) },
  'start-1'() {
    o.innerHTML = `${sign}<h1>Projdu pěšky<br>celé Česko</h1><div class="mapa">${journey()}<canvas class="head"></canvas></div><ul>${[[TOWNS.toLocaleString('cs').replace(/\s/g, ' '), 'obcí'], ['1', 'obec denně'], [String(YEARS), 'let na cestě']].map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul>${go('Vyrážím 1. 1. 2027')}`
    head(200)
    const map = document.querySelector<SVGSVGElement>('.cesta')!, p = walkTo(map, 0), b = document.querySelector('.mapa')!.getBoundingClientRect(), c = document.querySelector<HTMLElement>('.head')!
    walkTo(map, 1)
    c.style.left = `${p.x - b.left - 30}px`; c.style.top = `${p.y - b.top - 80}px`
  },
  'start-2'() { o.innerHTML = `${sign}<h1>Jednou dojdu i k tobě</h1><div class="write2">Odkud jsi? Napiš do komentáře</div>`; scene(0, SIGN, { x: 0, y: 118, w: W, h: 322 }, 'wave') },
  obec() { scene(0, [2.6, 2.5, 9.6, 5.6], { x: 0, y: 8, w: W, h: H - 20 }, 'wave') },
  prispevek() { o.innerHTML = `${sign}${day()}${question(false)}<div class="write2">Napiš do komentáře A, nebo B</div>`; scene(FINISH, CASTLE, { x: 0, y: 70, w: W, h: 216 }, 'shrug') },
  'story-rano'() { o.innerHTML = `${sign}${day()}<div class="card svet"><p class="tag">${mark('svet', 34)}<b>Ze světa</b></p><h1>${esc(today!.questions[0].text)}</h1></div>${callToPlay(WEB, { snow: season === 'zima', head: true, arrow: true })}`; head(400); scene(0, SIGN, { x: 0, y: 168, w: W, h: 170 }, 'wave') },
  'story-napad'() {
    const things = [[{ zada: 'kytara' }, 'zada'], [{ partak: 'jezevcik' }, 'partak'], [{ partak: 'kapr' }, 'partak']] as const
    o.innerHTML = `${sign}<div class="card"><h1>Co si mám zítra vzít na cestu?</h1><div class="veci">${things.map(() => '<canvas width="200" height="200"></canvas>').join('')}<i>?</i></div><p>Nápad s nejvíc lajky vyhrává!</p></div>${callToPlay('Do komentářů', { snow: season === 'zima', head: true, arrow: true, title: 'Piš nápady!' })}`; head(400)
    document.querySelectorAll<HTMLCanvasElement>('.veci canvas').forEach((c, i) => c.getContext('2d')!.drawImage(snapshot(things[i]![0], season, things[i]![1], 200)!, 0, 0))
    scene(FINISH, CASTLE, { x: 0, y: 160, w: W, h: 146 }, 'shrug')
  },
  'story-vecer'() {
    o.innerHTML = `${sign}${question(true)}<div class="next"><canvas class="shadow"></canvas><p><small>Zítra jdeme dál</small><b>${next ? REGIONS[next.region] : ''}</b>Poznáš podle obrysu, kam?</p></div>${go(WEB)}`
    if (next) drawShadow(document.querySelector<HTMLCanvasElement>('.shadow')!, next.landmark)
    // obrys kreslí stejné plátno, proto až po něm scéna
    scene(FINISH, CASTLE, { x: 0, y: 160, w: W, h: 146 }, 'wave')
  },
}
for (const [k, [c, html]] of Object.entries(picks)) draw[`vyber-${k}`] = () => { body.style.setProperty('--pick', c); o.innerHTML = `<div class="ring">${html()}</div>`; if (k === 'stitky') drawBadges([['Česko', 'hrad', 'zlato']]) }

draw[job.id]!()
await document.fonts.ready
/** Rámečky, které se překrývají, a málo místa na nálepku ankety. */
const overlaps = () => {
  const r = [...o.children].map((e) => [e.className || e.tagName, e.getBoundingClientRect()] as const).filter(([, b]) => b.width), out: string[] = []
  r.forEach(([a, p], i) => r.slice(i + 1).forEach(([b, q]) => { if (a !== 'head' && b !== 'head' && p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom + 3 && q.top < p.bottom + 3) out.push(`${a} přes ${b}`) }))
  document.querySelectorAll('.say').forEach((e) => { const k = [...e.children].map((c) => c.getBoundingClientRect()), b = e.getBoundingClientRect(); if (k.some((c, i) => c.bottom > b.bottom - 4 || c.top < b.top + 4 || (k[i + 1] && c.bottom > k[i + 1]!.top))) out.push('text v tabuli') })
  if (job.id === 'story-rano' && document.querySelector('.deska')!.getBoundingClientRect().top - document.querySelector('.card')!.getBoundingClientRect().bottom < 95) out.push('místo na anketu')
  return out
}
/** Co přetéká z obrázku nebo ze svého rámečku. */
const spill = () => [...document.querySelectorAll<HTMLElement>('#o *')].filter((e) => { const r = e.getBoundingClientRect(); return !e.closest('svg, .ring, .fan3, .head, .vyzva') && !e.classList.contains('mapa') && r.width > 0 && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1 || (e instanceof HTMLElement && e.tagName !== 'CANVAS' && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline')) }).map((e) => e.className || e.tagName).concat(overlaps())
/** Zlatý štítek obce na její stránku. */
const webp = () => { const c = document.createElement('canvas'); drawBadge(c, today!.name, today!.landmark, 'zlato'); return c.toDataURL('image/webp', 0.86).split(',')[1] }
Object.assign(window, { spill, webp, ready: true })
