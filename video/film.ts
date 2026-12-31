import { PLACES } from '../shared/places.ts'
import type { Scope } from '../shared/types.ts'
import { drawBadge } from '../src/scene/badge.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH } from '../src/scene/World.ts'
import { WEB } from './scenar.ts'
import { $, at, esc, mark, plan, pop, said, studio } from './studio.ts'

const place = PLACES.find((p) => p.id === plan.place)!, { lines, season } = plan
const { world, stand, view, mood, walk: go, roll } = await studio(place)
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

const FULL = { x: 0, y: 170, w: 540, h: 510 }, HIGH = { x: 0, y: 168, w: 540, h: 208 }

const walk = at('cesta') - 0.2, more = at('dalsi') - 0.3, join = at('ucet') - 0.25, end = at('konec') - 0.25, cuts = [walk, more, join, end]
const walkEnd = lines.filter((l) => l.scene === 'cesta').at(-1)!.to
const joinLine = said('ucet'), third = (joinLine.to - joinLine.from) / 3
const events: [number, () => void][] = [
  [0, () => { stand(0); view(0.05, 1.95, 2.5, 2.6, FULL, true) }],
  [at('cedule') - 0.15, () => { view(1.95, 2.6, 6.4, 7, FULL); mood('wave') }],
  [walk, () => { go(4, FINISH); view(1.2, 2.6, 6.4, 6, FULL, true, 1) }],
  [Math.min(walk + 3.6, walkEnd - 0.4), () => { stand(FINISH); mood('plant') }],
  [at('otazka') - 0.25, () => { view(1.1, 2.2, 6, 4.6, HIGH); mood('shrug') }],
  [at('b'), () => mood('shrug')], [at('komentar'), () => mood('wave')],
  [more, () => { go(1, 5); view(0.8, 1.9, 5.2, 4.2, HIGH, true, 1) }],
  [join, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, HIGH, true) }],
  [joinLine.from + third, () => { mood('joy'); world.confetti() }],
  [end, () => { stand(0); view(1.95, 2.6, 6.6, 6, { x: 0, y: 290, w: 540, h: 260 }, true); mood('wave') }],
  [lines.at(-1)!.to - 0.9, () => { mood('joy'); world.confetti() }],
]
roll(events, cuts, end, (t) => {
  pop($('.card'), t, at('otazka') - 0.15, more); pop($('.left'), t, at('a') - 0.05, more); pop($('.right'), t, at('b') - 0.05, more); pop($('.write2'), t, at('komentar') - 0.05, more)
  document.querySelectorAll<HTMLElement>('.more li').forEach((e, k) => pop(e, t, more + 0.3 + k * 0.3, join))
  document.querySelectorAll<HTMLElement>('.join3 li').forEach((e, k) => pop(e, t, joinLine.from - 0.05 + k * third, end))
  pop($('.logo'), t, end + 0.15); pop($('.slogan'), t, at('konec') - 0.02); pop($('.web'), t, at('konec') + 0.9)
}, ['.card', '.write2', '.more', '.join3'])
