import logo from '../brand/logo/logo.svg?raw'
import './start.css'
import './napad.css'
import { callToPlay } from '../brand/vyzva.ts'
import { PLACES } from '../shared/places.ts'
import type { Gear } from '../shared/shop.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import { FINISH } from '../src/scene/World.ts'
import { WEB } from './scenar.ts'
import { $, at, plan, pop, said, studio } from './studio.ts'

const { season, town } = plan
const { stand, view, mood, dress, world, roll } = await studio(PLACES.find((p) => p.id === town)!)
/** Ukázkové nápady a kolik lajků ve videu dostanou. Vyhraje jezevčík, toho Pepík umí mít u sebe. */
const IDEAS: { text: string; gear: Gear; view: 'zada' | 'partak'; likes: number; from: number; to: number }[] = [
  { text: 'Kytaru!', gear: { zada: 'kytara' }, view: 'zada', likes: 74, from: 0, to: 1 },
  { text: 'Kapra v kbelíku!', gear: { partak: 'kapr' }, view: 'partak', likes: 51, from: 1, to: 2 },
  { text: 'Jezevčíka!', gear: { partak: 'jezevcik' }, view: 'partak', likes: 128, from: 2, to: 0 },
]
const HEART = '<svg viewBox="0 0 24 22"><path d="M12 20C4 14 1.500 10.500 1.500 6.800 1.500 3.800 3.800 1.700 6.500 1.700c2.300 0 4.200 1.300 5.500 3.500 1.300-2.200 3.200-3.500 5.500-3.500 2.700 0 5 2.100 5 5.100C22.500 10.500 20 14 12 20Z" fill="#cf2a27" stroke="#1d2438" stroke-width="2" stroke-linejoin="round"/></svg>'
$('#o').innerHTML = `<div class="top">${logo}</div><div class="cap"><b></b></div>
<div class="napady"><p>Třeba:</p><ul>${IDEAS.map((i) => `<li><canvas width="180" height="180"></canvas><b>${i.text}</b><span>${HEART}<i>0</i></span></li>`).join('')}</ul></div>
<div class="logo">${logo}</div>${callToPlay(WEB, { snow: season === 'zima', title: 'Piš nápady!' })}<div class="wipe"></div>`
const rows = [...document.querySelectorAll<HTMLElement>('.napady li')]
rows.forEach((r, k) => { const i = IDEAS[k]!, p = snapshot(i.gear, season, i.view, 180); if (p) r.querySelector('canvas')!.getContext('2d')!.drawImage(p, 0, 0) })

const list = at('navrhy') - 0.25, likes = said('lajky'), won = at('vyhra') - 0.25, end = at('konec') - 0.25
roll([
  [0, () => { stand(3); view(0.3, 1.85, 3.9, 3.5, { x: 0, y: 180, w: 540, h: 490 }, true); mood('shrug') }],
  [list, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, { x: 0, y: 168, w: 540, h: 190 }, true); mood('wave') }],
  [at('lajky'), () => mood('joy')],
  [won, () => { stand(3); dress({ partak: 'jezevcik' }, 'joy'); view(0.55, 1.75, 4.4, 3.7, { x: 0, y: 180, w: 540, h: 490 }, true); world.confetti() }],
  [end, () => { stand(0); view(1.95, 2.6, 6.6, 6, { x: 0, y: 290, w: 540, h: 260 }, true); mood('wave') }],
], [list, won, end], end, (t) => {
  const part = (from: number, sec: number) => Math.min(1, Math.max(0, (t - from) / sec)), soft = (p: number) => p * p * (3 - 2 * p)
  pop($('.napady'), t, list + 0.1, won)
  // lajky naskakují a řádky se podle nich přerovnají
  const grow = part(likes.from - 0.3, likes.to - likes.from + 0.1), swap = soft(part(likes.from + (likes.to - likes.from) * 0.45, 0.4)), top = swap > 0.9
  rows.forEach((r, k) => {
    const i = IDEAS[k]!
    r.style.opacity = String(part(list + 0.3 + k * 0.3, 0.15))
    r.style.transform = `translateY(${(i.from + (i.to - i.from) * swap) * 86}px)`
    r.style.zIndex = k === 2 ? '1' : '0'
    r.querySelector('i')!.textContent = String(Math.round(i.likes * grow))
    r.classList.toggle('prvni', k === 2 && top)
  })
  pop($('.logo'), t, end + 0.15); pop($('.vyzva'), t, at('konec') - 0.02); pop($('.stuha'), t, at('konec') + 0.9)
}, ['.napady', '.vyzva'])
