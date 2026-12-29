import { addDays, diffDays, START_DATE } from './calendar.ts'
import { normalize, tierOf } from './scoring.ts'
import type { Gear } from './shop.ts'
import type { DayResult, RegionId } from './types.ts'

/** Přihlášený hráč nebo host (nick === null), tak jak vidí sám sebe. */
export interface Me { nick: string | null; home: RegionId | null; since: string; gear: Gear; owned: string[]; coins: number; streak: number }

export const RANGES = ['dnes', 'tyden', 'mesic', 'celkem'] as const
export type Range = (typeof RANGES)[number]
export interface BoardRow { rank: number; nick: string; home: RegionId; points: number; days: number; gear: Gear; sample?: boolean }
export interface RegionRow { region: RegionId; players: number; average: number }
export interface Board { players: BoardRow[]; regions: RegionRow[]; total: number; mine: BoardRow | null }

export interface Profile {
  nick: string; home: RegionId; since: string; gear: Gear; sample?: boolean
  days: number; points: number; average: number; streak: number; bestStreak: number
  gold: number; silver: number; bronze: number; places: Visit[]
  last: { date: string; total: number; place: Pick<DayResult['place'], 'name' | 'landmark'> }[]
}
/** Navštívená obec. Dnešní nemá v profilu souřadnice, protože její poloha je dnešní otázka. */
export interface Visit { id: string; name: string; region: RegionId; date: string; lat?: number; lon?: number }

/** Kapesné do začátku. */
export const START_COINS = 50
export const FINISH_COINS = 10, POINTS_PER_COIN = 10, STREAK_COINS = 5, STREAK_CAP = 6

/** Kolikátý den v řadě byl každý z odehraných dnů. */
function runs(dates: string[]) {
  let prev = '', n = 0
  return [...dates].sort().map((date) => { n = prev && diffDays(date, prev) === 1 ? n + 1 : 1; prev = date; return { date, n } })
}
export function streaks(dates: string[], today: string) {
  const r = runs(dates), last = r.at(-1)
  return { now: last && diffDays(today, last.date) <= 1 ? last.n : 0, best: Math.max(0, ...r.map((x) => x.n)) }
}

export const dayCoins = (total: number, streak: number) => {
  const points = Math.round(total / POINTS_PER_COIN), bonus = STREAK_COINS * Math.min(streak - 1, STREAK_CAP)
  return { finish: FINISH_COINS, points, bonus, sum: FINISH_COINS + points + bonus }
}
/** Peněženka se vždy počítá z výsledků, takže se nemůže rozejít s tím, co hráč odehrál. */
export function earned(results: { date: string; total: number }[]): number {
  const total = new Map(results.map((r) => [r.date, r.total]))
  return runs([...total.keys()]).reduce((s, { date, n }) => s + dayCoins(total.get(date)!, n).sum, START_COINS)
}

export const rangeStart = (range: Range, today: string) => {
  const from = range === 'dnes' ? today
    : range === 'tyden' ? addDays(today, -((new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7))
    : range === 'mesic' ? today.slice(0, 8) + '01' : START_DATE
  return from < START_DATE ? START_DATE : from
}

const TITLES = [[365, 'Legenda cest'], [180, 'Horal'], [90, 'Stezkař'], [30, 'Poutník'], [7, 'Tulák'], [0, 'Výletník']] as const
export const titleOf = (days: number) => TITLES.find(([n]) => days >= n)![1]

/** Každá obec jednou, naposledy navštívené první. */
export function visits(results: Pick<DayResult, 'date' | 'place'>[]): Visit[] {
  const seen = new Map<string, Visit>()
  for (const { date, place: { id, name, region, lat, lon } } of [...results].sort((a, b) => b.date.localeCompare(a.date))) if (!seen.has(id)) seen.set(id, { id, name, region, date, lat, lon })
  return [...seen.values()]
}

export function toProfile(p: { nick: string; home: RegionId; since: string; gear: Gear }, results: Pick<DayResult, 'date' | 'total' | 'place'>[], today: string): Profile {
  const points = results.reduce((s, r) => s + r.total, 0), s = streaks(results.map((r) => r.date), today)
  const count = (t: string) => results.filter((r) => tierOf(r.total) === t).length
  return {
    ...p, days: results.length, points, average: results.length ? Math.round(points / results.length) : 0, streak: s.now, bestStreak: s.best,
    gold: count('zlato'), silver: count('stribro'), bronze: count('bronz'),
    places: visits(results).map(({ lat, lon, ...v }) => (v.date === today ? v : { ...v, lat, lon })),
    last: [...results].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12).map(({ date, total, place }) => ({ date, total, place: { name: place.name, landmark: place.landmark } })),
  }
}

/** Sestaví tabulku ze součtů jednotlivých hráčů. Používá ji verze bez serveru; server počítá totéž v SQL. */
export function toBoard(rows: Omit<BoardRow, 'rank'>[], mine: string | null, limit = 100): Board {
  const sorted = [...rows].sort((a, b) => b.points - a.points || a.nick.localeCompare(b.nick, 'cs'))
  const players = sorted.map((r) => ({ ...r, rank: 1 + sorted.findIndex((x) => x.points === r.points) }))
  const by = new Map<RegionId, { players: number; points: number; days: number }>()
  for (const r of rows) { const x = by.get(r.home) ?? { players: 0, points: 0, days: 0 }; by.set(r.home, { players: x.players + 1, points: x.points + r.points, days: x.days + r.days }) }
  const regions = [...by].map(([region, x]) => ({ region, players: x.players, average: Math.round(x.points / x.days) })).sort((a, b) => b.average - a.average || b.players - a.players)
  return { players: players.slice(0, limit), regions, total: rows.length, mine: players.find((r) => r.nick === mine) ?? null }
}

export const nickKey = (nick: string) => normalize(nick)
const RESERVED = ['admin', 'administrator', 'moderator', 'pepik', 'cesky pepik', 'podpora']
/** Vrací text chyby, nebo null. Stejná pravidla platí v prohlížeči i na serveru. */
export function nickError(nick: unknown): string | null {
  if (typeof nick !== 'string') return 'Vymysli si přezdívku.'
  if (nick.length < 3 || nick.length > 20) return 'Přezdívka má mít 3 až 20 znaků.'
  if (!/^[\p{L}\d][\p{L}\d ._-]*$/u.test(nick) || nick !== nick.trim() || /\s\s/.test(nick)) return 'V přezdívce můžou být jen písmena, číslice, mezera, tečka, pomlčka a podtržítko.'
  if (nickKey(nick).length < 3) return 'Přezdívka potřebuje aspoň tři písmena nebo číslice.'
  return RESERVED.includes(nickKey(nick)) ? 'Tahle přezdívka je zabraná.' : null
}
export function passwordError(p: unknown): string | null {
  return typeof p !== 'string' || p.length < 8 ? 'Heslo má mít aspoň 8 znaků.' : p.length > 100 ? 'Heslo je moc dlouhé.' : null
}
