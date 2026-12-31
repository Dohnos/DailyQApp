import logo from '../brand/logo/logo.svg?raw'
import './start.css'
import './novyrok.css'
import { PLACES } from '../shared/places.ts'
import { FINISH } from '../src/scene/World.ts'
import { $, at, mark, pop, said, studio } from './studio.ts'

const { world, stand, view, mood, roll } = await studio(PLACES[0]!)
const five = [['svet', 'Ze světa'], ['cesko', 'Z Česka'], ['kraj', 'Z kraje'], ['obec', 'Přímo z Krásné'], ['mapa', 'Hůl do mapy']] as const
$('#o').innerHTML = `<div class="top">${logo}</div><div class="cap"><b></b></div>
<div class="rok27"><i>Šťastný nový rok</i><b>2027</b></div>
<ul class="more pet">${five.map(([s, t]) => `<li>${mark(s, 46)}<span>${t}</span></li>`).join('')}</ul>
<div class="logo">${logo}</div><div class="slogan">Hraj s námi!</div><div class="go web">Odkaz v profilu</div><div class="wipe"></div>`

const FULL = { x: 0, y: 170, w: 540, h: 510 }, LOW = { x: 0, y: 400, w: 540, h: 360 }, HIGH = { x: 0, y: 168, w: 540, h: 170 }
const sign = at('cedule') - 0.25, quiz = at('otazky') - 0.25, end = at('konec') - 0.25
roll([
  [0, () => { stand(3); view(0.3, 1.85, 3.8, 3.4, LOW, true); mood('joy'); world.confetti() }],
  [1.1, () => { mood('joy'); world.confetti() }],
  [sign, () => { stand(0); view(1.95, 2.6, 6.4, 6.6, FULL, true); mood('wave') }],
  [quiz, () => { stand(FINISH); view(1.1, 2.2, 6, 4.6, HIGH, true); mood('wave') }],
  [end, () => { stand(3); view(0.3, 1.9, 4.4, 3.9, { x: 0, y: 316, w: 540, h: 290 }, true); mood('wave') }],
  [said('konec').to - 1, () => { mood('joy'); world.confetti() }],
], [sign, quiz, end], end, (t) => {
  pop($('.rok27'), t, 0, sign)
  document.querySelectorAll<HTMLElement>('.pet li').forEach((e, k) => pop(e, t, at('otazky') + k * 0.3, end))
  pop($('.logo'), t, end + 0.15); pop($('.slogan'), t, at('konec') - 0.02); pop($('.web'), t, at('konec') + 0.9)
}, ['.rok27', '.pet', '.slogan', '.web'])
