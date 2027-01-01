import { renderToStaticMarkup } from 'react-dom/server'
import logo from '../brand/logo/logo.svg?raw'
import './start.css'
import './sdileni.css'
import { callToPlay } from '../brand/vyzva.ts'
import { dayNumber } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import type { Gear } from '../shared/shop.ts'
import { resultCard } from '../src/lib/card.ts'
import { drawBadge } from '../src/scene/badge.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH } from '../src/scene/World.ts'
import { FacebookIcon, InstagramIcon, SendIcon, ShareIcon } from '../src/ui/icons.tsx'
import { brag, bragPoints, WEB } from './scenar.ts'
import { $, at, plan, pop, said, studio } from './studio.ts'

const { season, date, town } = plan, place = PLACES.find((p) => p.id === town)!, BRAG = brag(dayNumber(date))
const { world, stand, view, mood, roll } = await studio(place)
/** Vlaštovka, kterou se na Instagramu posílá příspěvek do zpráv. */
const PLANE = '<svg class="vlastovka" viewBox="0 0 24 24"><path d="M21.500 3 2.500 3 9.700 11.200 12.300 20.800ZM21.500 3 9.700 11.200" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linejoin="round" stroke-linecap="round"/></svg>'
const FINGER = (name: string) => `<svg class="${name}" viewBox="0 0 60 76"><path d="M22 6c5 0 8 3 8 8v20l18 4c6 1 8 5 7 11l-3 17c-1 5-4 7-9 7H27c-4 0-7-2-9-5L5 47c-2-4 2-8 6-6l3 2V14c0-5 3-8 8-8Z" fill="#fff" stroke="#1d2438" stroke-width="4" stroke-linejoin="round"/></svg>`
const svg = (Icon: () => React.ReactNode) => renderToStaticMarkup(Icon())
/** Kamarádi, kteří na výzvu odpovídají. Body jsou vymyšlené, ve videu nesmí zaznít žádná odpověď na otázku. */
const FRIENDS: [string, string, Gear][] = [['Bára', `Mám ${BRAG + 19}!`, { hlava: 'koruna', kosile: 'kroj' }], ['Franta', 'Zítra tě dám!', { hlava: 'helma', kosile: 'modra' }]]
$('#o').innerHTML = `<div class="top">${logo}</div><div class="cap"><b></b></div>
<div class="pocet body"><b>0</b><i>bodů z 500</i></div>
<div class="vysledek"><div class="cena"><canvas width="600" height="720"></canvas><p><b>${BRAG}</b><i>Zlatý štítek je tvůj.</i></p></div><div class="go sdilet">${svg(SendIcon)}Sdílet výsledek</div>${FINGER('prst')}</div>
<img class="obrazek" alt=""><ul class="kam"><li class="ig">${svg(InstagramIcon)}Instagram</li><li class="fb">${svg(FacebookIcon)}Facebook</li><li>${svg(ShareIcon)}Zpráva</li></ul>
<ul class="chat"><li class="ja"><img alt=""><p>Dáš víc?</p></li>${FRIENDS.map(([n, t]) => `<li><canvas width="200" height="200"></canvas><p><i>${n}</i>${t}</p></li>`).join('')}</ul>
<div class="posta"><canvas class="od" width="260" height="260"></canvas><canvas class="komu" width="260" height="260"></canvas><svg class="stopa" viewBox="0 0 480 200"><path d="M95 150C180 20 300 20 388 118" fill="none" stroke="#1d2438" stroke-width="5" stroke-dasharray="3 15" stroke-linecap="round" pathLength="1" /></svg><div class="knof">${PLANE}</div><div class="let">${PLANE}</div><p class="jdu">Jdu do toho!</p>${FINGER('klep')}</div>
<div class="write2 kolik">${PLANE}Pošli to kamarádovi</div>
<div class="logo">${logo}</div>${callToPlay(WEB, { snow: season === 'zima' })}<div class="wipe"></div>`
const face = (c: Element, gear: Gear) => { const p = snapshot(gear, season, 'tvar', 260); if (p) (c as HTMLCanvasElement).getContext('2d')!.drawImage(p, 0, 0, (c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height) }
face($('.od'), {}); face($('.komu'), FRIENDS[1]![2])
drawBadge($('.cena canvas') as HTMLCanvasElement, place.name, place.landmark, 'zlato')
document.querySelectorAll<HTMLCanvasElement>('.chat canvas').forEach((c, i) => face(c, FRIENDS[i]![2]))
// přesně ten obrázek, který si hráč z hry pošle
const url = URL.createObjectURL(await resultCard({ date, number: dayNumber(date), total: BRAG, points: bragPoints(BRAG), km: 0, place }, {}, season))
await Promise.all([...document.querySelectorAll<HTMLImageElement>('.obrazek, .ja img')].map((i) => { i.src = url; return i.decode() }))

const LOW = { x: 0, y: 380, w: 540, h: 330 }, HIGH = { x: 0, y: 168, w: 540, h: 190 }
const tap = at('tlacitko') - 0.25, card = at('karta') - 0.25, dare = at('vyzva') - 0.25, send = at('posli') - 0.25, end = at('konec') - 0.25, press = said('tlacitko').to - 0.15
const line = said('posli'), fly = line.from + (line.to - line.from) * 0.42
const where = said('kam'), chips = [0.24, 0.52, 0.84].map((k) => where.from + (where.to - where.from) * k)
roll([
  [0, () => { stand(3); view(0.3, 1.85, 3.9, 3.5, LOW, true); mood('joy'); world.confetti() }],
  [at('kdo'), () => mood('wave')],
  [tap, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, HIGH, true); mood('wave') }],
  [card, () => { stand(3); view(1.5, 2.6, 6.6, 6, { x: 0, y: 170, w: 540, h: 510 }, true) }],
  [dare, () => { stand(3); view(0.3, 1.9, 4.4, 3.4, HIGH, true); mood('wave') }],
  [send, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, HIGH, true); mood('wave') }],
  [fly + 0.9, () => { mood('joy'); world.confetti() }],
  [end, () => { stand(0); view(1.95, 2.6, 6.6, 6, { x: 0, y: 290, w: 540, h: 260 }, true); mood('wave') }],
  [said('konec').to - 0.9, () => { mood('joy'); world.confetti() }],
], [tap, card, dare, send, end], end, (t) => {
  const part = (from: number, sec: number) => Math.min(1, Math.max(0, (t - from) / sec))
  pop($('.body'), t, 0, tap)
  $('.body b').textContent = String(Math.round(BRAG * (1 - (1 - part(0.05, 1)) ** 3)))
  pop($('.vysledek'), t, tap + 0.1, card)
  // prst přijede k tlačítku, zmáčkne ho a tlačítko se na chvíli propadne
  const come = 1 - (1 - part(tap + 0.5, press - tap - 0.5)) ** 3, down = t >= press && t < press + 0.18
  $('.prst').style.transform = `translate(${(1 - come) * 110}px, ${(1 - come) * 130}px) scale(${down ? 0.88 : 1})`
  $('.sdilet').style.transform = `scale(${down ? 0.95 : 1})`
  pop($('.obrazek'), t, card + 0.12, dare)
  document.querySelectorAll<HTMLElement>('.kam li').forEach((e, k) => pop(e, t, chips[k]! - 0.08, dare))
  document.querySelectorAll<HTMLElement>('.chat > li').forEach((e, k) => pop(e, t, [at('vyzva') - 0.05, at('prekonaji') + 0.1, at('prekonaji') + 0.75][k]!, send))
  // klepnutí na vlaštovku, let po oblouku a odpověď kamaráda
  pop($('.posta'), t, send + 0.1, end); pop($('.kolik'), t, fly + 0.1, end)
  const hitP = 1 - (1 - part(send + 0.4, fly - send - 0.5)) ** 3, hold = t >= fly - 0.1 && t < fly + 0.06
  $('.klep').style.transform = `translate(${(1 - hitP) * 120}px, ${(1 - hitP) * 120}px) scale(${hold ? 0.88 : 1})`
  $('.klep').style.visibility = t >= send + 0.4 && t < fly + 0.35 ? 'inherit' : 'hidden'
  $('.knof').style.transform = `scale(${hold ? 0.9 : 1})`
  const q = part(fly, 0.9), e = q * q * (3 - 2 * q), B = (a: number, b: number, c: number, d: number) => (1 - e) ** 3 * a + 3 * (1 - e) ** 2 * e * b + 3 * (1 - e) * e * e * c + e ** 3 * d
  $('.let').style.transform = `translate(${B(95, 180, 300, 388) - 30}px, ${B(150, 20, 20, 118) - 30}px) rotate(${-8 + e * 60}deg)`
  $('.let').style.visibility = q > 0 && q < 1 ? 'inherit' : 'hidden'
  $('.stopa').style.clipPath = `inset(0 ${(1 - B(95, 180, 300, 388) / 480) * 100}% 0 0)`; $('.stopa').style.visibility = q > 0 ? 'inherit' : 'hidden'
  pop($('.jdu'), t, t < end ? fly + 0.95 : Infinity)
  pop($('.logo'), t, end + 0.15); pop($('.vyzva'), t, at('konec') - 0.02); pop($('.stuha'), t, at('konec') + 0.9)
}, ['.body', '.vysledek', '.obrazek', '.kam', '.chat', '.posta', '.kolik', '.vyzva'])
