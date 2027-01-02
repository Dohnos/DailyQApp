import { useEffect, useState } from 'react'
import { gameDate } from '../../shared/calendar.ts'
import { withGift } from '../../shared/shop.ts'
import type { Board, BoardRow, Me, Range } from '../../shared/players.ts'
import { REGIONS } from '../../shared/regions.ts'
import type { Backend } from '../lib/backend.ts'
import type { Season } from '../scene/kit.ts'
import { Picture } from './Picture.tsx'

const NAMES: [Range, string][] = [['dnes', 'Dnes'], ['tyden', 'Týden'], ['mesic', 'Měsíc'], ['celkem', 'Celkem']]
const days = (n: number) => `${n} ${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`

export function BoardPage({ backend, me, season, onProfile, onJoin }: { backend: Backend; me: Me; season: Season; onProfile: (nick: string) => void; onJoin: () => void }) {
  const [range, setRange] = useState<Range>('dnes')
  const [kind, setKind] = useState<'hraci' | 'kraje'>('hraci')
  const [board, setBoard] = useState<Board | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let off = false
    setFailed(false)
    backend.board(range).then((b) => { if (!off) setBoard(b) }, () => { if (!off) setFailed(true) })
    return () => { off = true }
  }, [backend, range, me.nick])
  const samples = board?.players.some((r) => r.sample), top = board?.players.slice(0, 3) ?? []
  const row = (r: BoardRow) => (
    <li key={r.nick} className={r.nick === me.nick ? 'mine' : ''}><button onClick={() => onProfile(r.nick)}>
      <span className="rank">{r.rank}.</span><Picture gear={withGift(r.gear, gameDate())} season={season} size={120} />
      <span className="name"><b>{r.nick}</b><small>{REGIONS[r.home]}{range !== 'dnes' && `, ${days(r.days)}`}</small></span><strong>{r.points}</strong>
    </button></li>
  )
  return (
    <div className="page board"><section>
      <h1>Kdo došel nejdál</h1>
      <div className="tabs" role="group" aria-label="Období">{NAMES.map(([r, n]) => <button key={r} aria-pressed={r === range} onClick={() => setRange(r)}>{n}</button>)}</div>
      <div className="switch" role="group" aria-label="Pořadí"><button aria-pressed={kind === 'hraci'} onClick={() => setKind('hraci')}>Hráči</button><button aria-pressed={kind === 'kraje'} onClick={() => setKind('kraje')}>Kraje</button></div>
      {failed && <p role="alert">Tabulku se nepodařilo načíst. Zkus to za chvíli.</p>}
      {board && !failed && (kind === 'hraci' ? <>
        {top.length === 3 && <ol className="podium">{[top[1]!, top[0]!, top[2]!].map((r) => <li key={r.nick} className={`p${top.indexOf(r) + 1}${r.nick === me.nick ? ' mine' : ''}`}><button onClick={() => onProfile(r.nick)}><Picture gear={withGift(r.gear, gameDate())} season={season} /><span><b>{r.nick}</b>{r.points}</span></button></li>)}</ol>}
        <ol className="rows">{(top.length === 3 ? board.players.slice(3) : board.players).map(row)}</ol>
        {board.mine && !board.players.some((r) => r.nick === me.nick) && <ol className="rows">{row(board.mine)}</ol>}
        {!board.total && <p className="empty">Zatím tu nikdo není. Dojdi dnešní cestu a budeš první.</p>}
      </> : <>
        <p>Průměr bodů za jednu cestu. Kraj si vybíráš při založení účtu.</p>
        <ol className="rows regions">{board.regions.map((r, i) => <li key={r.region} className={r.region === me.home ? 'mine' : ''}><span className="rank">{i + 1}.</span><span className="name"><b>{REGIONS[r.region]}</b><i style={{ width: `${r.average / 5}%` }} /><small>{r.players} {r.players === 1 ? 'hráč' : r.players < 5 ? 'hráči' : 'hráčů'}</small></span><strong>{r.average}</strong></li>)}</ol>
      </>)}
      {!me.nick && <div className="join"><p><b>Chybíš tu ty</b>Založ si účet, dojdi dnešní cestu a budeš v tabulce.</p><button className="go" onClick={onJoin}>Založit účet</button></div>}
      {samples && <p className="note">Hráči v tabulce jsou ukázkoví, než se hra připojí k serveru.</p>}
      {!backend.online && !samples && <p className="note">Tabulka zatím ukazuje jen hráče z tohoto prohlížeče.</p>}
    </section></div>
  )
}
