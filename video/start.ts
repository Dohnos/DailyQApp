import logo from '../brand/logo/logo.svg?raw'
import '../brand/cesta.css'
import './start.css'
import { journey, TOWNS, walkTo, YEARS } from '../brand/cesta.ts'
import { drawBadge } from '../src/scene/badge.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH } from '../src/scene/World.ts'
import { $, at, mark, plan, pop, said, studio } from './studio.ts'

const { world, stand, view, mood, walk: go, roll } = await studio({ id: 'start', name: 'Tvoje obec', landmark: 'hrad' })
const five = [['svet', 'Ze světa'], ['cesko', 'Z Česka'], ['kraj', 'Z kraje'], ['obec', 'Přímo z obce'], ['mapa', 'Hůl do mapy']] as const
$('#o').innerHTML = `<div class="top">${logo}</div><div class="cap"><b></b></div>
<div class="pocet"><b>0</b><i>obcí v Česku</i></div>
<div class="mapa">${journey()}<canvas class="hlava" width="180" height="180"></canvas></div><div class="rok"><b>2027</b><i>každý den jedna obec</i></div>
<ul class="more pet">${five.map(([s, t]) => `<li>${mark(s, 46)}<span>${t}</span></li>`).join('')}</ul>
<div class="odznaky">${'<canvas width="600" height="720"></canvas>'.repeat(3)}</div>
<div class="write2 odkud">Odkud jsi? Napiš do komentáře</div>
<div class="logo">${logo}</div><div class="slogan">Vyrážím 1. 1. 2027</div><div class="go web">Odkaz v profilu</div><div class="wipe"></div>`
document.querySelectorAll<HTMLCanvasElement>('.odznaky canvas').forEach((c, i) => drawBadge(c, 'Česko', 'hrad', (['bronz', 'zlato', 'stribro'] as const)[i]!))
const head = $('.hlava') as HTMLCanvasElement, face = snapshot({}, plan.season, 'tvar', 180), map = $('.mapa svg') as unknown as SVGSVGElement
if (face) head.getContext('2d')!.drawImage(face, 0, 0)

const FULL = { x: 0, y: 170, w: 540, h: 510 }, LOW = { x: 0, y: 372, w: 540, h: 380 }, HIGH = { x: 0, y: 168, w: 540, h: 170 }
const count = at('pocet') - 0.2, trip = at('denne') - 0.25, quiz = at('otazky') - 0.25, prize = at('stitek') - 0.1, home = at('utebe') - 0.25, end = at('konec') - 0.25
roll([
  [0, () => { stand(3); view(0.1, 1.95, 2.7, 2.8, FULL, true) }],
  [at('vsechny') - 0.05, () => { view(0.5, 2, 4.6, 4.2, FULL); mood('joy') }],
  [count, () => { go(1, 5); view(0.8, 1.9, 5, 4.2, LOW, true, 1) }],
  [trip, () => { go(2, FINISH); view(0.8, 1.6, 5, 3.6, HIGH, true, 1) }],
  [at('roky') - 0.05, () => mood('shrug')],
  [quiz, () => { go(1, 5); view(0.8, 1.6, 5, 3.6, HIGH, true, 1) }],
  [prize, () => { stand(5); view(0.6, 1.6, 5, 3.6, HIGH); mood('joy'); world.confetti() }],
  [home, () => { stand(0); view(1.95, 2.6, 6.4, 6.6, FULL, true); mood('wave') }],
  [at('odkud'), () => mood('shrug')],
  [end, () => { stand(3); view(0.3, 1.9, 4.4, 3.9, { x: 0, y: 316, w: 540, h: 290 }, true); mood('wave') }],
  [said('konec').to - 1, () => { mood('joy'); world.confetti() }],
], [count, trip, quiz, home, end], end, (t) => {
  pop($('.pocet'), t, count + 0.1, trip)
  const run = Math.min(1, Math.max(0, (t - count - 0.2) / 1.7))
  $('.pocet b').textContent = Math.round(TOWNS * (1 - (1 - run) ** 3)).toLocaleString('cs').replace(/\s/g, ' ')
  const way = Math.min(1, Math.max(0, (t - trip - 0.35) / (quiz - trip - 1.05)))
  pop($('.mapa'), t, trip + 0.1, quiz); pop($('.rok'), t, trip + 0.2, quiz)
  $('.rok b').textContent = String(2027 + Math.round(way * YEARS))
  $('.rok i').textContent = way < 1 ? 'každý den jedna obec' : `${YEARS} let na cestě`
  if (t >= trip + 0.4 && t < quiz) { const p = walkTo(map, way), b = $('.mapa').getBoundingClientRect(); head.style.transform = `translate(${p.x - b.left - 34}px, ${p.y - b.top - 66}px)` } else walkTo(map, 0)
  head.style.visibility = t >= trip + 0.4 && t < quiz ? 'visible' : 'hidden'
  document.querySelectorAll<HTMLElement>('.pet li').forEach((e, k) => pop(e, t, at('otazky') + k * 0.3, prize))
  document.querySelectorAll<HTMLElement>('.odznaky canvas').forEach((e, k) => pop(e, t, at('stitek') + [0, 0.7, 0.35][k]!, home))
  pop($('.odkud'), t, at('odkud') - 0.05, end)
  pop($('.logo'), t, end + 0.15); pop($('.slogan'), t, at('konec') - 0.02); pop($('.web'), t, at('konec') + 1.3)
}, ['.pocet', '.rok', '.pet', '.odznaky', '.odkud'])
