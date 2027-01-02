import { useState } from 'react'
import type { Me } from '../../shared/players.ts'
import { giftOf, ITEMS, onSale, SLOT_NAME, SLOTS, withGift, type Gear, type Item, type Slot } from '../../shared/shop.ts'
import type { Season } from '../scene/kit.ts'
import { CheckIcon, Coin } from './icons.tsx'
import { CoinDialog } from './Coins.tsx'
import { Picture, Stage } from './Picture.tsx'

const FROM = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince']
/** Nejbližší měsíc, kdy se věc zase objeví. */
const back = (i: Item, date: string) => { const m = +date.slice(5, 7); for (let k = 1; k <= 12; k++) { const n = ((m + k - 1) % 12) + 1; if (i.months!.includes(n)) return FROM[n - 1]! } return '' }
export const coinsWord = (n: number) => (n === 1 ? 'groš' : n >= 2 && n <= 4 ? 'groše' : 'grošů')

export function ShopPage({ me, date, season, onBuy, onWear }: { me: Me; date: string; season: Season; onBuy: (i: Item) => Promise<string | null>; onWear: (g: Gear) => Promise<string | null> }) {
  const [slot, setSlot] = useState<Slot>('hlava')
  const [pick, setPick] = useState<Item | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [cheer, setCheer] = useState(0)
  const [why, setWhy] = useState(false)
  const gift = giftOf(date), dressed = withGift(me.gear, date)
  const items = ITEMS.filter((i) => i.slot === slot && (!i.gift || i.gift <= date)).sort((a, b) => +(b === gift) - +(a === gift) || +onSale(b, date) - +onSale(a, date) || a.price - b.price)
  const shown = pick ? { ...dressed, [pick.slot]: pick.id } : dressed
  const owned = pick && me.owned.includes(pick.id), worn = pick && me.gear[pick.slot] === pick.id
  const run = async (f: () => Promise<string | null>, yes: string) => { setBusy(true); const e = await f(); setBusy(false); setNote(e ?? yes); if (!e) setCheer((c) => c + 1) }
  const choose = (i: Item) => { setPick(i); setNote('') }
  return (
    <div className="page shop">
      <div className="window"><Stage gear={shown} season={season} look={pick?.slot ?? slot} cheer={cheer} /></div>
      <section>
        <h1>U Pepíka v krámě</h1>
        <button className="link why" onClick={() => setWhy(true)}>Za co dostávám groše?</button>
        {why && <CoinDialog streak={me.streak} onClose={() => setWhy(false)} />}
        <div className="tabs" role="group" aria-label="Druh zboží">{SLOTS.map((s) => <button key={s} aria-pressed={s === slot} onClick={() => { setSlot(s); setPick(null); setNote('') }}>{SLOT_NAME[s]}</button>)}</div>
        <ul className="goods">{items.map((i) => {
          const have = me.owned.includes(i.id), sale = onSale(i, date), free = i === gift
          return (
            <li key={i.id}><button aria-pressed={pick?.id === i.id} className={have || sale || free ? '' : 'off'} onClick={() => choose(i)}>
              <Picture gear={{ [i.slot]: i.id }} season={season === 'zima' ? 'podzim' : season} view={i.slot} />
              <b>{i.name}</b>
              {free ? <span className="have"><CheckIcon />Dnes zdarma</span> : have ? <span className="have"><CheckIcon />{me.gear[i.slot] === i.id ? 'Na sobě' : 'Tvoje'}</span> : sale ? <span className="price"><Coin size={18} />{i.price}</span> : <span className="later">od {back(i, date)}</span>}
            </button></li>
          )
        })}</ul>
        <div className={pick ? 'counter' : 'counter none'} aria-live="polite">
          {pick && <>
            <p><b>{pick.name}</b>{note || pick.note}</p>
            {pick === gift ? <span className="miss-coins">Zítra v prodeji za {pick.price}</span>
              : worn ? <button className="go plain" disabled={busy} onClick={() => void run(() => { const { [pick.slot]: _, ...rest } = me.gear; return onWear(rest) }, 'Sundáno.')}>Sundat</button>
              : owned ? <button className="go" disabled={busy} onClick={() => void run(() => onWear({ ...me.gear, [pick.slot]: pick.id }), 'Sluší mu to!')}>Obléknout</button>
              : !onSale(pick, date) ? <span className="miss-coins">V prodeji od {back(pick, date)}</span>
              : me.coins < pick.price ? <span className="miss-coins">Ještě {pick.price - me.coins} {coinsWord(pick.price - me.coins)}</span>
              : <button className="go" disabled={busy} onClick={() => void run(() => onBuy(pick), 'Koupeno a rovnou na sobě!')}>Koupit za {pick.price}</button>}
          </>}
        </div>
      </section>
    </div>
  )
}
