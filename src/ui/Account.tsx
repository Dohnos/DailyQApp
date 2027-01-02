import { useEffect, useState, type FormEvent } from 'react'
import { gameDate } from '../../shared/calendar.ts'
import { withGift } from '../../shared/shop.ts'
import { nickError, passwordError, titleOf, visits, type Me, type Profile, type Visit } from '../../shared/players.ts'
import { REGIONS } from '../../shared/regions.ts'
import type { RegionId } from '../../shared/types.ts'
import { Refused, type Backend } from '../lib/backend.ts'
import type { Season } from '../scene/kit.ts'
import { Badge, czDate } from './Collection.tsx'
import { offerInstall } from '../lib/install.ts'
import { Install } from './Install.tsx'
import { Journey } from './Journey.tsx'
import { Stage } from './Picture.tsx'

const said = (e: unknown) => (e instanceof Refused ? e.message : 'Nepovedlo se to. Zkontroluj připojení a zkus to znovu.')
const RegionSelect = ({ id, value, onChange }: { id: string; value: RegionId | ''; onChange: (r: RegionId) => void }) => (
  <select id={id} value={value} onChange={(e) => onChange(e.target.value as RegionId)} required><option value="" disabled>Vyber kraj</option>{Object.entries(REGIONS).map(([r, n]) => <option key={r} value={r}>{n}</option>)}</select>
)

type Mode = 'novy' | 'znam' | 'obnova'
const SEND: Record<Mode, string> = { novy: 'Založit účet', znam: 'Přihlásit se', obnova: 'Nastavit nové heslo' }

export function AuthForm({ backend, onDone }: { backend: Backend; onDone: (me: Me, code?: string) => void }) {
  const [mode, setMode] = useState<Mode>('novy')
  const [nick, setNick] = useState(''), [password, setPassword] = useState(''), [home, setHome] = useState<RegionId | ''>(''), [rescue, setRescue] = useState(''), [show, setShow] = useState(false)
  const [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const to = (m: Mode) => { setMode(m); setError(''); setPassword('') }
  const send = async (e: FormEvent) => {
    e.preventDefault()
    const name = nick.trim().replace(/\s+/g, ' ')
    const bad = mode === 'novy' ? nickError(name) ?? passwordError(password) ?? (home ? null : 'Vyber svůj kraj.')
      : mode === 'obnova' ? (!name || !rescue.trim() ? 'Vyplň přezdívku a záchranný kód.' : passwordError(password))
      : !name || !password ? 'Vyplň přezdívku a heslo.' : null
    if (bad) return setError(bad)
    setBusy(true); setError('')
    try {
      if (mode === 'znam') return onDone(await backend.login(name, password))
      const { me, code } = mode === 'novy' ? await backend.register(name, password, home as RegionId) : await backend.recover(name, rescue, password)
      onDone(me, code)
    } catch (x) { setError(said(x)); setBusy(false) }
  }
  return (
    <form className="auth" onSubmit={(e) => void send(e)} noValidate>
      {mode === 'obnova' ? <><h2>Zapomenuté heslo</h2><p>Zadej záchranný kód, který ti hra dala k účtu, a vymysli si nové heslo.</p></>
        : <div className="switch" role="group" aria-label="Účet"><button type="button" aria-pressed={mode === 'novy'} onClick={() => to('novy')}>Nový účet</button><button type="button" aria-pressed={mode === 'znam'} onClick={() => to('znam')}>Přihlásit se</button></div>}
      <label htmlFor="prezdivka">Přezdívka</label><input id="prezdivka" name="username" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={20} enterKeyHint="next" autoComplete="username" autoCapitalize="words" spellCheck={false} />
      {mode === 'obnova' && <><label htmlFor="zachranny-kod">Záchranný kód</label><input id="zachranny-kod" className="code" name="rescue" value={rescue} onChange={(e) => setRescue(e.target.value)} maxLength={40} placeholder="XXXX-XXXX-XXXX-XXXX" enterKeyHint="next" autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} /></>}
      <label htmlFor="heslo">{mode === 'obnova' ? 'Nové heslo' : 'Heslo'}</label>
      <span className="secret"><input id="heslo" name="password" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={100} autoComplete={mode === 'znam' ? 'current-password' : 'new-password'} /><button type="button" onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Skrýt' : 'Ukázat'}</button></span>
      {mode === 'novy' && <><label htmlFor="kraj">Za který kraj hraješ</label><RegionSelect id="kraj" value={home} onChange={setHome} /></>}
      {error && <p role="alert">{error}</p>}
      <button className="go" disabled={busy}>{busy ? 'Moment…' : SEND[mode]}</button>
      {mode === 'znam' && <button type="button" className="link" onClick={() => to('obnova')}>Zapomenuté heslo?</button>}
      {mode === 'obnova' && <button type="button" className="link" onClick={() => to('znam')}>Zpátky k přihlášení</button>}
      <p className="note">{mode === 'novy' ? 'E-mail nechceme. Po založení dostaneš záchranný kód pro případ, že heslo zapomeneš.'
        : mode === 'obnova' ? 'Kód nemáš? Kde je účet ještě přihlášený, tam si v Profilu vytvoříš nový. Obnova odhlásí všechna ostatní zařízení.'
        : 'Po přihlášení máš zpátky štítky i groše.'}{!backend.online && ' Účet zatím platí jen v tomto prohlížeči.'}</p>
      {mode === 'novy' && import.meta.env.VITE_PREVIEW !== '1' && <p className="note"><a href="/osobni-udaje/" target="_blank">Co si hra ukládá a kdo ji provozuje</a></p>}
    </form>
  )
}

/** Kód se ukáže jen jednou, server si pamatuje jen jeho otisk. */
function RescueCode({ nick, code, next, onClose }: { nick: string; code: string; /** Kam se jde dál, když hráč čeká na hru. */ next?: string; onClose: () => void }) {
  const [copied, setCopied] = useState<boolean | null>(null)
  const copy = () => navigator.clipboard.writeText(`Český Pepík, ${nick}, záchranný kód: ${code}`).then(() => setCopied(true), () => setCopied(false))
  return (
    <div className="rescue" role="status">
      <h2>Ulož si záchranný kód</h2>
      <p>Když zapomeneš heslo, nastavíš si s ním nové. Jindy už ho neukážeme.</p>
      <output>{code}</output>
      <button className={next ? 'go plain' : 'go'} onClick={() => void copy()}>{copied ? 'Zkopírováno' : 'Zkopírovat kód'}</button>
      {copied === false && <p role="alert">Kopírování se nepovedlo. Opiš si ho nebo si udělej snímek obrazovky.</p>}
      <button className={next ? 'go' : 'link'} onClick={onClose}>{next ?? 'Mám ho uložený'}</button>
    </div>
  )
}

export function ProfilePage({ backend, me, nick, season, joining, loading, onStart, onMe, onShop }: { backend: Backend; me: Me; nick: string | null; season: Season; /** Přišel od tlačítka Vyrazit a po registraci chce rovnou hrát. */ joining: boolean; /** Ještě se neví, jestli je přihlášený. */ loading: boolean; onStart: () => void; /** `stay`: zůstane u hráče, na kterého se díval. */ onMe: (m: Me, stay?: boolean) => void; onShop: () => void }) {
  const [p, setP] = useState<Profile | null>(null), [error, setError] = useState(''), [leaving, setLeaving] = useState(false), [password, setPassword] = useState(''), [code, setCode] = useState(''), [going, setGoing] = useState(false)
  const who = nick ?? me.nick, mine = !!me.nick && who === me.nick
  useEffect(() => {
    let off = false
    setP(null); setError('')
    if (who && me.nick) backend.profile(who).then((x) => { if (!off) setP(x) }, (e) => { if (!off) setError(said(e)) })
    return () => { off = true }
  }, [backend, who, me])
  // vlastní cesty má hráč i s dnešní polohou, a to i jako host
  const [own, setOwn] = useState<Visit[]>([])
  useEffect(() => {
    let off = false
    backend.history().then((h) => { if (!off) setOwn(visits(h)) }, () => {})
    return () => { off = true }
  }, [backend, me])
  const act = async (f: () => Promise<Me>) => { setError(''); try { onMe(await f()); setLeaving(false); setPassword('') } catch (e) { setError(said(e)) } }
  const rescue = async () => { setError(''); try { setCode(await backend.newCode()); scrollTo({ top: 0 }) } catch (e) { setError(said(e)) } }

  if (loading) return <div className="page profile guest"><div className="window" /><section /></div>
  // detail hráče je jen pro přihlášené, host tu najde registraci a po přihlášení se k němu vrátí
  if (!me.nick) return (
    <div className="page profile guest"><div className="window"><Stage gear={withGift(me.gear, gameDate())} season={season} /></div>
      <section><h1>Kdo jde s Pepíkem?</h1>{joining ? <p className="lead">Ještě účet a vyrážíme! Je zdarma a máš ho za chvilku.</p> : nick && <p className="lead">Detail hráče {nick} vidí jen přihlášení. Účet je zdarma a máš ho za chvilku.</p>}<AuthForm backend={backend} onDone={(m, c = '') => { setCode(c); setGoing(joining); onMe(m, !c && !joining); if (joining && !c) onStart() }} /><p className="note">S účtem hraješ za svůj kraj, sbíráš štítky a jsi v žebříčku.</p>{offerInstall && <><h2>Hra na ploše telefonu</h2><Install /></>}<h2>Kde všude jsme byli</h2>{own.length ? <Journey places={own} /> : <p>Zatím nikde. První obec přibude hned po dnešní cestě.</p>}</section>
    </div>
  )
  return (
    <div className={`page profile${mine && code ? ' guest' : ''}`}><div className="window"><Stage gear={withGift(mine ? me.gear : p?.gear ?? {}, gameDate())} season={season} /></div>
      <section>
        <h1>{who}</h1>
        {mine && code && <RescueCode key={code} nick={who} code={code} next={going ? 'Mám ho, vyrazit s Pepíkem' : undefined} onClose={() => { setCode(''); if (going) { setGoing(false); onStart() } }} />}
        {error && !leaving && <p role="alert">{error}</p>}
        {p && <>
          <p className="lead">{titleOf(p.days)}, {REGIONS[p.home]}. Na cestě od {czDate(p.since)}.</p>
          {p.sample && <p className="note">Ukázkový hráč</p>}
          <h2>Kde všude {mine ? 'jsme byli' : 'byl Pepík'}</h2>
          <Journey places={mine && own.length ? own : p.places} />
          <h2>Výsledky</h2>
          <dl><div><dt>štítky na holi</dt><dd>{p.days}</dd></div><div><dt>průměr bodů</dt><dd>{p.average}</dd></div><div><dt>dny v řadě</dt><dd>{p.streak}</dd></div><div><dt>nejdelší řada</dt><dd>{p.bestStreak}</dd></div></dl>
          <ul className="medals"><li className="zlato">Zlaté: <b>{p.gold}</b></li><li className="stribro">Stříbrné: <b>{p.silver}</b></li><li className="bronz">Bronzové: <b>{p.bronze}</b></li></ul>
          {p.last.length > 0 && <><h2>Poslední štítky</h2><ul className="badges">{p.last.map((r) => <li key={r.date}><Badge r={r} /><span>{czDate(r.date)}</span></li>)}</ul></>}
        </>}
        {mine && <div className="manage">
          <button className="go" onClick={onShop}>Převléknout Pepíka</button>
          <div><label htmlFor="muj-kraj">Hraju za</label><RegionSelect id="muj-kraj" value={me.home ?? ''} onChange={(home) => void act(() => backend.update({ home }))} /></div>
          <p><button className="link" onClick={() => void rescue()}>Nový záchranný kód</button><button className="link" onClick={() => void act(async () => { const m = await backend.logout(); setCode(''); return m })}>Odhlásit se</button><button className="link" onClick={() => { setLeaving(!leaving); setError('') }}>Smazat účet</button></p>
          {!code && <p className="note">Záchranný kód ti vrátí účet, když zapomeneš heslo. Nový kód zruší ten předchozí.</p>}
          {leaving && <form className="auth" onSubmit={(e) => { e.preventDefault(); void act(() => backend.remove(password)) }}><p>Zmizí štítky, groše i výbava a nejde to vrátit.</p><label htmlFor="heslo-smazat">Potvrď heslem</label><input id="heslo-smazat" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={100} />{error && <p role="alert">{error}</p>}<button className="go" disabled={!password}>Smazat navždy</button></form>}
        </div>}
      </section>
    </div>
  )
}
