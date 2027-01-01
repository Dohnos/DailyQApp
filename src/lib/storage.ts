import { START_DATE } from '../../shared/calendar.ts'
import type { Gear } from '../../shared/shop.ts'
import type { AnswerRecord, RegionId } from '../../shared/types.ts'

const KEY = 'cesky-pepik:v1'
export interface Slot { placeId: string; answers: AnswerRecord[] }
export type Days = Record<string, Slot>
/** Hráč uložený v tomto prohlížeči. Bez účtu je to host. */
export interface LocalPlayer { days: Days; owned: string[]; gear: Gear; since: string; account?: { nick: string; home: RegionId; salt: string; hash: string; rescue?: string } }
interface Settings { sound: boolean; music: boolean; welcomed: boolean }
interface Saved extends Settings { players: Record<string, LocalPlayer>; current: string; token?: string }

export const GUEST = 'host'
const fresh = (): LocalPlayer => ({ days: {}, owned: [], gear: {}, since: START_DATE })
let data: Saved = { players: {}, current: GUEST, sound: true, music: true, welcomed: false }
let durable = true

const goodDays = (d: unknown): Days => Object.fromEntries(Object.entries((d ?? {}) as Days).filter(([, s]) => s && typeof s.placeId === 'string' && Array.isArray(s.answers)))

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return
    const v = JSON.parse(raw) as Partial<Saved> & { days?: unknown }
    if (!v || typeof v !== 'object') return
    // první verze hry měla jen dny jediného hráče
    const players = v.players ?? (v.days ? { [GUEST]: { ...fresh(), days: v.days as Days } } : {})
    data = {
      sound: v.sound !== false, music: v.music !== false, welcomed: !!v.welcomed, token: v.token, current: v.current ?? GUEST,
      players: Object.fromEntries(Object.entries(players).map(([id, p]) => [id, { ...fresh(), ...p, days: goodDays(p.days) }])),
    }
  } catch { durable = false }
}
function write() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); durable = true } catch { durable = false }
}
read()
// hra otevřená ve dvou panelech nesmí přepsat postup té druhé
if (typeof addEventListener === 'function') addEventListener('storage', (e) => { if (e.key === KEY) read() })

const setting = <K extends keyof Settings>(k: K) => ({ get: () => data[k], set: (v: Settings[K]) => { read(); data = { ...data, [k]: v }; write() } })
export const settings = { sound: setting('sound'), music: setting('music'), welcomed: setting('welcomed') }

export const store = {
  /** Přihlášený hráč tohoto prohlížeče, nebo host. */
  player: () => { read(); return data.players[data.current] ?? fresh() },
  players: () => { read(); return data.players },
  update(f: (p: LocalPlayer) => LocalPlayer) { read(); data = { ...data, players: { ...data.players, [data.current]: f(data.players[data.current] ?? fresh()) } }; write() },
  /** Uloží hráče pod novým klíčem a přihlásí ho. Host tím zmizí, jeho postup má účet. */
  promote(id: string, p: LocalPlayer) { read(); const { [GUEST]: _, ...rest } = data.players; data = { ...data, players: { ...rest, [id]: p }, current: id }; write() },
  switchTo(id: string) { read(); data = { ...data, current: id }; write() },
  drop() { read(); const { [data.current]: _, ...rest } = data.players; data = { ...data, players: rest, current: GUEST }; write() },
  /** Klíč pro server: host má náhodný, přihlášený dostane klíč relace. */
  token() {
    if (!data.token) { data = { ...data, token: [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('') }; write() }
    return data.token!
  },
  setToken(token?: string) { read(); data = { ...data, token }; write() },
  get durable() { return durable },
}
export const localDays = {
  get: (d: string) => store.player().days[d],
  set: (d: string, s: Slot) => store.update((p) => ({ ...p, days: { ...p.days, [d]: s } })),
  all: () => store.player().days,
}
