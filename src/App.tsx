import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { addDays, gameDate, msToNextDay, START_DATE } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import { REGIONS } from '../shared/regions.ts'
import { MAX_TOTAL, tierOf } from '../shared/scoring.ts'
import { SCOPES, type DayResult, type DayStats, type DayView, type RawAnswer } from '../shared/types.ts'
import { play } from './lib/audio.ts'
import { createBackend, trialBackend, type Backend } from './lib/backend.ts'
import { share, shareText } from './lib/share.ts'
import { store } from './lib/storage.ts'
import { setPortraitSource, TIER_NAME } from './scene/badge.ts'
import { seasonOf, type Season } from './scene/kit.ts'
import { FINISH, signLines, SKY, World } from './scene/World.ts'
import { Badge, MapPage, StickPage } from './ui/Collection.tsx'
import { CloseIcon, HelpIcon, MapIcon, SCOPE_NAME, ScopeIcon, ShareIcon, SoundIcon, StickIcon } from './ui/icons.tsx'
import { QuestionBody } from './ui/Questions.tsx'

type Screen = 'domu' | 'hra' | 'vysledek' | 'hul' | 'mapa'
const PREVIEW = import.meta.env.VITE_PREVIEW === '1'
const real = createBackend()
const SEASONS: [Season, string][] = [['zima', 'Zima'], ['jaro', 'Jaro'], ['leto', 'Léto'], ['podzim', 'Podzim']]

function verdict(p: number) {
  return p === 100 ? 'Výborně!' : p >= 60 ? 'Dobrá trefa!' : p > 0 ? 'Aspoň kousek.' : 'Tentokrát vedle.'
}

function Countdown({ onZero }: { onZero: () => void }) {
  const [ms, setMs] = useState(msToNextDay)
  useEffect(() => {
    let prev = msToNextDay()
    const t = setInterval(() => { const n = msToNextDay(); if (n > prev + 60_000) onZero(); prev = n; setMs(n) }, 1000)
    return () => clearInterval(t)
  }, [onZero])
  const m = Math.ceil(ms / 60_000), h = Math.floor(m / 60)
  return <>{h > 0 && `${h}\u00a0h\u00a0`}{m % 60}{'\u00a0'}min</>
}

export function App() {
  const [date, setDate] = useState(gameDate)
  const [trial, setTrial] = useState<{ backend: Backend; season: Season } | null>(null)
  const backend = trial?.backend ?? real
  const [day, setDay] = useState<DayView | null>(null)
  const [history, setHistory] = useState<DayResult[]>([])
  const [stats, setStats] = useState<DayStats | null>(null)
  const [screen, setScreen] = useState<Screen>('domu')
  const [pos, setPos] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [help, setHelp] = useState(false)
  const [sound, setSound] = useState(store.sound)
  const [shared, setShared] = useState('')
  const [flat, setFlat] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World | null>(null)
  const sheet = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const season = trial?.season ?? seasonOf(date)

  const load = useCallback(async () => {
    setError('')
    try {
      const [d, h] = await Promise.all([backend.loadDay(date), backend.history()])
      setDay(d); setHistory(h); setPos(Math.min(d.answers.length, 4)); setShared('')
    } catch { setError('Dnešní cestu se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.') }
  }, [backend, date])
  useEffect(() => { void load() }, [load])

  // hra nechaná přes noc otevřená se ráno sama posune
  const nextDay = useCallback(() => { if (!trial) { setDate(gameDate()); setScreen('domu') } }, [trial])
  useEffect(() => {
    const f = () => { if (!document.hidden && !trial && gameDate() !== date && screen !== 'hra') nextDay() }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [date, nextDay, screen, trial])

  const place = day?.place
  const placeId = place?.id
  useEffect(() => {
    if (!place) return
    let off = false
    document.documentElement.style.setProperty('--sky1', SKY[season][0])
    document.documentElement.style.setProperty('--sky2', SKY[season][1])
    void Promise.all(['600', '700'].map((w) => document.fonts.load(`${w} 40px "Signika Variable"`, 'VÍTÁ VÁS ŘĚŠ'))).catch(() => {}).then(() => {
      if (off || !canvas.current) return
      try {
        world.current = new World(canvas.current, season, place)
        setPortraitSource((l) => world.current?.portrait(l))
        if (import.meta.env.DEV) Object.assign(window, { world: world.current })
        setFlat(false)
        world.current.goTo(day!.answers.length < 5 ? day!.answers.length : FINISH, false).then(() => measure.current())
        if (day!.answers.length === 0) world.current.mood('wave')
      } catch { setFlat(true) }
    })
    return () => { off = true; world.current?.dispose(); world.current = null }
    // scéna se staví znovu jen pro jiné místo nebo roční období
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, season, date])

  const measure = useRef(() => {})
  measure.current = () => {
    const s = sheet.current?.getBoundingClientRect(), wide = innerWidth >= 900
    const top = 64
    const f = !s ? { x: 0, y: top, w: innerWidth, h: innerHeight - top }
      : wide ? { x: 0, y: top, w: s.left, h: innerHeight - top - 20 } : { x: 0, y: top, w: innerWidth, h: Math.max(110, s.top - top) }
    world.current?.setFrame(f, screen === 'hra' ? 'cesta' : screen === 'vysledek' || (screen === 'domu' && day?.answers.length === 5) ? 'cil' : 'domu')
  }
  useLayoutEffect(() => {
    measure.current()
    const ro = new ResizeObserver(() => measure.current())
    if (sheet.current) ro.observe(sheet.current)
    const f = () => measure.current()
    addEventListener('resize', f)
    return () => { ro.disconnect(); removeEventListener('resize', f) }
  }, [screen, pos, day])

  useEffect(() => { if (screen !== 'domu') title.current?.focus({ preventScroll: true }); sheet.current?.scrollTo(0, 0) }, [screen, pos])
  useEffect(() => { if (help) dialog.current?.showModal(); else dialog.current?.close() }, [help])
  useEffect(() => { if (screen === 'vysledek') void backend.stats(date).then(setStats) }, [screen, backend, date])

  const record = day?.answers[pos]
  const done = day?.answers.length === 5
  const today = useMemo(() => history.find((r) => r.date === date), [history, date])

  const start = () => { play('tap'); setScreen('hra'); void world.current?.goTo(pos + 1) }

  const answer = async (raw: RawAnswer) => {
    if (!day || busy) return
    setBusy(true); setError('')
    try {
      const r = await backend.answer(date, pos, raw)
      setDay({ ...day, answers: [...day.answers.slice(0, pos), r] })
      if (raw.kind === 'map') { play('plant'); world.current?.mood('plant') }
      const w = world.current
      setTimeout(() => {
        play(r.points === 100 ? 'good' : r.points > 0 ? 'near' : 'bad')
        if (raw.kind !== 'map') w?.mood(r.points > 0 ? 'joy' : 'shrug')
        if (r.points >= 80) w?.confetti()
      }, raw.kind === 'map' ? 420 : 0)
      if (pos === 4) setHistory(await backend.history())
    } catch { setError('Odpověď se neuložila. Zkus to prosím znovu.') } finally { setBusy(false) }
  }

  const next = () => {
    play('tap')
    if (pos < 4) { setPos(pos + 1); void world.current?.goTo(pos + 2) } else {
      setScreen('vysledek')
      void world.current?.goTo(FINISH).then(() => { play('badge'); world.current?.mood('joy'); world.current?.confetti() })
    }
  }

  const go = (s: Screen) => { play('tap'); setScreen(s) }
  const doShare = async () => {
    if (!day || !today) return
    const r = await share(shareText(day.number, day.place.name, today.points, today.km))
    setShared(r === 'copied' ? 'Zkopírováno, vlož do zprávy' : r === 'failed' ? 'Tady kopírování nejde' : '')
  }
  const tryDay = (i: number, s = season) => { setTrial({ backend: trialBackend(), season: s }); setDate(addDays(START_DATE, i)); setScreen('domu'); setDay(null) }
  const endTrial = () => { setTrial(null); setDate(gameDate()); setScreen('domu'); setDay(null) }

  const overlay = screen === 'hul' || screen === 'mapa'
  const scope = SCOPES[pos]!

  return (
    <>
      <canvas ref={canvas} id="svet" aria-hidden="true" className={overlay ? 'away' : ''} />
      <header>
        <button className="brand" onClick={() => go('domu')} aria-label="Český Pepík, úvod">Český Pepík</button>
        {screen === 'hra' && day && (
          <ol className="steps" aria-label={`Otázka ${pos + 1} z 5`}>
            {SCOPES.map((s, i) => { const a = day.answers[i]; return <li key={s} className={`${s} ${i === pos ? 'now' : ''} ${a ? (a.points >= 80 ? 'full' : a.points ? 'part' : 'zero') : ''}`}>{a ? <b>{a.points}</b> : <ScopeIcon scope={s} size={18} />}</li> })}
          </ol>
        )}
        <span className="tools">
          <button aria-label={sound ? 'Vypnout zvuk' : 'Zapnout zvuk'} aria-pressed={sound} onClick={() => { store.sound = !sound; setSound(!sound); play('tap') }}><SoundIcon on={sound} /></button>
          {overlay ? <button aria-label="Zavřít" onClick={() => go('domu')}><CloseIcon /></button> : <button aria-label="Jak se hraje" onClick={() => setHelp(true)}><HelpIcon /></button>}
        </span>
      </header>

      {flat && !overlay && place && <div className="cedule" aria-hidden="true"><small>Vítá vás</small>{signLines(place.name).map((l) => <b key={l}>{l}</b>)}</div>}

      <main>
        {error && !day && <section ref={sheet} className="sheet"><p role="alert">{error}</p><button className="go" onClick={() => void load()}>Zkusit znovu</button></section>}

        {day && place && screen === 'domu' && (
          <section ref={sheet} className="sheet home">
            <h1 className="sr">Vítá vás {place.name}</h1>
            <p className="meta">{trial ? 'Na zkoušku' : `Den ${day.number}`}, {REGIONS[place.region]}</p>
            {done && today
              ? <><p className="hello">Dnešek máš v kapse: <strong>{today.total} bodů</strong>. Další cesta začíná v 6 ráno, za <Countdown onZero={nextDay} />.</p><button className="go big" onClick={() => go('vysledek')}>Ukázat výsledek</button></>
              : <><p className="hello">„{place.hello}“</p><button className="go big" onClick={start}>{day.answers.length ? 'Pokračovat v cestě' : 'Vyrazit s Pepíkem'}</button></>}
            <nav><button onClick={() => go('hul')}><StickIcon />Moje hůl</button><button onClick={() => go('mapa')}><MapIcon />Mapa cest</button></nav>
            {PREVIEW && (
              <details><summary>Vyzkoušet jiný den</summary>
                <p className="note">Zkušební dny se nepočítají a neukládají.</p>
                <div className="trial">{PLACES.map((p, i) => <button key={p.id} onClick={() => tryDay(i)}>{p.name}</button>)}</div>
                <div className="trial">{SEASONS.map(([s, n]) => <button key={s} aria-pressed={s === season} onClick={() => tryDay(PLACES.findIndex((p) => p.id === place.id), s)}>{n}</button>)}</div>
                {trial && <button className="quiet" onClick={endTrial}>Zpět na dnešek</button>}
              </details>
            )}
          </section>
        )}

        {day && place && screen === 'hra' && (
          <section ref={sheet} className={`sheet play ${scope}`} key={pos}>
            <p className="tag"><ScopeIcon scope={scope} />{SCOPE_NAME[scope]}</p>
            <h1 ref={title} tabIndex={-1}>{day.questions[pos]!.text}</h1>
            <QuestionBody q={day.questions[pos]!} record={record} busy={busy} onAnswer={(r) => void answer(r)} placeName={place.name} />
            {error && <p role="alert">{error}</p>}
            <div aria-live="polite">
              {record && (
                <div className="after">
                  <p><strong>{verdict(record.points)} +{record.points}</strong> {record.solution.kind === 'map' ? (record.solution.km <= 12 ? `Hůl sedí přímo ${place.where}!` : `Od cíle tě dělilo ${record.solution.km} km.`) : record.explain}</p>
                  <button className="go" onClick={next}>{pos < 4 ? 'Jdeme dál' : 'Pro štítek'}</button>
                </div>
              )}
            </div>
          </section>
        )}

        {day && place && screen === 'vysledek' && today && (
          <section ref={sheet} className="sheet result">
            <div className="prize">
              <Badge r={today} />
              <div>
                <h1 ref={title} tabIndex={-1}>{today.total}<small> z {MAX_TOTAL}</small></h1>
                <p>{TIER_NAME[tierOf(today.total)]} štítek je tvůj.</p>
                {stats && stats.players > 1 && <p className="note">Průměr dne: {stats.average} bodů</p>}
              </div>
            </div>
            <ul className="score">{SCOPES.map((s, i) => <li key={s} className={s}><ScopeIcon scope={s} size={20} /><span className="sr">{SCOPE_NAME[s]}</span><b>{today.points[i]}</b></li>)}</ul>
            <p className="advice"><b>Pepíkova rada dne</b>{place.advice}</p>
            <button className="go big" onClick={() => void doShare()}><ShareIcon />{shared || 'Poslat výsledek'}</button>
            <nav><button onClick={() => go('hul')}><StickIcon />Moje hůl</button><button onClick={() => go('mapa')}><MapIcon />Mapa cest</button></nav>
            <p className="note">{trial ? 'Tohle byl den na zkoušku, neukládá se.' : <>Zítra nás čeká {REGIONS[day.tomorrow]}. Vyrážíme za <Countdown onZero={nextDay} />.</>}</p>
            {!store.durable && <p className="note">Tento prohlížeč neukládá data, takže štítek po zavření zmizí.</p>}
          </section>
        )}

        {screen === 'hul' && <StickPage history={history} />}
        {screen === 'mapa' && <MapPage history={history} />}
      </main>

      <dialog ref={dialog} onClose={() => setHelp(false)} aria-labelledby="jak">
        <h2 id="jak">Jak se hraje</h2>
        <p>Pepík je každý den v jiné obci. Pomoz mu projít pět otázek a dostaneš štítek na hůl.</p>
        <ul>{([['svet', 'Vyber jednu ze dvou cest.'], ['cesko', 'Napiš odpověď.'], ['kraj', 'Vyber jednu ze čtyř možností.'], ['obec', 'Nastav číslo. Čím blíž, tím víc bodů.'], ['mapa', 'Najdi obec na mapě Česka.']] as const).map(([s, t]) => <li key={s} className={s}><span><ScopeIcon scope={s} /></span><p><b>{SCOPE_NAME[s]}</b>{t}</p></li>)}</ul>
        <p>Od 250 bodů je štítek stříbrný, od 400 zlatý. Na každý den máš jeden pokus a nespěcháš, čas se neměří. Nová cesta začíná v 6 ráno.</p>
        <button className="go" onClick={() => setHelp(false)}>Rozumím</button>
      </dialog>
    </>
  )
}
