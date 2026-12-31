import { useEffect, useRef, useState } from 'react'
import { FINISH_COINS, POINTS_PER_COIN, START_COINS, STREAK_CAP, STREAK_COINS } from '../../shared/players.ts'
import { MAX_TOTAL } from '../../shared/scoring.ts'
import { SCOPES, type DayResult, type Scope } from '../../shared/types.ts'
import type { Season } from '../scene/kit.ts'
import { Badge } from './Collection.tsx'
import { Coin, Mark, SCOPE_NAME } from './icons.tsx'
import { offerInstall } from '../lib/install.ts'
import { Install, PhonePicture } from './Install.tsx'
import { Picture } from './Picture.tsx'

const HOW: Record<Scope, string> = { svet: 'Vyber jednu ze dvou cest.', cesko: 'Napiš odpověď. Překlep nevadí.', kraj: 'Vyber jednu ze čtyř možností.', obec: 'Nastav číslo. Čím blíž, tím víc bodů.', mapa: 'Najdi obec na mapě Česka.' }
export const Rules = () => <ul className="rules">{SCOPES.map((s) => <li key={s}><Mark scope={s} size={38} /><p><b>{SCOPE_NAME[s]}</b>{HOW[s]}</p></li>)}</ul>

/** Krok s plochou uvidí jen ten, kdo hraje v prohlížeči telefonu. */
const LAST = offerInstall ? 3 : 2, STEPS = Array.from({ length: LAST + 1 }, (_, i) => i), NEXT = ['Jak se to hraje?', 'Co za to?', 'A dál?']

const place = (id: string, name: string, landmark: DayResult['place']['landmark']) => ({ id, name, landmark, region: 'JHM' as const, lat: 0, lon: 0 })
const SHOW: Pick<DayResult, 'total' | 'place'>[] = [{ total: 300, place: place('d', 'Domažlice', 'vez') }, { total: 480, place: place('p', 'Praha', 'orloj') }, { total: 100, place: place('s', 'Štramberk', 'truba') }]

export function Welcome({ season, onDone }: { season: Season; onDone: (music: boolean) => void }) {
  const [step, setStep] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null), title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  useEffect(() => { title.current?.focus() }, [step])
  const finish = (music: boolean) => { dialog.current?.close(); onDone(music) }
  return (
    <dialog ref={dialog} className="welcome" aria-labelledby="vitej" onCancel={(e) => { e.preventDefault(); finish(false) }}>
      <div className={`scene s${step}`}>
        {step === 0 && <Picture gear={{}} season={season} size={640} />}
        {step === 1 && <div className="marks">{SCOPES.map((s) => <Mark key={s} scope={s} size={52} />)}</div>}
        {step === 2 && <div className="fan">{SHOW.map((r) => <Badge key={r.place.id} r={r} />)}</div>}
        {step === 3 && <PhonePicture />}
      </div>
      <div className="text">
        {step === 0 && <><h2 id="vitej" ref={title} tabIndex={-1}>Ahoj, já jsem Pepík!</h2><p>Celý rok chodím po Česku a každé ráno se probudím v jiné obci. Pojď se mnou, sám se v těch otázkách ztrácím.</p></>}
        {step === 1 && <><h2 id="vitej" ref={title} tabIndex={-1}>Pět značek, pět otázek</h2><Rules /></>}
        {step === 2 && <><h2 id="vitej" ref={title} tabIndex={-1}>Štítek na hůl každý den</h2><p>Za každou cestu dostaneš štítek. Od 250 bodů je stříbrný, od 400 zlatý.</p><p className="gift"><Coin size={34} /><span>K tomu groše na výbavu z krámu: {FINISH_COINS} za cestu, až {MAX_TOTAL / POINTS_PER_COIN} za body a až {STREAK_COINS * STREAK_CAP} za dny v řadě. Do začátku máš {START_COINS}.</span></p></>}
        {step === 3 && <><h2 id="vitej" ref={title} tabIndex={-1}>Dej si mě na plochu</h2><p>Budu tam jako aplikace. Ráno jen klepneš.</p><Install /></>}
        {step < LAST ? <button className="go big" onClick={() => setStep(step + 1)}>{NEXT[step]}</button>
          : <><button className="go big" onClick={() => finish(true)}>Vyrazit s hudbou</button><button className="go big plain" onClick={() => finish(false)}>Vyrazit potichu</button></>}
        <p className="dots" aria-label={`Krok ${step + 1} z celkem ${LAST + 1}`}>{STEPS.map((i) => <i key={i} className={i === step ? 'on' : ''} />)}{step < LAST && <button className="link" onClick={() => finish(false)}>Přeskočit</button>}</p>
      </div>
    </dialog>
  )
}
