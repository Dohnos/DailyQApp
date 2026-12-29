import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import type { RegionId } from '../../shared/types.ts'
import geo from '../../shared/regions.geo.json'

const LON0 = 12.02, LAT1 = 51.13, K = 100, COS = Math.cos((49.8 * Math.PI) / 180)
export const MAP_W = (18.93 - LON0) * COS * K, MAP_H = (LAT1 - 48.48) * K
export const project = (lat: number, lon: number) => ({ x: (lon - LON0) * COS * K, y: (LAT1 - lat) * K })
const unproject = (x: number, y: number) => ({ lat: LAT1 - y / K, lon: x / K / COS + LON0 })

const PATHS = Object.entries(geo as unknown as Record<RegionId, [number, number][][]>).map(([id, rings]) => ({
  id: id as RegionId,
  d: rings.map((r) => 'M' + r.map(([lon, lat]) => { const p = project(lat, lon); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}` }).join('L') + 'Z').join(''),
}))
const CITIES = [['Praha', 50.0875, 14.4213], ['Brno', 49.1951, 16.6068], ['Ostrava', 49.8209, 18.2625], ['Plzeň', 49.7384, 13.3736]] as const

export interface Pin { lat: number; lon: number }

/** Hůl zapíchnutá špičkou do bodu 0,0. */
export const Stick = ({ small }: { small?: boolean }) => (
  <g transform={small ? 'scale(.62)' : undefined}>
    <ellipse cx="3" cy="1" rx="9" ry="3" fill="#10261a" opacity=".28" />
    <g transform="rotate(14)" className="stick">
      <path d="M0 0-2-8h4z" fill="#8c969d" />
      <path d="M0-7V-52a7.500 7.500 0 0 1 15 0" fill="none" stroke="#5f3a1a" strokeWidth="7.500" strokeLinecap="round" />
      <path d="M0-7V-52a7.500 7.500 0 0 1 15 0" fill="none" stroke="#b67a42" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M-4.500-30h9v8h-9z" fill="#e0ab22" stroke="#5f3a1a" /><path d="M-4.500-42h9v8h-9z" fill="#dfe5e8" stroke="#5f3a1a" />
    </g>
  </g>
)

export function CzechMap({ label, pin, onPin, visited, hideCity, children }: {
  label: string; pin?: Pin | null; onPin?: (p: Pin) => void; visited?: Set<RegionId>; hideCity?: string; children?: ReactNode
}) {
  const ref = useRef<SVGSVGElement>(null)
  const at = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect(), k = Math.min(r.width / MAP_W, r.height / MAP_H)
    const x = (e.clientX - r.left - (r.width - MAP_W * k) / 2) / k, y = (e.clientY - r.top - (r.height - MAP_H * k) / 2) / k
    onPin!(unproject(Math.min(MAP_W, Math.max(0, x)), Math.min(MAP_H, Math.max(0, y))))
  }
  const key = (e: KeyboardEvent) => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!m) return
    e.preventDefault()
    const p = pin ? project(pin.lat, pin.lon) : { x: MAP_W / 2, y: MAP_H / 2 }, s = e.shiftKey ? 20 : 4
    onPin!(unproject(Math.min(MAP_W, Math.max(0, p.x + m[0]! * s)), Math.min(MAP_H, Math.max(0, p.y + m[1]! * s))))
  }
  const p = pin && project(pin.lat, pin.lon)
  return (
    <svg ref={ref} className={onPin ? 'map live' : 'map'} viewBox={`0 0 ${MAP_W} ${MAP_H}`} role={onPin ? 'application' : 'img'} aria-label={label} tabIndex={onPin ? 0 : undefined}
      onKeyDown={onPin && key}
      onPointerDown={onPin && ((e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e) })}
      onPointerMove={onPin && ((e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e) })}>
      <g className="edge">{PATHS.map((r) => <path key={r.id} d={r.d} fillRule="evenodd" />)}</g>
      <g className="regions">{PATHS.map((r) => <path key={r.id} d={r.d} fillRule="evenodd" className={visited?.has(r.id) ? 'been' : undefined} />)}</g>
      {CITIES.filter(([n]) => n !== hideCity).map(([n, lat, lon]) => { const c = project(lat, lon); return <g key={n} className="city"><circle cx={c.x} cy={c.y} r="2.600" /><text x={c.x} y={c.y - 6} textAnchor="middle">{n}</text></g> })}
      {children}
      {p && <g transform={`translate(${p.x} ${p.y})`} pointerEvents="none"><Stick /></g>}
    </svg>
  )
}
