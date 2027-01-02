import { addDays, dayNumber, gameDate, itineraryIndex } from '../../shared/calendar.ts'
import { earned, nickError, nickKey, passwordError, rangeStart, streaks, toBoard, toProfile, type Board, type BoardRow, type Me, type Profile, type Range } from '../../shared/players.ts'
import { PLACES } from '../../shared/places.ts'
import { allQuestions, grade, QUESTION_COUNT, toPublicPlace, toPublicQuestion } from '../../shared/scoring.ts'
import { headingOn } from '../../shared/route.ts'
import { hashPassword, hashRescue, newRescueCode, randomHex, rescueKey, sameHash } from '../../shared/secret.ts'
import { cleanGear, itemById, onSale, type Gear } from '../../shared/shop.ts'
import type { AnswerRecord, DayResult, DayStats, DayView, RawAnswer, RegionId } from '../../shared/types.ts'
import { samplePlayers } from './samples.ts'
import { GUEST, localDays, store, type Days, type LocalPlayer, type Slot } from './storage.ts'

/** Denní hra. */
export interface DayBackend {
  loadDay(date: string): Promise<DayView>
  answer(date: string, position: number, raw: RawAnswer): Promise<AnswerRecord>
  history(): Promise<DayResult[]>
  stats(date: string): Promise<DayStats | null>
}
/** Přihlášený hráč a jeho záchranný kód, který se ukáže jen jednou. */
export interface Entered { me: Me; code: string }
/** Jediné místo, přes které hra čte a zapisuje. Uložiště se dá vyměnit bez zásahu do obrazovek. */
export interface Backend extends DayBackend {
  /** Sdílí se tabulka mezi zařízeními? */ readonly online: boolean
  me(): Promise<Me>
  register(nick: string, password: string, home: RegionId): Promise<Entered>
  /** Nastaví nové heslo záchranným kódem a přihlásí. */ recover(nick: string, code: string, password: string): Promise<Entered>
  /** Nový záchranný kód, starý přestane platit. */ newCode(): Promise<string>
  login(nick: string, password: string): Promise<Me>
  logout(): Promise<Me>
  remove(password: string): Promise<Me>
  update(change: { gear?: Gear; home?: RegionId }): Promise<Me>
  buy(item: string): Promise<Me>
  board(range: Range): Promise<Board>
  profile(nick: string): Promise<Profile>
}
/** Chyba, jejíž text se může ukázat hráči. */
export class Refused extends Error {}

const placeOn = (date: string) => PLACES[itineraryIndex(date, PLACES.length)]!

function toResult(date: string, slot: Slot): DayResult | null {
  const p = PLACES.find((x) => x.id === slot.placeId)
  if (!p || slot.answers.length < QUESTION_COUNT) return null
  const last = slot.answers[QUESTION_COUNT - 1]!.solution
  const points = slot.answers.map((a) => a.points)
  return {
    date, number: dayNumber(date), points, total: points.reduce((a, b) => a + b, 0), km: last.kind === 'map' ? last.km : 0,
    place: { id: p.id, name: p.name, region: p.region, landmark: p.landmark, lat: p.lat, lon: p.lon },
  }
}
const results = (days: Days) => Object.entries(days).map(([d, s]) => toResult(d, s)).filter((r) => r !== null).sort((a, b) => a.date.localeCompare(b.date))

class LocalDays implements DayBackend {
  constructor(private slots: { get(date: string): Slot | undefined; set(date: string, s: Slot): void; all(): Days }) {}

  async loadDay(date: string): Promise<DayView> {
    const saved = this.slots.get(date)
    // rozehraný den drží své místo, i kdyby se itinerář mezitím změnil
    const p = PLACES.find((x) => x.id === saved?.placeId) ?? placeOn(date), next = placeOn(addDays(date, 1))
    return {
      date, number: dayNumber(date), place: toPublicPlace(p), questions: allQuestions(p).map(toPublicQuestion),
      answers: saved?.answers ?? [], tomorrow: { region: next.region, landmark: next.landmark },
      heading: headingOn(date, PLACES),
    }
  }

  async answer(date: string, position: number, raw: RawAnswer) {
    const slot = this.slots.get(date) ?? { placeId: placeOn(date).id, answers: [] }
    const known = slot.answers[position]
    if (known) return known
    const place = PLACES.find((x) => x.id === slot.placeId)!
    const record = position === slot.answers.length ? grade(allQuestions(place)[position]!, raw) : null
    if (!record) throw new Error('Neplatná odpověď')
    this.slots.set(date, { ...slot, answers: [...slot.answers, record] })
    return record
  }

  async history() { return results(this.slots.all()) }
  async stats(_date: string): Promise<DayStats | null> { return null }
}

/** Dny na zkoušku: nic neukládá. */
export function trialBackend(): DayBackend {
  const mem: Days = {}
  return new LocalDays({ get: (d) => mem[d], set: (d, s) => { mem[d] = s }, all: () => mem })
}

/** Vše v tomto prohlížeči (localStorage), včetně účtů. */
export class LocalBackend extends LocalDays implements Backend {
  readonly online = false
  constructor() { super(localDays) }

  async me(): Promise<Me> {
    const p = store.player(), r = results(p.days)
    return {
      nick: p.account?.nick ?? null, home: p.account?.home ?? null, since: p.since, gear: cleanGear(p.gear, p.owned), owned: p.owned,
      coins: earned(r) - p.owned.reduce((s, id) => s + (itemById(id)?.price ?? 0), 0), streak: streaks(r.map((x) => x.date), gameDate()).now,
    }
  }
  async register(nick: string, password: string, home: RegionId) {
    const bad = nickError(nick) ?? passwordError(password), id = nickKey(nick)
    if (bad) throw new Refused(bad)
    if (store.player().account) throw new Refused('Účet už máš založený.')
    if (Object.hasOwn(store.players(), id) || samplePlayers().some((s) => nickKey(s.nick) === id)) throw new Refused('Tuhle přezdívku už někdo má.')
    const salt = randomHex(16), hash = await hashPassword(password, salt)
    store.promote(id, { ...store.player(), since: gameDate(), account: { nick, home, salt, hash } })
    return { code: await this.newCode(), me: await this.me() }
  }
  async newCode() {
    const account = store.player().account, code = newRescueCode()
    if (!account) throw new Refused('Nejdřív se přihlas.')
    const rescue = await hashRescue(nickKey(account.nick), rescueKey(code)!)
    store.update((p) => ({ ...p, account: p.account && { ...p.account, rescue } }))
    return code
  }
  async recover(nick: string, code: string, password: string) {
    const bad = passwordError(password), id = nickKey(nick), typed = rescueKey(code), all = store.players()
    if (bad) throw new Refused(bad)
    const known = Object.hasOwn(all, id) ? all[id]!.account?.rescue : undefined
    if (!typed || !known || !sameHash(await hashRescue(id, typed), known)) throw new Refused('Přezdívka nebo záchranný kód nesedí.')
    const salt = randomHex(16), hash = await hashPassword(password, salt)
    store.switchTo(id)
    store.update((p) => ({ ...p, account: p.account && { ...p.account, salt, hash } }))
    return { code: await this.newCode(), me: await this.me() }
  }
  private async check(p: LocalPlayer | undefined, password: string) { return !!p?.account && sameHash(await hashPassword(password, p.account.salt), p.account.hash) }
  async login(nick: string, password: string) {
    const id = nickKey(nick), all = store.players()
    if (!(await this.check(Object.hasOwn(all, id) ? all[id] : undefined, password))) throw new Refused('Přezdívka nebo heslo nesedí. Účet zatím platí jen v prohlížeči, kde vznikl.')
    store.switchTo(id)
    return this.me()
  }
  async logout() { store.switchTo(GUEST); return this.me() }
  async remove(password: string) {
    if (!(await this.check(store.player(), password))) throw new Refused('Heslo nesedí.')
    store.drop()
    return this.me()
  }
  async update({ gear, home }: { gear?: Gear; home?: RegionId }) {
    store.update((p) => ({ ...p, ...(gear ? { gear: cleanGear(gear, p.owned) } : {}), ...(home && p.account ? { account: { ...p.account, home } } : {}) }))
    return this.me()
  }
  async buy(id: string) {
    const item = itemById(id), me = await this.me()
    if (!item) throw new Refused('Tohle v obchodě není.')
    if (me.owned.includes(id)) return me
    if (!onSale(item, gameDate())) throw new Refused('Tahle věc teď není v prodeji.')
    if (me.coins < item.price) throw new Refused('Na tohle ještě nemáš dost grošů.')
    store.update((p) => ({ ...p, owned: [...p.owned, id], gear: { ...p.gear, [item.slot]: id } }))
    return this.me()
  }
  async board(range: Range) {
    const from = rangeStart(range, gameDate()), rows: Omit<BoardRow, 'rank'>[] = []
    const put = (nick: string, home: RegionId, gear: Gear, all: Pick<DayResult, 'date' | 'total'>[], sample?: boolean) => {
      const r = all.filter((x) => x.date >= from)
      if (r.length) rows.push({ nick, home, gear, points: r.reduce((s, x) => s + x.total, 0), days: r.length, sample })
    }
    for (const p of Object.values(store.players())) if (p.account) put(p.account.nick, p.account.home, cleanGear(p.gear, p.owned), results(p.days))
    for (const s of samplePlayers()) put(s.nick, s.home, s.gear, s.results, true)
    return toBoard(rows, store.player().account?.nick ?? null)
  }
  async profile(nick: string) {
    if (!store.player().account) throw new Refused('Detail hráče vidí jen přihlášení.')
    const id = nickKey(nick), all = store.players(), p = Object.hasOwn(all, id) ? all[id] : undefined
    if (p?.account) return toProfile({ nick: p.account.nick, home: p.account.home, since: p.since, gear: cleanGear(p.gear, p.owned) }, results(p.days), gameDate())
    const s = samplePlayers().find((x) => nickKey(x.nick) === id)
    if (!s) throw new Refused('Takového hráče neznáme.')
    return { ...toProfile({ nick: s.nick, home: s.home, since: s.since, gear: s.gear }, s.results, gameDate()), sample: true }
  }
}

/** Cloudflare Worker + D1. Zapíná se sestavením s VITE_BACKEND=api. */
export class ApiBackend implements Backend {
  readonly online = true
  private async call<T>(path: string, body?: unknown, retry = true): Promise<T> {
    const token = store.token()
    const r = await fetch('/api' + path, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    // vypršelé přihlášení: pokračuj jako host
    if (r.status === 401 && retry) { store.setToken(); return this.call(path, body, false) }
    if (!r.ok) {
      const e = await r.json().catch(() => null) as { error?: string } | null
      throw r.status < 500 && e?.error ? new Refused(e.error) : new Error(`Server odpověděl ${r.status}`)
    }
    return r.json() as Promise<T>
  }
  private async enter<T extends { me: Me }>(path: string, body: unknown) { const { token, ...r } = await this.call<T & { token: string }>(path, body); store.setToken(token); return r }
  loadDay(date: string) { return this.call<DayView>(`/day/${date}`) }
  answer(date: string, position: number, raw: RawAnswer) { return this.call<AnswerRecord>(`/day/${date}/answer`, { position, raw }, false) }
  history() { return this.call<DayResult[]>('/history') }
  stats(date: string) { return this.call<DayStats>(`/stats/${date}`).catch(() => null) }
  me() { return this.call<Me>('/me') }
  register(nick: string, password: string, home: RegionId) { return this.enter<Entered>('/register', { nick, password, home }) }
  recover(nick: string, code: string, password: string) { return this.enter<Entered>('/recover', { nick, code, password }) }
  async newCode() { return (await this.call<{ code: string }>('/code', {}, false)).code }
  async login(nick: string, password: string) { return (await this.enter<{ me: Me }>('/login', { nick, password })).me }
  async logout() { await this.call('/logout', {}).catch(() => {}); store.setToken(); return this.me() }
  async remove(password: string) { await this.call('/delete', { password }, false); store.setToken(); return this.me() }
  update(change: { gear?: Gear; home?: RegionId }) { return this.call<Me>('/me', change, false) }
  buy(item: string) { return this.call<Me>('/buy', { item }, false) }
  board(range: Range) { return this.call<Board>(`/board/${range}`) }
  profile(nick: string) { return this.call<Profile>(`/profile/${encodeURIComponent(nick)}`) }
}

export const createBackend = (): Backend => (import.meta.env.VITE_BACKEND === 'api' ? new ApiBackend() : new LocalBackend())
