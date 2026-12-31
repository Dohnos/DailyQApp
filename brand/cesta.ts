import geo from '../shared/regions.geo.json'
import type { RegionId } from '../shared/types.ts'
import { MAP_H, MAP_W, project } from '../src/ui/CzechMap.tsx'

/** Kolik je v Česku obcí a kolik let potrvá projít je všechny, každý den jednu. */
export const TOWNS = 6258, YEARS = 17
type Spot = readonly [lat: number, lon: number]
/** Pořadí krajů podle projekt.md, počet obcí a přibližná čára cesty. Skutečná trasa jde od vesnice k vesnici, tolik zákrutů by na obrázku splynulo. */
const LEGS: [RegionId[], number, Spot[]][] = [
  [['KVK'], 134, [[50.235, 12.168], [50.08, 12.4], [49.98, 12.8], [50.27, 12.72], [50.36, 13.02], [50.1, 13.08]]],
  [['PLK'], 501, [[49.97, 13.35], [49.8, 12.75], [49.66, 13.35], [49.42, 12.95], [49.42, 13.55], [49.15, 13.4]]],
  [['JHC'], 624, [[49.1, 13.85], [49.42, 14.2], [48.82, 14.1], [48.75, 14.65], [49.2, 14.65], [49.08, 15.3], [49.42, 14.95]]],
  [['STC', 'PHA'], 1145, [[49.68, 14.85], [49.6, 14.15], [49.85, 13.9], [50.08, 14.43], [49.9, 15.2], [50.28, 15], [50.4, 14.6], [50.18, 13.85]]],
  [['ULK'], 354, [[50.3, 13.4], [50.56, 13.65], [50.42, 14.1], [50.68, 14], [50.9, 14.4]]],
  [['LBK'], 215, [[50.68, 14.6], [50.82, 15.05], [50.58, 15.15], [50.72, 15.45]]],
  [['HKK'], 448, [[50.5, 15.65], [50.28, 15.4], [50.28, 15.9], [50.58, 16.2], [50.2, 16.35]]],
  [['PAK'], 451, [[50.05, 15.75], [49.85, 15.95], [50, 16.45], [49.72, 16.5]]],
  [['VYS'], 704, [[49.62, 15.95], [49.68, 15.35], [49.35, 15.2], [49.42, 15.7], [49.08, 15.7], [49.28, 16.15]]],
  [['JHM'], 673, [[49.42, 16.6], [49.02, 16.15], [48.85, 16.6], [49.18, 16.95], [48.95, 17.4]]],
  [['ZLK'], 307, [[49.08, 17.7], [49.32, 17.42], [49.18, 17.95], [49.45, 18.1]]],
  [['OLK'], 402, [[49.48, 17.6], [49.55, 17.05], [49.88, 16.9], [50.2, 17.1]]],
  [['MSK'], 300, [[50.12, 17.55], [49.8, 17.5], [49.92, 18.05], [49.65, 18.1], [49.82, 18.5], [49.55, 18.84]]],
]
const spots = LEGS.flatMap(([, , s], leg) => s.map(([lat, lon]) => ({ ...project(lat, lon), leg })))
/** Hladká křivka přes všechny body, rozdělená po krajích. */
const curves = LEGS.map((_, leg) => {
  let d = ''
  spots.forEach((b, i) => {
    const a = spots[i - 1]
    if (b.leg !== leg || !a) return
    const p = spots[i - 2] ?? a, q = spots[i + 1] ?? b, k = 1 / 6, n = (v: number) => v.toFixed(1)
    d += `${d ? '' : `M${n(a.x)} ${n(a.y)}`}C${n(a.x + (b.x - p.x) * k)} ${n(a.y + (b.y - p.y) * k)} ${n(b.x - (q.x - a.x) * k)} ${n(b.y - (q.y - a.y) * k)} ${n(b.x)} ${n(b.y)}`
  })
  return d
})
const shape = (id: RegionId) => (geo as unknown as Record<RegionId, [number, number][][]>)[id].map((r) => 'M' + r.map(([lon, lat]) => { const p = project(lat, lon); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}` }).join('L') + 'Z').join('')

/** Mapa Česka s čárou celé cesty. */
export const journey = () => `<svg class="cesta" viewBox="-8 -8 ${MAP_W + 16} ${MAP_H + 16}"><g class="okraj">${LEGS.flatMap(([ids]) => ids).map((id) => `<path d="${shape(id)}"/>`).join('')}</g>${LEGS.map(([ids], leg) => ids.map((id) => `<path class="kraj" data-leg="${leg}" d="${shape(id)}" fill-rule="evenodd"/>`).join('')).join('')}<g class="podklad">${curves.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</g><g class="cara">${curves.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</g></svg>`

/** Nakreslí cestu po daný díl (0 až 1) a vrátí místo v obrázku, kam Pepík došel. */
export function walkTo(svg: SVGSVGElement, part: number): DOMPoint {
  const lines = [...svg.querySelectorAll<SVGPathElement>('.cara path')], under = svg.querySelectorAll<SVGPathElement>('.podklad path')
  let from = 0, end = lines[0]!.getPointAtLength(0)
  LEGS.forEach(([, towns], i) => {
    const k = Math.min(1, Math.max(0, (part * TOWNS - from) / towns)); from += towns
    for (const p of [lines[i]!, under[i]!]) { p.style.strokeDasharray = `${k} 2`; p.style.visibility = k ? 'visible' : 'hidden' }
    svg.querySelectorAll(`[data-leg="${i}"]`).forEach((e) => e.classList.toggle('hotovo', k > 0))
    if (k) end = lines[i]!.getPointAtLength(lines[i]!.getTotalLength() * k)
  })
  return end.matrixTransform(svg.getScreenCTM()!)
}
