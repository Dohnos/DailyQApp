import type { AnswerRecord, MapQuestion, Place, PublicPlace, PublicQuestion, Question, RawAnswer, Solution } from './types.ts'

export const MAX_PER_QUESTION = 100
export const MAX_TOTAL = 500
export const HINT_POINTS = 60
export const QUESTION_COUNT = 5

export type Tier = 'bronz' | 'stribro' | 'zlato'
/** Do kolika kilometrů se počítá, že hůl sedí přímo v obci. */
export const NEAR_KM = 12
export const tierOf = (total: number): Tier => (total >= 400 ? 'zlato' : total >= 250 ? 'stribro' : 'bronz')

export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[b.length]!
}

/** Uzná odpověď bez háčků a čárek i s drobným překlepem. */
export function matches(text: string, accept: string[]): boolean {
  const t = normalize(text)
  if (!t) return false
  return accept.map(normalize).some((a) => t === a || distance(t, a) <= (a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0))
}

export function kmBetween(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const r = Math.PI / 180
  const h = Math.sin(((bLat - aLat) * r) / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(((bLon - aLon) * r) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Plný počet do `full`, pak rovnoměrně dolů až k nule v `zero`. */
export function falloff(off: number, full: number, zero: number): number {
  if (off <= full) return MAX_PER_QUESTION
  if (off >= zero) return 0
  return Math.max(1, Math.round(MAX_PER_QUESTION * (1 - (off - full) / (zero - full))))
}

export const MAP_FULL_KM = 12
export const MAP_ZERO_KM = 150

/** Vyhodnotí odpověď. Vrací null, když odpověď nepatří k otázce nebo je poškozená. */
export function grade(q: Question, raw: RawAnswer): AnswerRecord | null {
  const done = (points: number, solution: Solution): AnswerRecord => ({ raw, points, solution, explain: q.explain })
  switch (q.kind) {
    case 'ab':
    case 'choice':
      if (raw.kind !== q.kind || !Number.isInteger(raw.choice) || raw.choice < 0 || raw.choice >= q.options.length) return null
      return done(raw.choice === q.correct ? MAX_PER_QUESTION : 0, { kind: q.kind, correct: q.correct })
    case 'write':
      if (raw.kind !== 'write' || typeof raw.text !== 'string' || raw.text.length > 80) return null
      return done(matches(raw.text, [q.answer, ...q.accept]) ? (raw.hint ? HINT_POINTS : MAX_PER_QUESTION) : 0, { kind: 'write', answer: q.answer })
    case 'slider':
      if (raw.kind !== 'slider' || !Number.isFinite(raw.value) || raw.value < q.min || raw.value > q.max) return null
      return done(falloff(Math.abs(raw.value - q.answer), q.full, q.zero), { kind: 'slider', answer: q.answer })
    case 'map': {
      if (raw.kind !== 'map' || !Number.isFinite(raw.lat) || !Number.isFinite(raw.lon) || Math.abs(raw.lat) > 90 || Math.abs(raw.lon) > 180) return null
      const km = kmBetween(raw.lat, raw.lon, q.lat, q.lon)
      return done(falloff(km, MAP_FULL_KM, MAP_ZERO_KM), { kind: 'map', lat: q.lat, lon: q.lon, km: Math.round(km) })
    }
  }
}

export function mapQuestion(p: Pick<Place, 'name' | 'lat' | 'lon'>): MapQuestion {
  return { kind: 'map', text: `Kde leží ${p.name}? Zapíchni hůl do mapy.`, explain: '', lat: p.lat, lon: p.lon }
}

export const allQuestions = (p: Place): Question[] => [...p.questions, mapQuestion(p)]

export function toPublicQuestion(q: Question): PublicQuestion {
  switch (q.kind) {
    case 'ab': return { kind: 'ab', text: q.text, options: [...q.options] }
    case 'choice': return { kind: 'choice', text: q.text, options: [...q.options] }
    case 'write': return { kind: 'write', text: q.text, length: q.answer.replace(/[^\p{L}\d]/gu, '').length, first: q.answer[0]!.toUpperCase() }
    case 'slider': return { kind: 'slider', text: q.text, min: q.min, max: q.max, unit: q.unit }
    case 'map': return { kind: 'map', text: q.text }
  }
}

export const toPublicPlace = ({ id, name, where, region, landmark, hello, advice, note }: Place): PublicPlace =>
  ({ id, name, where, region, landmark, hello, advice, ...(note ? { note } : {}) })
