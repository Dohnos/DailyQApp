import { addDays, dayNumber, gameDate, isDate, itineraryIndex, START_DATE } from '../shared/calendar.ts'
import { allQuestions, grade, QUESTION_COUNT, toPublicPlace, toPublicQuestion } from '../shared/scoring.ts'
import type { AnswerRecord, DayResult, DayStats, DayView, Place, RawAnswer, RegionId } from '../shared/types.ts'

export interface Env { DB: D1Database; ASSETS?: Fetcher }

class HttpError extends Error { constructor(readonly status: number, message: string) { super(message) } }
const json = (data: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } })

interface PlaceRow { id: string; name: string; place_where: string; region: string; lat: number; lon: number; landmark: string; hello: string; advice: string }

async function placeById(db: D1Database, id: string): Promise<Place> {
  const [p, q] = await db.batch([
    db.prepare('SELECT * FROM places WHERE id = ?').bind(id),
    db.prepare('SELECT body FROM questions WHERE place_id = ? ORDER BY position').bind(id),
  ])
  const row = p!.results[0] as PlaceRow | undefined
  if (!row || q!.results.length !== 4) throw new HttpError(500, 'Místo nemá úplný obsah')
  const { place_where, ...rest } = row
  return { ...rest, where: place_where, questions: (q!.results as { body: string }[]).map((x) => JSON.parse(x.body)) } as unknown as Place
}

async function stopOn(db: D1Database, date: string) {
  const n = (await db.prepare('SELECT COUNT(*) AS n FROM itinerary').first<number>('n')) ?? 0
  if (!n) throw new HttpError(503, 'Itinerář je prázdný')
  const row = await db.prepare('SELECT p.id, p.region FROM itinerary i JOIN places p ON p.id = i.place_id WHERE i.stop = ?').bind(itineraryIndex(date, n)).first<{ id: string; region: RegionId }>()
  if (!row) throw new HttpError(500, 'V itineráři chybí zastávka')
  return row
}

async function playerId(req: Request): Promise<string> {
  const token = /^Bearer ([0-9a-f]{48})$/.exec(req.headers.get('authorization') ?? '')?.[1]
  if (!token) throw new HttpError(401, 'Chybí klíč hráče')
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const answersOf = async (db: D1Database, player: string, date: string) =>
  (await db.prepare('SELECT place_id, record FROM answers WHERE player_id = ? AND date = ? ORDER BY position').bind(player, date).all<{ place_id: string; record: string }>()).results

/** Hrát jde dnešek a včerejšek (kvůli hře rozehrané přes 6. hodinu ranní). Budoucnost je tajná. */
function playable(date: string) {
  const today = gameDate()
  if (!isDate(date) || date < START_DATE || date > today) throw new HttpError(404, 'Tento den ještě není')
  if (date < addDays(today, -1)) throw new HttpError(410, 'Tento den už skončil')
}

async function day(db: D1Database, player: string, date: string): Promise<DayView> {
  playable(date)
  const mine = await answersOf(db, player, date)
  const [place, tomorrow] = await Promise.all([
    mine[0] ? placeById(db, mine[0].place_id) : stopOn(db, date).then((s) => placeById(db, s.id)),
    stopOn(db, addDays(date, 1)),
  ])
  return {
    date, number: dayNumber(date), place: toPublicPlace(place), questions: allQuestions(place).map(toPublicQuestion),
    answers: mine.map((a) => JSON.parse(a.record) as AnswerRecord), tomorrow: tomorrow.region,
  }
}

async function answer(db: D1Database, player: string, date: string, req: Request): Promise<AnswerRecord> {
  playable(date)
  const text = await req.text()
  if (text.length > 1000) throw new HttpError(413, 'Příliš dlouhá odpověď')
  let body: { position?: unknown; raw?: unknown }
  try { body = JSON.parse(text) ?? {} } catch { throw new HttpError(400, 'Neplatný JSON') }
  const { position, raw } = body
  if (typeof position !== 'number' || !Number.isInteger(position) || position < 0 || position >= QUESTION_COUNT || !raw || typeof raw !== 'object') throw new HttpError(400, 'Neplatná odpověď')

  const mine = await answersOf(db, player, date)
  if (mine[position]) return JSON.parse(mine[position].record) // první pokus platí
  if (position !== mine.length) throw new HttpError(409, 'Otázky se odpovídají popořadě')

  const place = await placeById(db, mine[0]?.place_id ?? (await stopOn(db, date)).id)
  const record = grade(allQuestions(place)[position]!, raw as RawAnswer)
  if (!record) throw new HttpError(400, 'Neplatná odpověď')

  const write = [
    db.prepare('INSERT INTO players (id) VALUES (?) ON CONFLICT DO NOTHING').bind(player),
    db.prepare('INSERT INTO answers (player_id, date, position, place_id, record, points) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(player, date, position, place.id, JSON.stringify(record), record.points),
  ]
  if (position === QUESTION_COUNT - 1) {
    // součet se počítá z uložených odpovědí, takže sedí i při dvou souběžných požadavcích
    write.push(db.prepare(`INSERT INTO results (player_id, date, place_id, total, points, km)
      SELECT player_id, date, place_id, SUM(points), json_group_array(points), MAX(CASE WHEN position = 4 THEN json_extract(record, '$.solution.km') END)
      FROM (SELECT * FROM answers WHERE player_id = ? AND date = ? ORDER BY position) GROUP BY player_id, date, place_id
      ON CONFLICT DO NOTHING`).bind(player, date))
  }
  await db.batch(write)
  return JSON.parse((await answersOf(db, player, date))[position]!.record)
}

async function history(db: D1Database, player: string): Promise<DayResult[]> {
  const { results } = await db.prepare(`SELECT r.date, r.total, r.points, r.km, p.id, p.name, p.region, p.landmark, p.lat, p.lon
    FROM results r JOIN places p ON p.id = r.place_id WHERE r.player_id = ? ORDER BY r.date`).bind(player)
    .all<{ date: string; total: number; points: string; km: number } & DayResult['place']>()
  return results.map(({ date, total, points, km, ...place }) => ({ date, number: dayNumber(date), total, points: JSON.parse(points), km, place }))
}

async function stats(db: D1Database, date: string): Promise<DayStats> {
  if (!isDate(date) || date > gameDate()) throw new HttpError(404, 'Tento den ještě není')
  const r = await db.prepare('SELECT COUNT(*) AS players, COALESCE(ROUND(AVG(total)), 0) AS average FROM results WHERE date = ?').bind(date).first<DayStats>()
  return r ?? { players: 0, average: 0 }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url)
    if (!pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 })
    const [, , what, date, action] = pathname.split('/')
    const route = `${req.method} ${what}${date !== undefined ? '/:date' : ''}${action !== undefined ? '/' + action : ''}`
    try {
      switch (route) {
        case 'GET health': return json({ ok: true, date: gameDate() })
        case 'GET day/:date': return json(await day(env.DB, await playerId(req), date!))
        case 'POST day/:date/answer': return json(await answer(env.DB, await playerId(req), date!, req))
        case 'GET history': return json(await history(env.DB, await playerId(req)))
        case 'GET stats/:date': return json(await stats(env.DB, date!), 200, 'public, max-age=60')
        default: throw new HttpError(404, 'Neznámá adresa')
      }
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status)
      console.error(e)
      return json({ error: 'Něco se pokazilo' }, 500)
    }
  },
} satisfies ExportedHandler<Env>
