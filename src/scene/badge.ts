import type { LandmarkId } from '../../shared/types.ts'
import type { Tier } from '../../shared/scoring.ts'
import { FONT, signLines } from './World.ts'

export const METAL: Record<Tier, [string, string, string]> = {
  bronz: ['#f0b583', '#b5713c', '#7d4a22'],
  stribro: ['#ffffff', '#b4bec6', '#747f88'],
  zlato: ['#ffeb9a', '#e0ab22', '#96680a'],
}
export const TIER_NAME: Record<Tier, string> = { bronz: 'Bronzový', stribro: 'Stříbrný', zlato: 'Zlatý' }

type Source = (l: LandmarkId, bare?: boolean) => HTMLCanvasElement | undefined
let source: Source | null = null
const waiting = new Set<() => void>()
const cache = new Map<LandmarkId, HTMLCanvasElement>()
/** Obrázky kreslí 3D scéna. Až je připravená, štítky se překreslí. */
export const setPortraitSource = (f: Source) => { source = f; waiting.forEach((w) => w()) }
export const onPortraits = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f) } }
function portrait(l: LandmarkId) {
  let c = cache.get(l)
  if (!c && source && (c = source(l))) cache.set(l, c)
  return c
}

/** Černý obrys dominanty: ochutnávka zítřka, která neprozradí jméno. */
export function drawShadow(c: HTMLCanvasElement, l: LandmarkId) {
  const p = source?.(l, true)
  if (!p) return
  c.width = c.height = 420
  const g = c.getContext('2d')!
  g.drawImage(p, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1d2438'; g.fillRect(0, 0, 420, 420)
}

/** Plechový štítek na hůl, 300 × 360, pro tisk a sdílení `scale`krát větší. */
export function drawBadge(c: HTMLCanvasElement, name: string, landmark: LandmarkId, tier: Tier, scale = 1) {
  c.width = 300 * scale; c.height = 360 * scale
  const g = c.getContext('2d')!, [hi, mid, lo] = METAL[tier]
  g.scale(scale, scale)
  const shape = (i: number) => {
    g.beginPath(); g.moveTo(22 + i, 40 + i)
    g.quadraticCurveTo(86, 38 + i, 150, 8 + i * 1.1); g.quadraticCurveTo(214, 38 + i, 278 - i, 40 + i)
    g.lineTo(278 - i, 214); g.quadraticCurveTo(272 - i, 300 - i, 150, 352 - i * 1.15); g.quadraticCurveTo(28 + i, 300 - i, 22 + i, 214); g.closePath()
  }
  // ražený plech: světlá hrana vlevo, stín vpravo, inkoustový obrys
  shape(0); g.fillStyle = mid; g.fill()
  g.save(); shape(0); g.clip(); g.fillStyle = hi; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(40, 360); g.lineTo(0, 360); g.fill(); g.restore()
  shape(0); g.lineWidth = 5; g.strokeStyle = '#1d2438'; g.stroke()
  g.save(); shape(17); g.clip()
  g.fillStyle = '#8fd0ee'; g.fillRect(0, 0, 300, 360); g.fillStyle = '#c4e8f6'; g.beginPath(); g.arc(206, 92, 118, 0, 7); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(206, 92, 62, 0, 7); g.fill()
  g.fillStyle = '#86c65a'; g.fillRect(0, 226, 300, 140)
  const p = portrait(landmark)
  if (p) g.drawImage(p, 18, 12, 264, 264)
  g.restore()
  shape(17); g.lineWidth = 4; g.strokeStyle = '#1d2438'; g.stroke()
  // stuha s názvem
  g.fillStyle = lo; g.beginPath(); g.moveTo(2, 244); g.lineTo(24, 250); g.lineTo(24, 296); g.lineTo(2, 300); g.lineTo(14, 272); g.closePath(); g.fill()
  g.beginPath(); g.moveTo(298, 244); g.lineTo(276, 250); g.lineTo(276, 296); g.lineTo(298, 300); g.lineTo(286, 272); g.closePath(); g.fill()
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 236, 272, 54, 9); g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#1d2438'; g.stroke()
  g.fillStyle = '#1d2438'; g.textAlign = 'center'; g.textBaseline = 'middle'
  const lines = signLines(name)
  let size = lines.length > 1 ? 22 : 38
  do g.font = `700 ${size}px ${FONT}`; while (Math.max(...lines.map((l) => g.measureText(l).width)) > 252 && --size > 12)
  lines.forEach((l, i) => g.fillText(l, 150, lines.length > 1 ? 254 + i * 21 : 265))
}
