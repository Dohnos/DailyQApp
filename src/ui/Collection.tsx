import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { visits } from '../../shared/players.ts'
import type { DayResult } from '../../shared/types.ts'
import { tierOf } from '../../shared/scoring.ts'
import { drawBadge, onPortraits, TIER_NAME } from '../scene/badge.ts'
import { StickScene } from '../scene/StickScene.ts'
import { Journey } from './Journey.tsx'

const MONTHS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec']
const monthName = (m: string) => `${MONTHS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`
export const czDate = (d: string) => `${+d.slice(8)}.\u00a0${+d.slice(5, 7)}.\u00a0${d.slice(0, 4)}`

export function Badge({ r }: { r: { total: number; place: Pick<DayResult['place'], 'name' | 'landmark'> } }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const draw = () => { if (ref.current) drawBadge(ref.current, r.place.name, r.place.landmark, tierOf(r.total)) }
    draw()
    return onPortraits(draw)
  }, [r])
  return <canvas ref={ref} width={300} height={360} className="badge" role="img" aria-label={`${TIER_NAME[tierOf(r.total)]} štítek ${r.place.name}`} />
}

/** Přehled všech projitých obcí je samostatná stránka ze serveru, v ukázce z jednoho souboru není. */
const AllTowns = () => import.meta.env.VITE_PREVIEW === '1' ? null : <div className="towns"><a className="go plain" href="/obce">Kudy Pepík prošel</a><p className="note">Všechny obce na cestě a jak se v nich hráčům dařilo.</p></div>

export function CollectionPage({ history }: { history: DayResult[] }) {
  const [tab, setTab] = useState<'hul' | 'mapa'>('hul')
  const tabs = <div className="switch" role="group" aria-label="Sbírka"><button aria-pressed={tab === 'hul'} onClick={() => setTab('hul')}>Štítky</button><button aria-pressed={tab === 'mapa'} onClick={() => setTab('mapa')}>Mapa cest</button></div>
  return tab === 'hul' ? <StickPage history={history} tabs={tabs} /> : <MapPage history={history} tabs={tabs} />
}

function StickPage({ history, tabs }: { history: DayResult[]; tabs: ReactNode }) {
  const months = useMemo(() => [...new Set(history.map((r) => r.date.slice(0, 7)))].reverse(), [history])
  const [month, setMonth] = useState(months[0])
  const shown = useMemo(() => history.filter((r) => r.date.startsWith(month ?? '-')), [history, month])
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<StickScene | null>(null)
  useEffect(() => {
    try { scene.current = new StickScene(canvas.current!) } catch { return }
    return () => { scene.current?.dispose(); scene.current = null }
  }, [])
  useEffect(() => {
    const draw = () => scene.current?.show(shown)
    draw()
    return onPortraits(draw)
  }, [shown])
  return (
    <div className="page stickpage">
      <div className="window"><canvas ref={canvas} className="stage" aria-hidden="true" /></div>
      <section>
        {tabs}
        <h1>Moje hůl</h1>
        {history.length === 0
          ? <p>Zatím je holá. První štítek dostaneš hned po dnešní cestě, ať dopadne jakkoli.</p>
          : <>
            <p>Každý měsíc jedna hůl. Otáčej s ní tažením do stran.</p>
            {months.length > 1 && <div className="tabs" role="group" aria-label="Měsíc">{months.map((m) => <button key={m} aria-pressed={m === month} onClick={() => setMonth(m)}>{monthName(m)}</button>)}</div>}
            <h2>{month && monthName(month)}</h2>
            <ul className="badges">{shown.map((r) => <li key={r.date}><Badge r={r} /><b>{r.place.slug ? <a href={`/obec-${r.place.slug}`}>{r.place.name}</a> : r.place.name}</b><span>{czDate(r.date)}</span><span>{r.total} bodů</span></li>)}</ul>
          </>}
        <AllTowns />
      </section>
    </div>
  )
}

function MapPage({ history, tabs }: { history: DayResult[]; tabs: ReactNode }) {
  const places = useMemo(() => visits(history), [history])
  return <div className="page mappage"><section>{tabs}<h1>Kudy jsme šli</h1><Journey places={places}><AllTowns /></Journey></section></div>
}
