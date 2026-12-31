import logo from '../brand/logo/logo.svg?raw'
import { callToPlay } from '../brand/vyzva.ts'
import { PLACES } from '../shared/places.ts'
import type { Gear } from '../shared/shop.ts'
import type { Scope } from '../shared/types.ts'
import { drawBadge } from '../src/scene/badge.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH } from '../src/scene/World.ts'
import { WEB } from './scenar.ts'
import { $, at, esc, mark, plan, pop, said, studio } from './studio.ts'

const place = PLACES.find((p) => p.id === plan.place)!, { lines, season } = plan
const { world, stand, view, mood, walk: go, dress, roll } = await studio(place)
const [ab, write, choice, slider] = place.questions
const teasers: [Scope, string][] = [['cesko', write.text], ['kraj', choice.text], ['obec', slider.text], ['mapa', `Kde leží ${place.name}? Zapíchni hůl do mapy.`]]
/** Převleky z obchodu ve hře, které se v kartě střídají. V posledním Pepík dojde do konce scény. */
const OUTFITS: Gear[] = [{}, { hlava: 'ksiltovka', kosile: 'dres' }, { hlava: 'helma', kosile: 'modra' }, { hlava: 'koruna', kosile: 'kroj', zada: 'kytara' }], NICK = 'Turista27'
$('#o').innerHTML = `<div class="top">${logo}</div><div class="cap"><b></b></div>
<div class="card svet"><p class="tag">${mark('svet', 34)}<b>Ze světa</b></p><h1>${esc(ab.text)}</h1><div class="arrows"><div class="arrow left"><b>A</b>${esc(ab.options[0]!)}</div><div class="arrow right"><b>B</b>${esc(ab.options[1]!)}</div></div></div>
<div class="write2">Napiš do komentáře A, nebo B</div>
<ul class="more">${teasers.map(([s, t]) => `<li>${mark(s, 46)}<span>${esc(t)}</span></li>`).join('')}</ul>
<ul class="ctyri"><li><div><p class="nick"></p></div><b>Registruj se</b></li><li><div>${'<canvas class="bdg" width="600" height="720"></canvas>'.repeat(3)}</div><b>Sbírej štítky</b></li><li><div>${'<canvas class="tvar" width="300" height="300"></canvas>'.repeat(OUTFITS.length)}</div><b>Oblékej Pepíka</b></li><li><div>${['Bára', 'Franta', 'Ty'].map((n) => `<p class="hrac"><i></i>${n}</p>`).join('')}</div><b>Umisťuj se</b></li></ul>
<div class="logo">${logo}</div>${callToPlay(WEB, { snow: season === 'zima' })}<div class="wipe"></div>`
document.querySelectorAll<HTMLCanvasElement>('.bdg').forEach((c, i) => drawBadge(c, place.name, place.landmark, (['bronz', 'stribro', 'zlato'] as const)[i]!))
document.querySelectorAll<HTMLCanvasElement>('.tvar').forEach((c, i) => { const p = snapshot(OUTFITS[i]!, season, 'tvar', 300); if (p) c.getContext('2d')!.drawImage(p, 0, 0) })
// otázka na dva řádky potřebuje nižší směrovky, jinak by výzva spadla pod ovládání Instagramu
if ($('.card').offsetHeight > 330) $('.card').classList.add('tall')
$('.write2').style.top = `${$('.card').getBoundingClientRect().bottom + 14}px`

const FULL = { x: 0, y: 170, w: 540, h: 510 }, HIGH = { x: 0, y: 168, w: 540, h: 208 }

const walk = at('cesta') - 0.2, more = at('dalsi') - 0.3, join = at('ucet') - 0.25, end = at('konec') - 0.25, cuts = [walk, more, join, end]
const walkEnd = lines.filter((l) => l.scene === 'cesta').at(-1)!.to
const joinLine = said('ucet')
/** Kdy ve větě o registraci padne která výzva. */
const beat = [0, 0.2, 0.42, 0.66].map((k) => joinLine.from + (joinLine.to - joinLine.from) * k)
const events: [number, () => void][] = [
  [0, () => { stand(0); view(0.05, 1.95, 2.5, 2.6, FULL, true) }],
  [at('cedule') - 0.15, () => { view(1.95, 2.6, 6.4, 7, FULL); mood('wave') }],
  [walk, () => { go(4, FINISH); view(1.2, 2.6, 6.4, 6, FULL, true, 1) }],
  [Math.min(walk + 3.6, walkEnd - 0.4), () => { stand(FINISH); mood('plant') }],
  [at('otazka') - 0.25, () => { view(1.1, 2.2, 6, 4.6, HIGH); mood('shrug') }],
  [at('b'), () => mood('shrug')], [at('komentar'), () => mood('wave')],
  [more, () => { go(1, 5); view(0.8, 1.9, 5.2, 4.2, HIGH, true, 1) }],
  [join, () => { go(0, 5); view(0.8, 1.9, 4.6, 3.7, HIGH, true, 1) }],
  ...OUTFITS.slice(1).map((o, k): [number, () => void] => [beat[2]! + 0.1 + (k + 1) * 0.28, () => dress(o, 'walk')]),
  [joinLine.to - 0.3, () => world.confetti()],
  [end, () => { dress({}, 'idle'); stand(0); view(1.95, 2.6, 6.6, 6, { x: 0, y: 290, w: 540, h: 260 }, true); mood('wave') }],
  [lines.at(-1)!.to - 0.9, () => { mood('joy'); world.confetti() }],
]
roll(events, cuts, end, (t) => {
  pop($('.card'), t, at('otazka') - 0.15, more); pop($('.left'), t, at('a') - 0.05, more); pop($('.right'), t, at('b') - 0.05, more); pop($('.write2'), t, at('komentar') - 0.05, more)
  document.querySelectorAll<HTMLElement>('.more li').forEach((e, k) => pop(e, t, more + 0.3 + k * 0.3, join))
  document.querySelectorAll<HTMLElement>('.ctyri > li').forEach((e, k) => { pop(e, t, beat[k]! - 0.08, end); e.classList.toggle('ted', t >= beat[k]! && t < (beat[k + 1] ?? end)) })
  const part = (from: number, sec: number) => Math.min(1, Math.max(0, (t - from) / sec)), soft = (p: number) => p * p * (3 - 2 * p)
  $('.nick').textContent = NICK.slice(0, Math.round(part(beat[0]! + 0.15, 0.6) * NICK.length))
  document.querySelectorAll<HTMLElement>('.bdg').forEach((e, k) => pop(e, t, beat[1]! + 0.1 + k * 0.2, end))
  const worn = Math.min(OUTFITS.length - 1, Math.max(0, Math.floor((t - beat[2]! - 0.1) / 0.28)))
  document.querySelectorAll<HTMLElement>('.tvar').forEach((e, k) => { e.style.opacity = k === worn ? '1' : '0' })
  // hráč přeskočí nejdřív jednoho soupeře, pak druhého
  const up = [soft(part(beat[3]! + 0.75, 0.3)), soft(part(beat[3]! + 0.35, 0.3))], row = [up[0]!, 1 + up[1]!, 2 - up[0]! - up[1]!]
  document.querySelectorAll<HTMLElement>('.hrac').forEach((e, k) => { e.style.transform = `translateY(${row[k]! * 36}px)`; e.firstElementChild!.textContent = `${Math.round(row[k]!) + 1}.` })
  pop($('.logo'), t, end + 0.15); pop($('.vyzva'), t, at('konec') - 0.02); pop($('.stuha'), t, at('konec') + 0.9)
}, ['.card', '.write2', '.more', '.ctyri', '.vyzva'])
