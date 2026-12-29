import { addDays, dayNumber, itineraryIndex } from '../../shared/calendar.ts'
import { PLACES } from '../../shared/places.ts'
import { allQuestions, grade, QUESTION_COUNT, toPublicPlace, toPublicQuestion } from '../../shared/scoring.ts'
import type { AnswerRecord, DayResult, DayStats, DayView, RawAnswer } from '../../shared/types.ts'
import { store, type Slot } from './storage.ts'

/** Jediné místo, přes které hra čte a zapisuje. Uložiště se dá vyměnit bez zásahu do obrazovek. */
export interface Backend {
  loadDay(date: string): Promise<DayView>
  answer(date: string, position: number, raw: RawAnswer): Promise<AnswerRecord>
  history(): Promise<DayResult[]>
  stats(date: string): Promise<DayStats | null>
}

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

/** Vše v tomto prohlížeči (localStorage). */
export class LocalBackend implements Backend {
  constructor(private slots: { get(date: string): Slot | undefined; set(date: string, s: Slot): void; all(): Record<string, Slot> } = store.days) {}

  async loadDay(date: string): Promise<DayView> {
    const saved = this.slots.get(date)
    // rozehraný den drží své místo, i kdyby se itinerář mezitím změnil
    const p = PLACES.find((x) => x.id === saved?.placeId) ?? placeOn(date)
    return {
      date, number: dayNumber(date), place: toPublicPlace(p), questions: allQuestions(p).map(toPublicQuestion),
      answers: saved?.answers ?? [], tomorrow: placeOn(addDays(date, 1)).region,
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

  async history() {
    return Object.entries(this.slots.all()).map(([d, s]) => toResult(d, s)).filter((r) => r !== null).sort((a, b) => a.date.localeCompare(b.date))
  }

  async stats() { return null }
}

/** Dny na zkoušku: nic neukládá. */
export function trialBackend(): Backend {
  const mem: Record<string, Slot> = {}
  return new LocalBackend({ get: (d) => mem[d], set: (d, s) => { mem[d] = s }, all: () => mem })
}

/** Cloudflare Worker + D1. Zapíná se sestavením s VITE_BACKEND=api. */
export class ApiBackend implements Backend {
  private async call<T>(path: string, body?: unknown): Promise<T> {
    const r = await fetch('/api' + path, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${store.token()}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!r.ok) throw new Error(`Server odpověděl ${r.status}`)
    return r.json() as Promise<T>
  }
  loadDay(date: string) { return this.call<DayView>(`/day/${date}`) }
  answer(date: string, position: number, raw: RawAnswer) { return this.call<AnswerRecord>(`/day/${date}/answer`, { position, raw }) }
  history() { return this.call<DayResult[]>('/history') }
  stats(date: string) { return this.call<DayStats>(`/stats/${date}`).catch(() => null) }
}

export const createBackend = (): Backend => (import.meta.env.VITE_BACKEND === 'api' ? new ApiBackend() : new LocalBackend())
