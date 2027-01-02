import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addDays, START_DATE } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import { heading } from '../shared/route.ts'
import type { AnswerRecord, DayView } from '../shared/types.ts'

// Tenká náhrada D1 nad skutečným SQLite: běží proti ní pravé migrace.
class Stmt {
  constructor(private db: DatabaseSync, private sql: string, private args: (string | number)[] = []) {}
  bind(...a: (string | number)[]) { return new Stmt(this.db, this.sql, a) }
  run() { return { results: this.db.prepare(this.sql).all(...this.args) } }
  async all() { return this.run() }
  async first(col?: string) { const r = this.run().results[0] as Record<string, unknown> | undefined; return r ? (col ? r[col] : r) : null }
}
let db: DatabaseSync, call: (path: string, o?: { body?: unknown; token?: string; method?: string }) => Promise<{ status: number; data: any }>
const A = 'a'.repeat(48), B = 'b'.repeat(48)

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(START_DATE + 'T12:00:00Z') })
  db = new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys = ON')
  for (const f of readdirSync('migrations').sort()) db.exec(readFileSync('migrations/' + f, 'utf8'))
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
/** Hrát jde jen s klíčem relace. Takhle vznikl postup hosta, který hrál ještě před povinnou registrací. */
const old = (token = A) => {
  const sha = (s: string) => createHash('sha256').update(s).digest('hex')
  db.prepare('INSERT INTO players (id) VALUES (?) ON CONFLICT DO NOTHING').run(sha(token))
  db.prepare('INSERT INTO sessions (id, player_id, expires_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').run(sha('s' + token), sha(token), Date.now() + 9e9)
  return 's' + token
}

describe('API', () => {
  it('pošle den bez řešení', async () => {
    const { status, data } = await call(url)
    expect(status).toBe(200)
    expect((data as DayView).place.name).toBe(p.name)
    expect((data as DayView).heading).toBeNull()
    expect(JSON.stringify(data)).not.toMatch(/"(correct|answer|accept|explain|lat|lon)"/)
  })

  it('druhý den pošle směr z včerejší obce do dnešní', async () => {
    const date = addDays(START_DATE, 1)
    vi.setSystemTime(new Date(date + 'T12:00:00Z'))
    const { data } = await call(`/day/${date}`)
    expect((data as DayView).place.name).toBe(PLACES[1]!.name)
    expect((data as DayView).heading).toBe(heading(PLACES[0]!, PLACES[1]!))
    expect(data.tomorrow).toEqual({ region: PLACES[2]!.region, landmark: PLACES[2]!.landmark })
  })

  it('dva dny za sebou ve dvou krajích, obec vždy patří ke svému dni', async () => {
    await finish()
    const date = addDays(START_DATE, 1), q = PLACES[1]!
    vi.setSystemTime(new Date(date + 'T12:00:00Z'))
    const raws = [{ kind: 'ab', choice: q.questions[0].correct }, { kind: 'write', text: q.questions[1].answer, hint: false }, { kind: 'choice', choice: q.questions[2].correct }, { kind: 'slider', value: q.questions[3].answer }, { kind: 'map', lat: q.lat, lon: q.lon }]
    for (const [position, raw] of raws.entries()) expect((await call(`/day/${date}/answer`, { token: old(), body: { position, raw } })).data.points).toBe(100)
    expect((await call('/history')).data.map((r: any) => [r.number, r.place.id, r.total])).toEqual([[1, p.id, 500], [2, q.id, 500]])
  })

  it('u Prahy pošle i poznámku, že je na cestě jen jednou', async () => {
    const date = addDays(START_DATE, PLACES.findIndex((x) => x.id === 'praha'))
    vi.setSystemTime(new Date(date + 'T12:00:00Z'))
    expect((await call(`/day/${date}`)).data.place.note).toContain('jen dnes')
  })

  it('celý den: body počítá server a výsledek je v historii i průměru', async () => {
    for (const [position, raw] of right.entries()) {
      const { status, data } = await call(url + '/answer', { token: old(), body: { position, raw } })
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
    expect((await call(url + '/answer', { token: old(), body: { position: 0, raw: wrong } })).data.points).toBe(0)
    expect((await call(url + '/answer', { token: old(), body: { position: 0, raw: right[0] } })).data.points).toBe(0)
    expect((await call(url + '/answer', { token: old(), body: { position: 3, raw: right[3] } })).status).toBe(409)
  })

  it('odmítne budoucnost, dávnou minulost, cizí tvar i chybějící klíč', async () => {
    expect((await call(`/day/${addDays(START_DATE, 1)}`)).status).toBe(404)
    expect((await call(`/stats/${addDays(START_DATE, 1)}`)).status).toBe(404)
    expect((await call('/day/nesmysl')).status).toBe(404)
    expect((await call(url, { token: '' })).status).toBe(401)
    expect((await call(url + '/answer', { token: old(), body: { position: 0, raw: { kind: 'map', lat: 1, lon: 1 } } })).status).toBe(400)
    expect((await call(url + '/answer', { token: old(), body: { position: 0, raw: null } })).status).toBe(400)
    vi.setSystemTime(new Date(addDays(START_DATE, 5) + 'T12:00:00Z'))
    expect((await call(url)).status).toBe(410)
  })
})

describe('před začátkem cesty', () => {
  it('server do půlnoci nepustí hru ani neprozradí obec, účet ale založí', async () => {
    vi.setSystemTime(new Date('2026-12-31T22:59:59Z'))
    for (const r of [await call(url), await call(url + '/answer', { body: { position: 0, raw: right[0] } }), await call(`/day/${addDays(START_DATE, 1)}`)]) {
      expect(r.status).toBe(404)
      expect(JSON.stringify(r.data)).not.toContain(p.name)
    }
    expect((await reg('Bára')).status).toBe(200)
    expect((await call('/login', { token: B, body: { nick: 'Bára', password: HESLO } })).status).toBe(200)
    vi.setSystemTime(new Date('2026-12-31T23:00:00Z'))
    expect((await call(url, { token: B })).data.place.name).toBe(p.name)
    vi.setSystemTime(new Date('2027-01-02T04:59:59Z'))
    expect((await call(url, { token: B })).status).toBe(200)
    expect((await call(`/day/${addDays(START_DATE, 1)}`, { token: B })).status).toBe(404)
  })
})

const HESLO = 'tajneheslo1'
const reg = (nick: string, token = A, home = 'JHM') => call('/register', { token, body: { nick, password: HESLO, home } })
const finish = async (token = A, date = START_DATE) => { for (const [position, raw] of right.entries()) await call(`/day/${date}/answer`, { token: old(token), body: { position, raw } }) }

describe('účty', () => {
  it('bez účtu odpověď nepřijme a nic neuloží, s účtem ano', async () => {
    const r = await call(url + '/answer', { body: { position: 0, raw: right[0] } })
    expect([r.status, r.data.error]).toEqual([403, expect.stringContaining('účtem')])
    expect(JSON.stringify(r.data)).not.toMatch(/solution|explain/)
    expect(db.prepare('SELECT COUNT(*) AS n FROM answers').get()).toEqual({ n: 0 })
    const { token } = (await reg('Bára')).data
    expect((await call(url + '/answer', { token, body: { position: 0, raw: right[0] } })).data.points).toBe(100)
  })

  it('registrace zachová postup hosta a starý klíč přestane platit', async () => {
    await finish()
    const { status, data } = await reg('Tulák Ota')
    expect(status).toBe(200)
    expect(data.me).toMatchObject({ nick: 'Tulák Ota', home: 'JHM', coins: 110, streak: 1 })
    expect((await call('/history', { token: data.token })).data).toHaveLength(1)
    expect((await call('/me')).status).toBe(401)
    expect(JSON.stringify(db.prepare('SELECT * FROM players').all())).not.toContain(HESLO)
  })

  it('přihlášení, odhlášení a špatné heslo', async () => {
    await reg('Bára')
    expect((await call('/login', { body: { nick: 'bara', password: 'spatneheslo' } })).status).toBe(403)
    const { data } = await call('/login', { token: B, body: { nick: 'BÁRA', password: HESLO } })
    expect((await call('/me', { token: data.token })).data.nick).toBe('Bára')
    await call('/logout', { token: data.token, method: 'POST' })
    expect((await call('/me', { token: data.token })).status).toBe(401)
  })

  it('hlídá přezdívky i vstupy', async () => {
    await reg('Bára')
    expect((await reg('bara', B)).status).toBe(409)
    for (const nick of ['ab', 'Pepík', '<b>x</b>', 'x'.repeat(21), 5]) expect((await reg(nick as string, B)).status).toBe(400)
    expect((await call('/register', { token: B, body: { nick: 'Karel', password: 'kratke', home: 'JHM' } })).status).toBe(400)
    expect((await reg('Karel', B, 'constructor')).status).toBe(400)
  })

  it('po deseti špatných heslech zabrzdí', async () => {
    await reg('Bára')
    for (let i = 0; i < 10; i++) await call('/login', { body: { nick: 'Bára', password: 'spatneheslo' } })
    expect((await call('/login', { body: { nick: 'Bára', password: HESLO } })).status).toBe(429)
  })

  const obnov = (code: string, password = 'novetajne1', nick = 'bára') => call('/recover', { token: B, body: { nick, code, password } })

  it('záchranný kód nastaví nové heslo, odhlásí ostatní a podruhé neplatí', async () => {
    await finish()
    const { token, code } = (await reg('Bára')).data
    expect(code).toMatch(/^[0-9A-Z]{4}(-[0-9A-Z]{4}){3}$/)
    expect(JSON.stringify(db.prepare('SELECT * FROM recovery').all())).not.toContain(code)
    const { status, data } = await obnov(` ${code.toLowerCase().replaceAll('-', ' ')} `)
    expect(status).toBe(200)
    expect(data.me).toMatchObject({ nick: 'Bára', coins: 110 })
    expect((await call('/me', { token })).status).toBe(401)
    expect((await call('/me', { token: data.token })).status).toBe(200)
    expect((await call('/login', { body: { nick: 'Bára', password: HESLO } })).status).toBe(403)
    expect((await call('/login', { body: { nick: 'Bára', password: 'novetajne1' } })).status).toBe(200)
    expect((await obnov(code)).status).toBe(403)
    expect((await obnov(data.code)).status).toBe(200)
  })

  it('obnova odmítne cizí i nesmyslný kód a slabé heslo, po deseti pokusech zabrzdí', async () => {
    const { code } = (await reg('Bára')).data, other = (await reg('Karel', B)).data.code
    expect((await obnov(code, 'kratke')).status).toBe(400)
    for (const c of [other, 'XXXX', '', '0000-0000-0000-0000']) expect((await obnov(c)).status).toBe(403)
    expect((await obnov(code, 'novetajne1', 'Nikdo')).status).toBe(403)
    expect((await call('/login', { body: { nick: 'Bára', password: HESLO } })).status).toBe(200)
    for (let i = 0; i < 6; i++) await obnov(other)
    expect((await obnov(code)).status).toBe(429)
  })

  it('nový kód z profilu zruší starý, host ho nedostane a funguje i bez migrace', async () => {
    db.exec('DROP TABLE recovery')
    expect((await call('/code', { token: B, body: {} })).status).toBe(409)
    const { token, code } = (await reg('Bára')).data
    db.exec('DROP TABLE recovery') // účet z doby před záchrannými kódy
    expect((await obnov(code)).status).toBe(403)
    const first = (await call('/code', { token, body: {} })).data.code, second = (await call('/code', { token, body: {} })).data.code
    expect((await obnov(first)).status).toBe(403)
    expect((await obnov(second)).status).toBe(200)
  })

  it('smazání účtu odstraní všechna data', async () => {
    await finish()
    const { token } = (await reg('Bára')).data
    expect((await call('/delete', { token, body: { password: 'spatneheslo' } })).status).toBe(403)
    expect((await call('/delete', { token, body: { password: HESLO } })).status).toBe(200)
    for (const t of ['players', 'answers', 'results', 'sessions', 'purchases', 'recovery']) expect(db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get()).toEqual({ n: 0 })
  })
})

describe('obchod a tabulka', () => {
  it('koupí jen to, na co má, a oblékne to', async () => {
    expect((await call('/buy', { body: { item: 'satek' } })).status).toBe(409)
    await finish()
    const { data } = await call('/buy', { body: { item: 'satek' } })
    expect(data).toMatchObject({ coins: 40, owned: ['satek'], gear: { krk: 'satek' } })
    expect((await call('/buy', { body: { item: 'satek' } })).data.coins).toBe(40)
    expect((await call('/buy', { body: { item: 'koruna' } })).status).toBe(409)
    expect((await call('/buy', { body: { item: 'nesmysl' } })).status).toBe(404)
    expect((await call('/me', { body: { gear: { krk: 'fotak', hlava: 'satek' } } })).data.gear).toEqual({})
  })

  it('mimo sezonu neprodá', async () => {
    await finish()
    expect((await call('/buy', { body: { item: 'slamak' } })).data.error).toMatch(/není v prodeji/)
  })

  it('tabulka řadí registrované hráče a hosty vynechá', async () => {
    await finish(A)
    for (const [position, raw] of right.entries()) await call(url + '/answer', { token: old(B), body: { position, raw: position ? raw : { kind: 'ab', choice: 1 - p.questions[0].correct } } })
    expect((await call('/board/dnes')).data).toMatchObject({ players: [], total: 0, mine: null })
    const a = (await reg('Bára', A)).data.token; await reg('Karel', B, 'PHA')
    const { data } = await call('/board/celkem', { token: a })
    expect(data.players.map((r: any) => [r.rank, r.nick, r.points])).toEqual([[1, 'Bára', 500], [2, 'Karel', 400]])
    expect(data.regions).toEqual([{ region: 'JHM', players: 1, average: 500 }, { region: 'PHA', players: 1, average: 400 }])
    expect(data.mine.nick).toBe('Bára')
    expect(JSON.stringify(data)).not.toMatch(/pass_hash|salt|"id"/)
    // detail hráče jen pro přihlášené
    const bara = '/profile/' + encodeURIComponent('bára')
    for (const token of ['c'.repeat(48), 's' + 'c'.repeat(48)]) { const r = await call(bara, { token }); expect([401, 403]).toContain(r.status); expect(r.data.nick).toBeUndefined() }
    expect((await call(bara, { token: a })).data).toMatchObject({ nick: 'Bára', days: 1, gold: 1, places: [{ name: p.name, region: p.region }] })
    expect((await call('/profile/nikdo', { token: a })).status).toBe(404)
  })
})
