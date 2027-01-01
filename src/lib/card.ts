import logo from '../../brand/logo/logo.svg'
import { MAX_TOTAL, tierOf } from '../../shared/scoring.ts'
import type { Gear } from '../../shared/shop.ts'
import type { DayResult } from '../../shared/types.ts'
import { drawBadge, TIER_NAME } from '../scene/badge.ts'
import type { Season } from '../scene/kit.ts'
import { snapshot } from '../scene/PepikStage.ts'
import { FONT } from '../scene/World.ts'

const W = 1080, H = 1920, INK = '#1d2438', HEAD = 'Sansita, "Trebuchet MS", sans-serif'
const GROUND: Record<Season, [near: string, far: string, tree: string]> = {
  zima: ['#ffffff', '#e3eff5', '#2f6b57'], jaro: ['#9ccf6c', '#b9de8e', '#3f8f4f'], leto: ['#86c65a', '#a9d67f', '#2f7d46'], podzim: ['#d9b45a', '#e6cc85', '#b5622b'],
}
const MARKS = ['#1c5fa8', '#cf2a27', '#23804a', '#f4b90a', '#8a5a2b']

const picture = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })

/** Výsledek dne jako obrázek 9:16 do story. Nesmí prozradit žádnou odpověď, proto zná jen body, štítek a název obce. Nahoře 190 a dole 300 bodů je volných, tam má Instagram svoje ovládání. */
export async function resultCard(r: DayResult, gear: Gear, season: Season): Promise<File> {
  await Promise.all(['800 60px Sansita', '600 40px "Signika Variable"', '700 40px "Signika Variable"'].map((f) => document.fonts.load(f, 'ŘĚŠ 0123'))).catch(() => {})
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!, [near, far, tree] = GROUND[season]
  const text = (s: string, x: number, y: number, font: string, color = INK, align: CanvasTextAlign = 'center') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); return g.measureText(s).width }
  const disc = (x: number, y: number, rad: number, color: string) => { g.beginPath(); g.arc(x, y, rad, 0, 7); g.fillStyle = color; g.fill() }
  const box = (x: number, y: number, w: number, h: number, color: string, line = 7) => { g.beginPath(); g.roundRect(x, y, w, h, 12); g.fillStyle = color; g.fill(); g.lineWidth = line; g.strokeStyle = INK; g.stroke() }

  // obloha s kruhy kolem slunce, kopce a stromy
  g.fillStyle = '#7fb9da'; g.fillRect(0, 0, W, H)
  disc(270, 560, 880, '#a5cfe4'); disc(270, 560, 640, '#cfe6f0'); disc(270, 560, 410, '#e6f2f7'); disc(270, 560, 210, '#fff3cf')
  const hill = (x: number, y: number, rx: number, ry: number, color: string) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = color; g.fill() }
  const fir = (x: number, y: number, h: number) => {
    g.fillStyle = '#6b4526'; g.fillRect(x - h * 0.04, y - h * 0.12, h * 0.08, h * 0.14)
    for (const [k, w] of [[0.08, 0.3], [0.32, 0.24], [0.56, 0.17]] as const) {
      const b = y - h * k, t = b - h * 0.42
      g.beginPath(); g.moveTo(x - h * w, b); g.lineTo(x, t); g.lineTo(x + h * w, b); g.closePath(); g.fillStyle = tree; g.fill()
      if (season === 'zima') { g.beginPath(); g.moveTo(x - h * w * 0.52, t + h * 0.22); g.lineTo(x, t); g.lineTo(x + h * w * 0.52, t + h * 0.22); g.lineTo(x + h * w * 0.18, t + h * 0.17); g.lineTo(x - h * w * 0.12, t + h * 0.24); g.closePath(); g.fillStyle = '#fff'; g.fill() }
    }
  }
  hill(880, 1060, 760, 330, far); hill(60, 1090, 620, 300, far)
  for (const [x, y, h] of [[60, 860, 250], [190, 830, 190], [1015, 820, 260], [905, 795, 180], [590, 850, 170]] as const) fir(x, y, h)
  hill(540, 1700, 1250, 860, near)

  // Pepík hráče, jak ho má oblečeného, a štítek z dneška
  const me = snapshot(gear, season, 'cely', 760)
  if (me) { g.fillStyle = '#1d243822'; g.beginPath(); g.ellipse(292, 968, 190, 30, 0, 0, 7); g.fill(); g.drawImage(me, -74, 322, 700, 700) }
  const badge = document.createElement('canvas'); drawBadge(badge, r.place.name, r.place.landmark, tierOf(r.total), 2)
  g.save(); g.translate(752, 690); g.rotate(0.05); g.shadowColor = '#1d243855'; g.shadowBlur = 26; g.shadowOffsetY = 14; g.drawImage(badge, -230, -276, 460, 552); g.restore()

  // logo na tabulce
  const mark = await picture(logo).catch(() => null)
  box(296, 196, 488, 134, '#fff')
  if (mark) g.drawImage(mark, 322, 212, 436, 436 * 449 / 1836); else text('Český Pepík', 540, 286, `800 72px ${HEAD}`)

  // karta s výsledkem
  box(70, 984, 940, 436, '#fff')
  const total = String(r.total), big = `800 190px ${HEAD}`, small = `600 62px ${FONT}`
  g.font = big; const a = g.measureText(total).width; g.font = small; const b = g.measureText(`z ${MAX_TOTAL}`).width, x = (W - a - b - 22) / 2
  text(total, x, 1154, big, INK, 'left'); text(`z ${MAX_TOTAL}`, x + a + 22, 1154, small, '#525a70', 'left')
  text(`${TIER_NAME[tierOf(r.total)]} štítek, ${r.number}. den cesty`, 540, 1232, `600 46px ${FONT}`)
  const cell = 172, left = (W - cell * 5) / 2
  g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(left, 1274, cell * 5, 104)
  r.points.forEach((p, i) => {
    const l = left + i * cell, n = String(p), font = `700 46px ${FONT}`
    if (i) { g.beginPath(); g.moveTo(l, 1274); g.lineTo(l, 1378); g.stroke() }
    g.font = font; const s = l + (cell - 50 - 10 - g.measureText(n).width) / 2
    g.fillStyle = INK; g.fillRect(s, 1301, 50, 50); g.fillStyle = '#fff'; g.fillRect(s + 4, 1305, 42, 42); g.fillStyle = MARKS[i]!
    if (i === 4) { g.beginPath(); g.moveTo(s + 25, 1311); g.lineTo(s + 41, 1340); g.lineTo(s + 9, 1340); g.fill() } else g.fillRect(s + 4, 1319, 42, 15)
    text(n, s + 60, 1342, font, INK, 'left')
  })

  // směrovka na hru
  const arrow = (i: number, color: string) => { g.beginPath(); g.moveTo(70 + i, 1446 + i); g.lineTo(944 - i * 0.5, 1446 + i); g.lineTo(1010 - i * 1.3, 1526); g.lineTo(944 - i * 0.5, 1606 - i); g.lineTo(70 + i, 1606 - i); g.closePath(); g.fillStyle = color; g.fill() }
  arrow(0, '#cf2a27'); arrow(9, '#fff'); arrow(14, '#cf2a27')
  text('Dáš víc? Hraj se mnou', 512, 1504, `600 42px ${FONT}`, '#fff'); text('ceskypepik.cz', 512, 1572, `800 66px ${HEAD}`, '#fff')

  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.93))
  if (!blob) throw new Error('Obrázek se nepovedlo vyrobit')
  return new File([blob], `cesky-pepik-${r.date}.jpg`, { type: 'image/jpeg' })
}
