import type { AnswerRecord } from '../../shared/types.ts'

const KEY = 'cesky-pepik:v1'
export interface Slot { placeId: string; answers: AnswerRecord[] }
interface Saved { days: Record<string, Slot>; sound: boolean; token?: string }

let data: Saved = { days: {}, sound: true }
let durable = true

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return
    const v = JSON.parse(raw) as Partial<Saved>
    if (v && typeof v.days === 'object' && v.days) data = { sound: v.sound !== false, token: v.token, days: Object.fromEntries(Object.entries(v.days).filter(([, s]) => s && typeof s.placeId === 'string' && Array.isArray(s.answers))) }
  } catch { durable = false }
}
function write() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); durable = true } catch { durable = false }
}
read()
// hra otevřená ve dvou panelech nesmí přepsat postup té druhé
if (typeof addEventListener === 'function') addEventListener('storage', (e) => { if (e.key === KEY) read() })

export const store = {
  days: {
    get: (d: string) => { read(); return data.days[d] },
    set: (d: string, s: Slot) => { read(); data = { ...data, days: { ...data.days, [d]: s } }; write() },
    all: () => { read(); return data.days },
  },
  get sound() { return data.sound },
  set sound(on: boolean) { data = { ...data, sound: on }; write() },
  /** Náhodný klíč hráče pro server. Bez jména a e-mailu. */
  token() {
    if (!data.token) { data = { ...data, token: [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('') }; write() }
    return data.token!
  },
  get durable() { return durable },
}
