import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { addDays, gameDate, hasStarted, msToNextDay, msToStart, START_DATE } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import { fromPath, PAGES, pathOf } from '../shared/pages.ts'
import { dayCoins, streaks, type Me } from '../shared/players.ts'
import { STRAIGHT, walkOf } from '../shared/route.ts'
import { REGIONS, TO_REGION } from '../shared/regions.ts'
import { MAX_TOTAL, NEAR_KM, tierOf } from '../shared/scoring.ts'
import { giftOf, withGift, type Gear } from '../shared/shop.ts'
import { SCOPES, type DayResult, type DayStats, type DayView, type RawAnswer } from '../shared/types.ts'
import { play } from './lib/audio.ts'
import { createBackend, Refused, trialBackend, type DayBackend } from './lib/backend.ts'
import { music } from './lib/music.ts'
import { offerInstall } from './lib/install.ts'
import { ABOUT, INVITE, share } from './lib/share.ts'
import logo from '../brand/logo/logo.svg'
import { settings, store } from './lib/storage.ts'
import { setPortraitSource, TIER_NAME } from './scene/badge.ts'
import { seasonOf, type Season } from './scene/kit.ts'
import { FINISH, signLines, SKY, World } from './scene/World.ts'
import { ProfilePage } from './ui/Account.tsx'
import { BoardPage } from './ui/Board.tsx'
import { Badge, CollectionPage } from './ui/Collection.tsx'
import { CoinRules } from './ui/Coins.tsx'
import { BoardIcon, CloseIcon, Coin, FlameIcon, HeadIcon, HelpIcon, Mark, PathIcon, SCOPE_NAME, SendIcon, ShareIcon, ShopIcon, SoundIcon, StickIcon, TrainIcon } from './ui/icons.tsx'
import { Shadow } from './ui/Picture.tsx'
import { QuestionBody } from './ui/Questions.tsx'
import { coinsWord, ShopPage } from './ui/Shop.tsx'
import { Install } from './ui/Install.tsx'
import { ShareResult } from './ui/Share.tsx'
import { Rules, Welcome } from './ui/Welcome.tsx'

type Screen = 'domu' | 'hra' | 'vysledek' | 'hul' | 'zebricek' | 'obchod' | 'profil'
const TABS = [['domu', 'Cesta', PathIcon], ['hul', 'Hůl', StickIcon], ['zebricek', 'Žebříček', BoardIcon], ['obchod', 'Obchod', ShopIcon], ['profil', 'Profil', HeadIcon]] as const
const PREVIEW = import.meta.env.VITE_PREVIEW === '1'
const real = createBackend()
const history_ = window.history
/** Každá položka menu má svou adresu. Náhled v jednom souboru žádné adresy nemá. */
const here = () => (PREVIEW ? fromPath('/') : fromPath(location.pathname)), HOME_TITLE = document.title.includes('denní kvíz') ? document.title : 'Český Pepík: denní kvíz o Česku zdarma a online'
/** Rozbalený text se posune do záběru, karta na telefonu je nízká. */
const unroll = (e: { currentTarget: HTMLDetailsElement }) => { if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: 'nearest' }) }
const SEASONS: [Season, string][] = [['zima', 'Zima'], ['jaro', 'Jaro'], ['leto', 'Léto'], ['podzim', 'Podzim']]
const HOST: Me = { nick: null, home: null, since: START_DATE, gear: {}, owned: [], coins: 0, streak: 0 }

/** Než Pepík vyrazí, stojí u cedule Česko. První obec se tu nesmí prozradit. */
const GATE = { id: 'brand', name: 'Česko', landmark: 'hrad' } as const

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

/** Odpočet do první cesty. Po půlnoci pustí hráče do hry. */
function StartCountdown({ onZero }: { onZero: () => void }) {
  const [ms, setMs] = useState(msToStart)
  useEffect(() => {
    const t = setInterval(() => { setMs(msToStart()); if (hasStarted()) onZero() }, 1000)
    return () => clearInterval(t)
  }, [onZero])
  if (!ms) return <p className="hello">Pepík si zavazuje boty…</p>
  const s = Math.ceil(ms / 1000), parts = [[Math.floor(s / 86_400), 'd'], [Math.floor(s / 3600) % 24, 'h'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 's']] as const
  return <p className="count" role="timer">{parts.filter(([n, u]) => u !== 'd' || n > 0).map(([n, u]) => <span key={u}><b>{u === 'd' ? n : String(n).padStart(2, '0')}</b>{u}</span>)}</p>
}

/** Jízdenka na zítřek: kraj a obrys, jméno obce zůstává překvapením. */
function Ticket({ day, onZero }: { day: DayView; onZero: () => void }) {
  return (
    <div className="ticket"><Shadow landmark={day.tomorrow.landmark} />
      <div><small>Zítra jedeme dál</small><b>{REGIONS[day.tomorrow.region]}</b><p>Poznáš podle obrysu, kam?</p></div>
      <p className="when">Odjezd v 6:00, <b>za <Countdown onZero={onZero} /></b></p>
    </div>
  )
}

const told = (r: 'shared' | 'copied' | 'failed') => r === 'copied' ? 'Zkopírováno, vlož do zprávy' : r === 'failed' ? 'Tady kopírování nejde' : ''

export function App() {
  const [date, setDate] = useState(gameDate)
  const [trial, setTrial] = useState<{ backend: DayBackend; season: Season } | null>(null)
  const backend = trial?.backend ?? real
  const [started, setStarted] = useState(hasStarted)
  const waiting = !started && !trial
  const [me, setMe] = useState<Me>(HOST)
  const [who, setWho] = useState<string | null>(() => here().who)
  const [welcome, setWelcome] = useState(() => !settings.welcomed.get())
  const [day, setDay] = useState<DayView | null>(null)
  const [history, setHistory] = useState<DayResult[]>([])
  const [stats, setStats] = useState<DayStats | null>(null)
  const [screen, setScreen] = useState<Screen>(() => here().screen)
  const [pos, setPos] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [help, setHelp] = useState(false), [invited, setInvited] = useState('')
  const [sounds, setSounds] = useState(false)
  const [sound, setSound] = useState(settings.sound.get)
  const [tune, setTune] = useState(settings.music.get)
  const [sharing, setSharing] = useState(false)
  /** Chce vyrazit, ale ještě nemá účet. `ready`: účet už má a načtený je i jeho postup dne. */
  const [joining, setJoining] = useState(false), [ready, setReady] = useState(false)
  const [flat, setFlat] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World | null>(null)
  const sheet = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const mixer = useRef<HTMLDialogElement>(null)
  const season = trial?.season ?? seasonOf(date)

  const load = useCallback(async () => {
    setError('')
    if (waiting) { setDay(null); try { setMe(await real.me()) } catch { /* odpočet běží i bez serveru */ } return }
    try {
      const [d, h, m] = await Promise.all([backend.loadDay(date), backend.history(), real.me()])
      setMe(m); setDay(d); setHistory(h); setPos(Math.min(d.answers.length, 4)); setSharing(false)
    } catch { setError('Dnešní cestu se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.') }
  }, [backend, date, waiting])
  useEffect(() => { void load() }, [load])

  /** O půlnoci otevře hru, až ji pustí i server. Hodiny v telefonu můžou jít napřed, proto to zkouší znovu. */
  const opening = useRef(false)
  const open = useCallback(() => {
    if (opening.current) return
    opening.current = true
    real.loadDay(START_DATE).then(() => setStarted(true), () => setTimeout(() => { opening.current = false }, 4000))
  }, [])

  /** Po přihlášení, odhlášení a dalších změnách účtu. Jiný hráč má i jiný postup dne. */
  const loaded = useRef<Promise<void>>(Promise.resolve())
  const onMe = useCallback((m: Me, stay = false) => { setMe(m); if (!stay) setWho(null); if (!trial) loaded.current = load() }, [load, trial])
  const wear = useCallback(async (f: () => Promise<Me>) => { try { setMe(await f()); return null } catch (e) { return e instanceof Refused ? e.message : 'Nepovedlo se to. Zkus to znovu.' } }, [])

  // hra nechaná přes noc otevřená se ráno sama posune
  const nextDay = useCallback(() => { if (!trial) { setDate(gameDate()); setScreen('domu') } }, [trial])
  useEffect(() => {
    const f = () => { if (!document.hidden && !trial && gameDate() !== date && screen !== 'hra') nextDay() }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [date, nextDay, screen, trial])

  const place = day?.place
  const stage = place ?? (waiting ? GATE : undefined), placeId = stage?.id
  useEffect(() => {
    if (!stage) return
    let off = false
    document.documentElement.style.setProperty('--sky1', SKY[season][0])
    document.documentElement.style.setProperty('--sky2', SKY[season][1])
    void Promise.all(['600', '700'].map((w) => document.fonts.load(`${w} 40px "Signika Variable"`, 'VÍTÁ VÁS ŘĚŠ'))).catch(() => {}).then(() => {
      if (off || !canvas.current) return
      try {
        world.current = new World(canvas.current, season, stage, gear.current, day ? walkOf(day.heading, day.number) : STRAIGHT)
        setPortraitSource((l, bare) => world.current?.portrait(l, bare))
        if (import.meta.env.DEV) Object.assign(window, { world: world.current })
        setFlat(false)
        const stop = day?.answers.length ?? 0
        world.current.goTo(stop < 5 ? stop : FINISH, false).then(() => measure.current())
        if (stop === 0) world.current.mood('wave')
      } catch { setFlat(true) }
    })
    return () => { off = true; world.current?.dispose(); world.current = null }
    // scéna se staví znovu jen pro jiné místo nebo roční období
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, season, date])

  const gear = useRef<Gear>({}), gift = giftOf(gameDate()), dressed = withGift(me.gear, gameDate()), gearKey = JSON.stringify(dressed)
  useEffect(() => { if (JSON.stringify(gear.current) !== gearKey) { gear.current = JSON.parse(gearKey) as Gear; world.current?.dress(gear.current) } }, [gearKey])

  const measure = useRef(() => {})
  measure.current = () => {
    const s = sheet.current?.getBoundingClientRect(), wide = innerWidth >= 900
    const top = 68, foot = screen === 'hra' || wide ? 0 : 74
    const f = !s ? { x: 0, y: top, w: innerWidth, h: innerHeight - top - foot }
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
  useEffect(() => { if (sounds) mixer.current?.showModal(); else mixer.current?.close() }, [sounds])
  // prohlížeč pustí hudbu až po prvním ťuknutí
  useEffect(() => {
    if (welcome || !tune) return
    const f = () => { if (settings.music.get()) void music.start() }
    addEventListener('pointerup', f, { once: true })
    return () => removeEventListener('pointerup', f)
  }, [welcome, tune])
  useEffect(() => { music.quiet(screen === 'hra') }, [screen])
  // tlačítko zpět v prohlížeči i v telefonu vrací o obrazovku
  useEffect(() => { const f = (e: PopStateEvent) => { const s = e.state as { screen?: Screen; who?: string | null } | null; setScreen(s?.screen === 'hra' ? 'domu' : s?.screen ?? here().screen); setWho(s ? s.who ?? null : here().who) }; addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  useEffect(() => {
    document.title = screen === 'profil' && who ? `${who} | Český Pepík` : screen in PAGES ? PAGES[screen as keyof typeof PAGES].title : HOME_TITLE
    // obrazovka se může změnit i bez ťuknutí do menu, třeba ráno s novým dnem
    const path = pathOf(screen, who)
    if (!PREVIEW && location.pathname !== path) try { history_.replaceState({ screen, who }, '', path + location.search) } catch { /* nevadí */ }
  }, [screen, who])
  useEffect(() => { if (help) dialog.current?.showModal(); else dialog.current?.close() }, [help])
  useEffect(() => { if (screen === 'vysledek') void backend.stats(date).then(setStats) }, [screen, backend, date])

  const record = day?.answers[pos]
  const done = day?.answers.length === 5
  const today = useMemo(() => history.find((r) => r.date === date), [history, date])

  /** Hraje se jen s účtem. Kdo ho nemá, jde se nejdřív zaregistrovat a pak rovnou do hry. */
  const start = () => {
    if (!me.nick && !trial) { go('profil'); setJoining(true); return }
    go('hra'); void world.current?.goTo(pos + 1)
  }
  const depart = () => { void loaded.current.then(() => setReady(true)) }
  useEffect(() => { if (screen !== 'profil') setJoining(false) }, [screen])
  useEffect(() => {
    if (!ready) return
    setReady(false)
    // pod jiným účtem už dnešek může být hotový
    if (day && !done && !waiting) start(); else go('domu')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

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
      if (pos === 4) { setHistory(await backend.history()); setMe(await real.me()) }
    } catch (e) { setError(e instanceof Refused ? e.message : 'Odpověď se neuložila. Zkus to prosím znovu.') } finally { setBusy(false) }
  }

  const next = () => {
    play('tap')
    if (pos < 4) { setPos(pos + 1); void world.current?.goTo(pos + 2) } else {
      go('vysledek')
      void world.current?.goTo(FINISH).then(() => { play('badge'); setTimeout(() => play('coin'), 650); world.current?.mood('joy'); world.current?.confetti() })
    }
  }

  function go(s: Screen, nick: string | null = null) {
    play('tap')
    if (s !== screen || nick !== who) try { history_.pushState({ screen: s, who: nick }, '', PREVIEW ? undefined : pathOf(s, nick)) } catch { /* v některých náhledech to nejde */ }
    setWho(nick); setScreen(s)
  }
  /** Odkaz v menu: obyčejné ťuknutí přepne obrazovku, s klávesou se otevře nová karta. */
  const follow = (e: MouseEvent, s: Screen) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(s) }
  const setMusic = (on: boolean) => { settings.music.set(on); setTune(on); if (on) void music.start(); else music.stop() }
  const begin = (withMusic: boolean) => { settings.welcomed.set(true); setWelcome(false); setMusic(withMusic) }
  const invite = async () => setInvited(told(await share(INVITE)))
  const tryDay = (i: number, s = season) => { setTrial({ backend: trialBackend(), season: s }); setDate(addDays(START_DATE, i)); setScreen('domu'); setDay(null) }
  const endTrial = () => { setTrial(null); setDate(gameDate()); setScreen('domu'); setDay(null) }

  const onHome = offerInstall && <details onToggle={unroll}><summary>Dej si hru na plochu</summary><Install /></details>
  const about = (
    <details onToggle={unroll}><summary>Co je Český Pepík</summary>
      <p className="note">{ABOUT}</p>
    </details>
  )
  const tryout = PREVIEW && (
    <details><summary>Vyzkoušet jiný den</summary>
      <p className="note">Zkušební dny se nepočítají a neukládají.</p>
      <div className="trial">{PLACES.map((p, i) => <button key={p.id} onClick={() => tryDay(i)}>{p.name}</button>)}</div>
      {place && <div className="trial">{SEASONS.map(([s, n]) => <button key={s} aria-pressed={s === season} onClick={() => tryDay(PLACES.findIndex((p) => p.id === place.id), s)}>{n}</button>)}</div>}
      {trial && <button className="quiet" onClick={endTrial}>Zpět na dnešek</button>}
    </details>
  )

  const overlay = !['domu', 'hra', 'vysledek'].includes(screen)
  useEffect(() => { world.current?.sleep(overlay) }, [overlay, placeId])
  const run = streaks(history.map((r) => r.date), date).now, coins = today && dayCoins(today.total, Math.max(1, run))
  const scope = SCOPES[pos]!

  return (
    <>
      <canvas ref={canvas} id="svet" aria-hidden="true" className={overlay ? 'away' : ''} />
      <header className={overlay ? 'solid' : ''}>
        {screen === 'hra' && day ? (
          <ol className="steps" aria-label={`Otázka ${pos + 1} z 5`}>
            {SCOPES.map((s, i) => { const a = day.answers[i]; return <li key={s} className={i === pos ? 'now' : ''}>{a ? <b className={a.points >= 80 ? 'full' : a.points ? 'part' : 'zero'}>{a.points}</b> : <Mark scope={s} size={34} />}</li> })}
          </ol>
        ) : <button className="brand" onClick={() => go('domu')} aria-label="Český Pepík, hlavní stránka"><img src={logo} alt="" width="168" height="41" /></button>}
        <span className="tools">
          {screen !== 'hra' && <button className="wallet" onClick={() => go('obchod')} aria-label={`${me.coins} ${coinsWord(me.coins)}, do obchodu`}><Coin />{me.coins}</button>}
          <button aria-label="Hudba a zvuky" onClick={() => setSounds(true)}><SoundIcon on={sound || tune} /></button>
          {screen === 'hra' ? <button aria-label="Zpět na hlavní stránku" onClick={() => go('domu')}><CloseIcon /></button> : <button aria-label="Jak se hraje" onClick={() => setHelp(true)}><HelpIcon /></button>}
        </span>
      </header>
      {screen !== 'hra' && <nav className="tabbar" aria-label="Hlavní nabídka">{TABS.map(([s, n, Icon]) => { const on = s === screen || (s === 'domu' && screen === 'vysledek'); return <a key={s} href={pathOf(s)} aria-current={on ? 'page' : undefined} onClick={(e) => follow(e, s)}><Icon /><span>{n}</span></a> })}</nav>}

      {flat && !overlay && stage && <div className="cedule" aria-hidden="true"><small>Vítá vás</small>{signLines(stage.name).map((l) => <b key={l}>{l}</b>)}</div>}

      <main>
        {error && !day && <section ref={sheet} className="sheet"><p role="alert">{error}</p><button className="go" onClick={() => void load()}>Zkusit znovu</button></section>}

        {waiting && screen === 'domu' && (
          <section ref={sheet} className="sheet home">
            <p className="meta"><b>Vyrážíme na Nový rok</b><span>1. ledna 2027</span></p>
            <h1>Pepík vyrazí na cestu přesně o půlnoci</h1>
            <StartCountdown onZero={open} />
            {!me.nick && <button className="go big" onClick={() => go('profil')}>Založit si účet</button>}
            {tryout}
          </section>
        )}

        {!day && !error && !overlay && !waiting && <section className="sheet home wait"><p className="hello">Pepík si zavazuje boty…</p></section>}

        {day && place && screen === 'domu' && (
          <section ref={sheet} className="sheet home">
            <h1 className="sr">Vítá vás {place.name}. Český Pepík, denní kvíz o Česku</h1>
            <p className="meta"><b>{trial ? 'Na zkoušku' : `${day.number}. den cesty`}</b><span>{REGIONS[place.region]}</span></p>
            {done && today
              ? <><p className="hello">Dnešní cestu máš za sebou a na holi další štítek.</p><p className="advice"><b>Pepíkova rada dne</b>{place.advice}</p><Ticket day={day} onZero={nextDay} /><button className="go big" onClick={() => go('vysledek')}>Ukázat výsledek: {today.total} bodů</button></>
              : <><p className="hello">„{place.hello}“</p>{day.heading !== null && <p className="run way"><TrainIcon />Dnes vlakem {TO_REGION[place.region]}</p>}{gift && <p className="run note">Dnes má Pepík dárek od fanoušků: {gift.name}. Zítra bude v krámě.</p>}{place.note && <p className="run note">{place.note}</p>}{run > 1 && <p className="run"><FlameIcon />{run} dní v řadě, nenech to vyhasnout</p>}<button className="go big" onClick={start}>{day.answers.length ? 'Pokračovat v cestě' : 'Vyrazit s Pepíkem'}</button>{!me.nick && !trial && <p className="note free">Hraje se s účtem. Je zdarma a stačí přezdívka.</p>}</>}
            {tryout}
          </section>
        )}

        {day && place && screen === 'hra' && (
          <section ref={sheet} className={`sheet play ${scope}`} key={pos}>
            <p className="tag"><Mark scope={scope} size={30} /><b>{SCOPE_NAME[scope]}</b><span>{pos + 1} z 5</span></p>
            <h1 ref={title} tabIndex={-1}>{day.questions[pos]!.text}</h1>
            <QuestionBody q={day.questions[pos]!} record={record} busy={busy} onAnswer={(r) => void answer(r)} placeName={place.name} />
            {error && <p role="alert">{error}</p>}
            <div aria-live="polite">
              {record && (
                <div className="after">
                  <p><strong>{verdict(record.points)} +{record.points}</strong> {record.solution.kind === 'map' ? (record.solution.km <= NEAR_KM ? `Hůl sedí přímo ${place.where}!` : `Od cíle tě dělilo ${record.solution.km} km.`) : record.explain}</p>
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
                {trial ? <p className="note">Den na zkoušku se neukládá.</p> : coins && <p className="gain"><Coin /><b>+{coins.sum}</b> {coinsWord(coins.sum)}<small>{coins.finish} za cestu, {coins.points} za body{coins.bonus > 0 && `, ${coins.bonus} za ${run}. den v řadě`}</small></p>}
                {stats && stats.players > 1 && <p className="note">Průměr dne: {stats.average} bodů{today.place.slug && <>, <a href={`/obec-${today.place.slug}`}>jak si vedli ostatní</a></>}</p>}
              </div>
            </div>
            <ul className="score">{SCOPES.map((s, i) => <li key={s}><Mark scope={s} size={24} /><span className="sr">{SCOPE_NAME[s]}</span><b>{today.points[i]}</b></li>)}</ul>
            <button className="go big" onClick={() => { play('tap'); setSharing(true) }}><SendIcon />Sdílet výsledek</button>
            <Ticket day={day} onZero={nextDay} />
            {!me.nick && !trial && <button className="signup" onClick={() => go('profil')}><b>Založ si účet</b><span>a přidej se do žebříčku</span></button>}
            <button className="go big plain" onClick={() => go('domu')}>Na hlavní stránku</button>
            {!store.durable && <p className="note">Tento prohlížeč neukládá data, takže štítek po zavření zmizí.</p>}
          </section>
        )}

        {screen === 'hul' && <CollectionPage history={history} />}
        {screen === 'zebricek' && <BoardPage backend={real} me={me} season={seasonOf(gameDate())} onProfile={(n) => go('profil', n)} onJoin={() => go('profil')} />}
        {screen === 'obchod' && <ShopPage me={me} date={gameDate()} season={seasonOf(gameDate())} onWear={(g) => wear(() => real.update({ gear: g }))} onBuy={async (i) => { const e = await wear(() => real.buy(i.id)); if (!e) play('coin'); return e }} />}
        {screen === 'profil' && <ProfilePage backend={real} me={me} nick={who} season={seasonOf(gameDate())} joining={joining} loading={me === HOST && !error} onStart={depart} onMe={onMe} onShop={() => go('obchod')} />}
      </main>

      <dialog ref={dialog} onClose={() => { setHelp(false); setInvited('') }} aria-labelledby="jak">
        <h2 id="jak">Jak se hraje</h2>
        <Rules />
        <p>Na každý den máš jeden pokus a nespěcháš, čas se neměří. Od 250 bodů je štítek stříbrný, od 400 zlatý. Nová cesta začíná v 6 ráno.</p>
        <h3>Za co jsou groše</h3>
        <CoinRules />
        <button className="go big" onClick={() => setHelp(false)}>Rozumím</button>
        <button className="quiet invite" onClick={() => void invite()}><ShareIcon />{invited || 'Poslat hru dál'}</button>
        {onHome}
        {about}
        <p className="version">{!PREVIEW && <><a href="/o-hre/">Pravidla a časté otázky</a><a href="/osobni-udaje/">Provozovatel a osobní údaje</a></>}<span>Verze {__VERSION__}</span></p>
      </dialog>
      <dialog ref={mixer} onClose={() => setSounds(false)} aria-labelledby="zvuk" className="mixer">
        <h2 id="zvuk">Hudba a zvuky</h2>
        <button role="switch" aria-checked={tune} onClick={() => setMusic(!tune)}>Hudba na cestu<i /></button>
        <button role="switch" aria-checked={sound} onClick={() => { settings.sound.set(!sound); setSound(!sound); play('tap') }}>Zvuky ve hře<i /></button>
        <button className="go big" onClick={() => setSounds(false)}>Hotovo</button>
      </dialog>
      {sharing && today && <ShareResult result={today} gear={dressed} season={season} onClose={() => setSharing(false)} />}
      {welcome && <Welcome season={seasonOf(gameDate())} onDone={begin} />}
    </>
  )
}
