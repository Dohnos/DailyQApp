import type { ReactNode } from 'react'
import type { Visit } from '../../shared/players.ts'
import { REGIONS } from '../../shared/regions.ts'
import type { RegionId } from '../../shared/types.ts'
import { project } from '../../shared/map.ts'
import { CzechMap } from './CzechMap.tsx'

/** Kde všude hráč byl: počty, mapa se špendlíky a obce podle krajů. `children` patří hned pod mapu. */
export function Journey({ places, children }: { places: Visit[]; children?: ReactNode }) {
  const regions = (Object.keys(REGIONS) as RegionId[]).map((id) => ({ id, list: places.filter((p) => p.region === id) }))
  const been = regions.filter((r) => r.list.length), rest = regions.filter((r) => !r.list.length)
  const names = places.length <= 12
  return (
    <div className="journey">
      <dl><div><dt>{places.length === 1 ? 'navštívená obec' : 'navštívených obcí a měst'}</dt><dd>{places.length}</dd></div><div><dt>{been.length === 1 ? 'kraj ze 14' : 'krajů ze 14'}</dt><dd>{been.length}</dd></div></dl>
      <CzechMap label={`Mapa navštívených míst: ${places.map((p) => p.name).join(', ') || 'zatím žádná'}`} visited={new Set(been.map((r) => r.id))}>
        {places.map((v) => { if (v.lat === undefined || v.lon === undefined) return null; const p = project(v.lat, v.lon); return <g key={v.id} className="spot" transform={`translate(${p.x} ${p.y})`}><circle r="5.5" />{names && <text y="16" textAnchor={p.x < 60 ? 'start' : p.x > 390 ? 'end' : 'middle'}>{v.name}</text>}</g> })}
      </CzechMap>
      {children}
      {been.length > 0 && <ul className="been-list">{been.map((r) => <li key={r.id}><b>{REGIONS[r.id]}</b>{r.list.map((p) => p.name).join(', ')}</li>)}</ul>}
      {rest.length > 0 && <p className="note">Zbývá navštívit: {rest.map((r) => REGIONS[r.id]).join(', ')}.</p>}
      <p className="credit">Hranice krajů © přispěvatelé <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></p>
    </div>
  )
}
