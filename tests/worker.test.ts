import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { addDays, START_DATE } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import type { AnswerRecord, DayView } from '../shared/types.ts'

// Tenká náhrada D1 nad skutečným SQLite: běží proti ní pravé migrace i seed.
class Stmt {
  constructor(private db: DatabaseSync, private sql: string, private args: (string | number)[] = []) {}
  bind(...a: (string | number)[]) { return new Stmt(this.db, this.sql, a) }
  run() { return { results: this.db.prepare(this.sql).all(...this.args) } }
  async all() { return this.run() }
  async first(col?: string) { const r = this.run().results[0] as Record<string, unknown> | undefined; return r ? (col ? r[col] : r) : null }
}
let db: DatabaseSync, call: (path: string, o?: { body?: unknown; token?: string; method?: string }) => Promise<{ status: number; data: any }>
const A = 'a'.repeat(48), B = 'b'.repeat(48)

beforeAll(() => { execFileSync('node', ['scripts/seed.ts']) })
beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(START_DATE + 'T12:00:00Z') })
  db = new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys = ON')
  db.exec(readFileSync('migrations/0001_init.sql', 'utf8'))
  const seed = readFileSync('.seed.sql', 'utf8')
  db.exec(seed); db.exec(seed)
  const D1 = { prepare: (s: string) => new Stmt(db, s), async batch(l: Stmt[]) { db.exec('BEGIN'); try { const r = l.map((x) => x.run()); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } } }
  const file = '../worker/index.ts'
  const worker = (await import(/* @vite-ignore */ file)).default
  call = async (path, { body, token = A, method } = {}) => {
    const r: Response = await worker.fetch(new Request('https://x/api' + path, { method: method ?? (body ? 'POST' : 'GET'), headers: token ? { authorization: `Bearer ${token}` } : {}, body: body ? JSON.stringify(body) : undefined }), { DB: D1 })
    return { status: r.status, data: await r.json() }
  }
})

const p = PLACES[0]!
const right = [
  { kind: 'ab', choice: p.questions[0].correct }, { kind: 'write', text: p.questions[1].answer, hint: false },
  { kind: 'choice', choice: p.questions[2].correct }, { kind: 'slider', value: p.questions[3].answer }, { kind: 'map', lat: p.lat, lon: p.lon },
]
const url = `/day/${START_DATE}`

describe('API', () => {
  it('pošle den bez řešení', async () => {
    const { status, data } = await call(url)
    expect(status).toBe(200)
    expect((data as DayView).place.name).toBe(p.name)
    expect(JSON.stringify(data)).not.toMatch(/"(correct|answer|accept|explain|lat|lon)"/)
  })

  it('celý den: body počítá server a výsledek je v historii i průměru', async () => {
    for (const [position, raw] of right.entries()) {
      const { status, data } = await call(url + '/answer', { body: { position, raw } })
      expect([status, (data as AnswerRecord).points]).toEqual([200, 100])
    }
    const h = (await call('/history')).data
    expect(h).toHaveLength(1)
    expect(h[0]).toMatchObject({ total: 500, points: [100, 100, 100, 100, 100], km: 0, place: { id: p.id } })
    expect((await call(`/stats/${START_DATE}`)).data).toEqual({ players: 1, average: 500 })
    expect((await call('/history', { token: B })).data).toEqual([])
  })

  it('druhý pokus nic nezmění a otázky se nedají přeskočit', async () => {
    const wrong = { kind: 'ab', choice: 1 - p.questions[0].correct }
    expect((await call(url + '/answer', { body: { position: 0, raw: wrong } })).data.points).toBe(0)
    expect((await call(url + '/answer', { body: { position: 0, raw: right[0] } })).data.points).toBe(0)
    expect((await call(url + '/answer', { body: { position: 3, raw: right[3] } })).status).toBe(409)
  })

  it('odmítne budoucnost, dávnou minulost, cizí tvar i chybějící klíč', async () => {
    expect((await call(`/day/${addDays(START_DATE, 1)}`)).status).toBe(404)
    expect((await call(`/stats/${addDays(START_DATE, 1)}`)).status).toBe(404)
    expect((await call('/day/nesmysl')).status).toBe(404)
    expect((await call(url, { token: '' })).status).toBe(401)
    expect((await call(url + '/answer', { body: { position: 0, raw: { kind: 'map', lat: 1, lon: 1 } } })).status).toBe(400)
    expect((await call(url + '/answer', { body: { position: 0, raw: null } })).status).toBe(400)
    vi.setSystemTime(new Date(addDays(START_DATE, 5) + 'T12:00:00Z'))
    expect((await call(url)).status).toBe(410)
  })
})
