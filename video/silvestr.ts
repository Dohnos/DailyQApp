import './start.css'
import './silvestr.css'
import { FINISH } from '../src/scene/World.ts'
import { $, at, pop, said, studio } from './studio.ts'

const { world, stand, view, mood, walk: go, roll } = await studio({ id: 'silvestr', name: '2027', landmark: 'hrad' }, { hlava: 'cylindr', krk: 'motylek', partak: 'kapr' })
const night = document.documentElement.style
night.setProperty('--sky1', '#141b3f'); night.setProperty('--sky2', '#26336b')
$('#o').innerHTML = `<div class="top"><span>Český</span> Pepík</div><div class="cap"><b></b></div>
<div class="pocet za"><i>Startujeme</i><b>1. 1. 2027</b><i>hned po půlnoci</i></div>
<div class="rok27"><i>Šťastný nový rok</i><b>2027</b></div>
<div class="logo"><span>Český</span><br>Pepík</div><div class="slogan">Hraj s námi!</div><div class="go web">Odkaz v profilu a popisku</div><div class="wipe"></div>`

const FULL = { x: 0, y: 170, w: 540, h: 510 }, LOW = { x: 0, y: 372, w: 540, h: 380 }
const year = at('rok') - 0.25, walk = at('denne') - 0.25, end = at('konec') - 0.25, stop = said('konec').to

/** Ohňostroj: každá raketa má svůj čas, místo a barvu, obraz tak závisí jen na čase filmu. */
const sky = ($('#ohne') as HTMLCanvasElement).getContext('2d')!, COLORS = ['#ffd84a', '#ff6b5e', '#8fd3ff', '#9be27a', '#ffffff', '#ffa0d0']
const chance = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
const rockets = [[0.3, 2], ...Array.from({ length: 60 }, (_, i) => [year + 0.1 + i * 0.27, 1])].map(([from, size], i) => ({ from: from!, size: size! * (0.75 + chance(i) * 0.5), x: 90 + chance(i + 90) * 900, y: 250 + chance(i + 180) * 560, color: COLORS[i % COLORS.length]! }))
function fireworks(t: number) {
  sky.clearRect(0, 0, 1080, 1920); sky.lineCap = 'round'
  rockets.forEach(({ from, size, x, y, color }, i) => {
    const age = t - from
    if (age < 0 || age > 1.6) return
    sky.strokeStyle = sky.fillStyle = color
    if (age < 0.35) { // stoupá
      const up = 1000 - (1000 - y) * (age / 0.35)
      sky.globalAlpha = 0.8; sky.lineWidth = 6; sky.beginPath(); sky.moveTo(x, up); sky.lineTo(x, up + 70); sky.stroke()
      return
    }
    const p = (age - 0.35) / 1.25, reach = (1 - (1 - p) ** 3) * 250 * size, tail = reach * (0.55 + p * 0.4)
    sky.globalAlpha = 1 - p ** 2; sky.lineWidth = 11 * (1 - p * 0.6)
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + i, r = k % 2 ? 1 : 0.68, fall = p * p * 70
      sky.beginPath(); sky.moveTo(x + Math.cos(a) * tail * r, y + Math.sin(a) * tail * r + fall * 0.7); sky.lineTo(x + Math.cos(a) * reach * r, y + Math.sin(a) * reach * r + fall); sky.stroke()
    }
  })
  sky.globalAlpha = 1
}

roll([
  [0, () => { stand(3); view(0.4, 1.9, 4.2, 3.7, LOW, true); mood('wave') }],
  [year, () => { stand(3); view(0.4, 1.9, 4, 3.5, LOW, true); mood('joy'); world.confetti() }],
  [at('rok') + 1.1, () => { mood('joy'); world.confetti() }],
  [walk, () => { go(2, FINISH); view(0.8, 2.2, 5.2, 4.8, FULL, true, 1) }],
  [end, () => { stand(3); view(0.3, 1.9, 4.4, 3.9, { x: 0, y: 316, w: 540, h: 290 }, true); mood('wave') }],
  [stop - 1, () => { mood('joy'); world.confetti() }],
], [year, walk, end], end, (t) => {
  fireworks(t)
  pop($('.za'), t, 0, year); pop($('.rok27'), t, at('rok') - 0.05, walk)
  pop($('.logo'), t, end + 0.15); pop($('.slogan'), t, at('konec') - 0.02); pop($('.web'), t, at('konec') + 0.9)
}, ['.za', '.rok27', '.slogan', '.web'])
