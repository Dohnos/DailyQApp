import { useState, type CSSProperties } from 'react'
import type { AnswerRecord, PublicQuestion, RawAnswer } from '../../shared/types.ts'
import { HINT_POINTS } from '../../shared/scoring.ts'
import { BulbIcon, CheckIcon, CrossIcon } from './icons.tsx'
import { project } from '../../shared/map.ts'
import { CzechMap, type Pin } from './CzechMap.tsx'

type Of<K extends PublicQuestion['kind']> = Extract<PublicQuestion, { kind: K }>
interface Props<Q> { q: Q; record?: AnswerRecord; busy: boolean; onAnswer: (raw: RawAnswer) => void; placeName: string }

const state = (i: number, record?: AnswerRecord) => {
  if (!record || !('correct' in record.solution) || !('choice' in record.raw)) return ''
  return i === record.solution.correct ? 'ok' : i === record.raw.choice ? 'no' : 'dim'
}
const Verdict = ({ s }: { s: string }) => (s === 'ok' ? <span className="mark"><CheckIcon /><i>správně</i></span> : s === 'no' ? <span className="mark"><CrossIcon /><i>tvoje odpověď</i></span> : null)

export function Arrows({ q, record, busy, onAnswer }: Props<Of<'ab'>>) {
  return (
    <div className="arrows">
      {q.options.map((o, i) => {
        const s = state(i, record)
        return <button key={o} className={`arrow ${i ? 'right' : 'left'} ${s}`} disabled={busy || !!record} onClick={() => onAnswer({ kind: 'ab', choice: i })}><b>{'AB'[i]}</b><span>{o}</span><Verdict s={s} /></button>
      })}
    </div>
  )
}

export function Choices({ q, record, busy, onAnswer }: Props<Of<'choice'>>) {
  return (
    <div className="choices">
      {q.options.map((o, i) => {
        const s = state(i, record)
        return <button key={o} className={`plate ${s}`} disabled={busy || !!record} onClick={() => onAnswer({ kind: 'choice', choice: i })}><span>{o}</span><Verdict s={s} /></button>
      })}
    </div>
  )
}

export function Write({ q, record, busy, onAnswer }: Props<Of<'write'>>) {
  const [text, setText] = useState('')
  const [hint, setHint] = useState(false)
  const letters = q.length === 1 ? 'písmeno' : q.length < 5 ? 'písmena' : 'písmen'
  if (record) {
    const raw = record.raw.kind === 'write' ? record.raw.text : ''
    return (
      <div className="written">
        <p className={record.points ? 'ok' : 'no'}><small>Tvoje odpověď</small>{raw || '…'}</p>
        {!record.points && record.solution.kind === 'write' && <p className="ok"><small>Správně</small>{record.solution.answer}</p>}
      </div>
    )
  }
  return (
    <form className="write" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAnswer({ kind: 'write', text: text.trim(), hint }) }}>
      <label htmlFor="odpoved">Napiš odpověď ({q.length} {letters})</label>
      <input id="odpoved" value={text} onChange={(e) => setText(e.target.value)} maxLength={60} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder={hint ? `${q.first}…` : ''} />
      <div className="row">
        {hint ? <p className="note">Začíná na <strong>{q.first}</strong></p> : <button type="button" className="quiet" onClick={() => setHint(true)}><BulbIcon />První písmeno (max. {HINT_POINTS} b.)</button>}
        <button className="go" disabled={busy || !text.trim()}>Odpovědět</button>
      </div>
      <p className="note">Háčky, čárky ani malý překlep nevadí.</p>
    </form>
  )
}

export function Slider({ q, record, busy, onAnswer }: Props<Of<'slider'>>) {
  const [v, setV] = useState(Math.round((q.min + q.max) / 2))
  const [touched, setTouched] = useState(false)
  const value = record?.raw.kind === 'slider' ? record.raw.value : v
  const at = (x: number) => ((x - q.min) / (q.max - q.min)) * 100
  const set = (x: number) => { setV(Math.min(q.max, Math.max(q.min, x))); setTouched(true) }
  const answer = record?.solution.kind === 'slider' ? record.solution.answer : null
  return (
    <div className="slider">
      <div className="dial">
        <button aria-label="O jednu méně" disabled={!!record} onClick={() => set(v - 1)}>−</button>
        <output htmlFor="posuvnik">{value}{q.unit && <small> {q.unit}</small>}</output>
        <button aria-label="O jednu více" disabled={!!record} onClick={() => set(v + 1)}>+</button>
      </div>
      <div className="track" style={{ '--v': `${at(value)}%` } as CSSProperties}>
        <input id="posuvnik" type="range" aria-label="Tvůj tip" min={q.min} max={q.max} value={value} disabled={!!record} onChange={(e) => set(+e.target.value)} />
        {answer !== null && <span className="flag" style={{ left: `clamp(34px, ${at(answer)}%, calc(100% - 34px))` }}>{answer}{q.unit && ` ${q.unit}`}</span>}
      </div>
      <div className="ends"><span>{q.min}</span><span>{q.max}</span></div>
      {!record && <button className="go" disabled={busy || !touched} onClick={() => onAnswer({ kind: 'slider', value: v })}>{touched ? 'Potvrdit tip' : 'Posuň jezdcem'}</button>}
    </div>
  )
}

export function MapPick({ record, busy, onAnswer, placeName }: Props<Of<'map'>>) {
  const [pin, setPin] = useState<Pin | null>(null)
  const sol = record?.solution.kind === 'map' ? record.solution : null
  const shown = record?.raw.kind === 'map' ? record.raw : pin
  const a = shown && project(shown.lat, shown.lon), b = sol && project(sol.lat, sol.lon)
  return (
    <div className="mapq">
      <CzechMap label={record ? `Mapa Česka, ${placeName}` : 'Mapa Česka. Ťukni, nebo posouvej hůl šipkami.'} pin={shown} onPin={record ? undefined : setPin} hideCity={placeName}>
        {a && b && <><line className="miss" x1={a.x} y1={a.y} x2={b.x} y2={b.y} /><g className="target" transform={`translate(${b.x} ${b.y})`}><circle r="7" /><circle r="3" /><text y={b.y < 40 ? 22 : -13} textAnchor={b.x < 110 ? 'start' : b.x > 340 ? 'end' : 'middle'}>{placeName}</text></g></>}
      </CzechMap>
      {!record && <button className="go" disabled={busy || !pin} onClick={() => pin && onAnswer({ kind: 'map', ...pin })}>{pin ? 'Zapíchnout hůl' : 'Ťukni do mapy'}</button>}
    </div>
  )
}

export function QuestionBody(p: Props<PublicQuestion>) {
  switch (p.q.kind) {
    case 'ab': return <Arrows {...p} q={p.q} />
    case 'write': return <Write {...p} q={p.q} />
    case 'choice': return <Choices {...p} q={p.q} />
    case 'slider': return <Slider {...p} q={p.q} />
    case 'map': return <MapPick {...p} q={p.q} />
  }
}
