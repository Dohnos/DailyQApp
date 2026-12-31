import logo from '../brand/logo/logo.svg?raw'
import './start.css'
import './story.css'
import { drawBadge } from '../src/scene/badge.ts'
import { FINISH } from '../src/scene/World.ts'
import { WEB } from './scenar.ts'
import { $, at, mark, pop, said, studio } from './studio.ts'

const { world, stand, view, mood, walk: go, roll } = await studio({ id: 'story', name: 'Česko', landmark: 'hrad' })
const five = [['svet', 'Ze světa'], ['cesko', 'Z Česka'], ['kraj', 'Z kraje'], ['obec', 'Přímo z obce'], ['mapa', 'Hůl do mapy']] as const
const NICK = 'Turista27', PASS = '••••••••'
$('#o').innerHTML = `<div class="top">${logo}</div><div class="cap"><b></b></div>
<ul class="more pet">${five.map(([s, t]) => `<li>${mark(s, 46)}<span>${t}</span></li>`).join('')}</ul>
<div class="odznaky">${'<canvas width="600" height="720"></canvas>'.repeat(3)}</div>
<div class="ucet"><b>Nový účet</b><i>Přezdívka</i><p class="nick"></p><i>Heslo</i><p class="pass"></p><div class="go">Založit účet</div></div>
<div class="logo">${logo}</div><div class="go web">${WEB}</div>
<div class="klepni"><b>Klepni na odkaz</b><svg width="42" height="42" viewBox="0 0 24 24"><path d="M9 2h6v10h6l-9 10-9-10h6z" fill="#f4b90a" stroke="#1d2438" stroke-width="2" stroke-linejoin="round"/></svg></div><div class="wipe"></div>`
document.querySelectorAll<HTMLCanvasElement>('.odznaky canvas').forEach((c, i) => drawBadge(c, 'Česko', 'hrad', (['bronz', 'zlato', 'stribro'] as const)[i]!))

const FULL = { x: 0, y: 170, w: 540, h: 510 }, HIGH = { x: 0, y: 178, w: 540, h: 165 }
const quiz = at('otazky') - 0.25, prize = at('stitek') - 0.1, join = at('ucet') - 0.25, end = at('konec') - 0.25, line = said('ucet')
roll([
  [0, () => { stand(3); view(0.1, 1.95, 2.9, 3, FULL, true); mood('wave') }],
  [said('napad').from + 1.1, () => view(0.5, 2, 4.6, 4.2, FULL)],
  [quiz, () => { go(1, 5); view(0.8, 1.6, 5, 3.6, HIGH, true, 1) }],
  [prize, () => { stand(5); view(0.6, 1.6, 5, 3.6, HIGH); mood('joy'); world.confetti() }],
  [join, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, HIGH, true); mood('wave') }],
  [end, () => { stand(3); view(0.3, 1.9, 4.4, 3.7, { x: 0, y: 318, w: 540, h: 236 }, true); mood('wave') }],
  [said('konec').to - 1, () => { mood('joy'); world.confetti() }],
], [quiz, join, end], end, (t) => {
  document.querySelectorAll<HTMLElement>('.pet li').forEach((e, k) => pop(e, t, at('otazky') + k * 0.3, prize))
  document.querySelectorAll<HTMLElement>('.odznaky canvas').forEach((e, k) => pop(e, t, at('stitek') + [0, 0.7, 0.35][k]!, join))
  pop($('.ucet'), t, line.from - 0.05, end)
  // přezdívka a heslo se píšou, když je Pepík říká
  const typed = (text: string, from: number, sec: number) => text.slice(0, Math.round(Math.min(1, Math.max(0, (t - from) / sec)) * text.length)), long = line.to - line.from
  $('.nick').textContent = typed(NICK, line.from + long * 0.3, long * 0.35)
  $('.pass').textContent = typed(PASS, line.from + long * 0.68, long * 0.25)
  pop($('.logo'), t, end + 0.15); pop($('.web'), t, at('konec') + 0.7); pop($('.klepni'), t, at('konec') + 1.5)
  $('.klepni svg').style.transform = `translateY(${Math.abs(Math.sin(t * 4)) * 7}px)`
}, ['.pet', '.odznaky', '.ucet', '.web', '.klepni'])
