import { addDays, dayNumber, gameDate, hasStarted, isDate, itineraryIndex, START_DATE } from '../shared/calendar.ts'
import { ALL_PLACES, PLACES } from '../shared/places.ts'
import { earned, nickError, nickKey, passwordError, RANGES, rangeStart, streaks, toProfile, type Board, type BoardRow, type Me, type Profile, type Range, type RegionRow } from '../shared/players.ts'
import { REGIONS } from '../shared/regions.ts'
import { heading } from '../shared/route.ts'
import { allQuestions, grade, QUESTION_COUNT, toPublicPlace, toPublicQuestion } from '../shared/scoring.ts'
import { hashPassword, hashRescue, newRescueCode, randomHex, rescueKey, sameHash, sha256 } from '../shared/secret.ts'
import { cleanGear, itemById, onSale } from '../shared/shop.ts'
import { page, slugOf } from './pages.ts'
import type { AnswerRecord, DayResult, DayStats, DayView, Place, RawAnswer, RegionId } from '../shared/types.ts'

export interface Env { DB: D1Database; ASSETS?: Fetcher }

class HttpError extends Error { constructor(readonly status: number, message: string) { super(message) } }
const json = (data: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } })

/** Obsah i pořadí cesty jsou v kódu, databáze si pamatuje jen hráče a jejich odpovědi. */
const known = new Map(ALL_PLACES.map((p) => [p.id, p]))
function placeById(id: string): Place {
  const p = known.get(id)
  if (!p) throw new HttpError(500, 'Místo nemá obsah')
  return p
}
const stopOn = (date: string): Place => PLACES[itineraryIndex(date, PLACES.length)]!

const YEAR = 365 * 86_400_000
/** Host má klíč z prohlížeče a jeho otisk je zároveň id. Přihlášený má klíč relace, který začíná na „s“. */
async function playerId(req: Request, db: D1Database): Promise<string> {
  const token = /^Bearer (s?[0-9a-f]{48})$/.exec(req.headers.get('authorization') ?? '')?.[1]
  if (!token) throw new HttpError(401, 'Chybí klíč hráče')
  const id = await sha256(token)
  if (token[0] === 's') {
    const s = await db.prepare('SELECT player_id FROM sessions WHERE id = ? AND expires_at > ?').bind(id, Date.now()).first<{ player_id: string }>()
    if (!s) throw new HttpError(401, 'Přihlášení vypršelo')
    return s.player_id
  }
  // po registraci už starý klíč hosta k účtu nepustí
  if (await db.prepare('SELECT 1 AS x FROM players WHERE id = ? AND nick IS NOT NULL').bind(id).first()) throw new HttpError(401, 'Přihlas se')
  return id
}

async function body(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text()
  if (text.length > 2000) throw new HttpError(413, 'Příliš dlouhý požadavek')
  try { const v = JSON.parse(text); if (v && typeof v === 'object' && !Array.isArray(v)) return v } catch { /* níže */ }
  throw new HttpError(400, 'Neplatný JSON')
}

const answersOf = async (db: D1Database, player: string, date: string) =>
  (await db.prepare('SELECT place_id, record FROM answers WHERE player_id = ? AND date = ? ORDER BY position').bind(player, date).all<{ place_id: string; record: string }>()).results

/** Hrát jde dnešek a včerejšek (kvůli hře rozehrané přes 6. hodinu ranní). Budoucnost je tajná. */
function playable(date: string) {
  if (!hasStarted()) throw new HttpError(404, 'Cesta ještě nezačala')
  const today = gameDate()
  if (!isDate(date) || date < START_DATE || date > today) throw new HttpError(404, 'Tento den ještě není')
  if (date < addDays(today, -1)) throw new HttpError(410, 'Tento den už skončil')
}

async function day(db: D1Database, player: string, date: string): Promise<DayView> {
  playable(date)
  const mine = await answersOf(db, player, date)
  const planned = stopOn(date), tomorrow = stopOn(addDays(date, 1)), yesterday = date > START_DATE ? stopOn(addDays(date, -1)) : null
  // rozehraný den drží své místo, i kdyby se cesta mezitím změnila
  const place = mine[0] ? placeById(mine[0].place_id) : planned
  return {
    date, number: dayNumber(date), place: toPublicPlace(place), questions: allQuestions(place).map(toPublicQuestion),
    answers: mine.map((a) => JSON.parse(a.record) as AnswerRecord), tomorrow: { region: tomorrow.region, landmark: tomorrow.landmark },
    heading: yesterday && heading(yesterday, planned),
  }
}

/** Klíč relace začíná na „s“ a dostane ho jen hráč s účtem. */
const member = (req: Request) => /^Bearer s/.test(req.headers.get('authorization') ?? '')

async function answer(db: D1Database, player: string, date: string, req: Request): Promise<AnswerRecord> {
  playable(date)
  if (!member(req)) throw new HttpError(403, 'Hraje se s účtem. Založ si ho, nebo se přihlas.')
  const { position, raw } = await body(req)
  if (typeof position !== 'number' || !Number.isInteger(position) || position < 0 || position >= QUESTION_COUNT || !raw || typeof raw !== 'object') throw new HttpError(400, 'Neplatná odpověď')

  const mine = await answersOf(db, player, date)
  if (mine[position]) return JSON.parse(mine[position].record) // první pokus platí
  if (position !== mine.length) throw new HttpError(409, 'Otázky se odpovídají popořadě')

  const place = mine[0] ? placeById(mine[0].place_id) : stopOn(date)
  const record = grade(allQuestions(place)[position]!, raw as RawAnswer)
  if (!record) throw new HttpError(400, 'Neplatná odpověď')

  const write = [
    db.prepare('INSERT INTO players (id) VALUES (?) ON CONFLICT DO NOTHING').bind(player),
    // odpovědi na obec odkazují, proto musí být v tabulce dřív než první z nich
    db.prepare('INSERT INTO places (id, name, place_where, region, lat, lon, landmark, hello, advice) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING')
      .bind(place.id, place.name, place.where, place.region, place.lat, place.lon, place.landmark, place.hello, place.advice),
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
  const { results } = await db.prepare('SELECT date, place_id, total, points, km FROM results WHERE player_id = ? ORDER BY date').bind(player)
    .all<{ date: string; place_id: string; total: number; points: string; km: number }>()
  return results.flatMap(({ date, place_id, total, points, km }) => {
    const p = known.get(place_id)
    return p ? [{ date, number: dayNumber(date), total, points: JSON.parse(points), km, place: { id: p.id, name: p.name, region: p.region, landmark: p.landmark, lat: p.lat, lon: p.lon, slug: slugOf(p.id) } }] : []
  })
}

interface PlayerRow { id: string; nick: string | null; home: RegionId | null; gear: string; created_at: string; salt: string | null; pass_hash: string | null }

async function wallet(db: D1Database, player: string) {
  const [r, p] = await db.batch([
    db.prepare('SELECT date, total FROM results WHERE player_id = ?').bind(player),
    db.prepare('SELECT item, price FROM purchases WHERE player_id = ? ORDER BY created_at').bind(player),
  ])
  const results = r!.results as { date: string; total: number }[], bought = p!.results as { item: string; price: number }[]
  return { results, owned: bought.map((x) => x.item), earned: earned(results), spent: bought.reduce((s, x) => s + x.price, 0) }
}

async function me(db: D1Database, player: string): Promise<Me> {
  const [row, w] = await Promise.all([db.prepare('SELECT * FROM players WHERE id = ?').bind(player).first<PlayerRow>(), wallet(db, player)])
  return {
    nick: row?.nick ?? null, home: row?.home ?? null, since: row?.created_at.slice(0, 10) ?? gameDate(), gear: cleanGear(JSON.parse(row?.gear ?? '{}'), w.owned),
    owned: w.owned, coins: w.earned - w.spent, streak: streaks(w.results.map((x) => x.date), gameDate()).now,
  }
}

const isRegion = (x: unknown): x is RegionId => typeof x === 'string' && Object.hasOwn(REGIONS, x)

/** Nejvýš `max` pokusů za `minutes` minut na jeden klíč. */
async function limit(db: D1Database, key: string, max: number, minutes: number) {
  const now = Date.now()
  const n = (await db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?').bind(key, now - minutes * 60_000).first<number>('n')) ?? 0
  if (n >= max) throw new HttpError(429, 'Moc pokusů za sebou. Zkus to za chvíli.')
  await db.batch([
    db.prepare('INSERT INTO attempts (key, at) VALUES (?, ?)').bind(key, now),
    db.prepare('DELETE FROM attempts WHERE at < ?').bind(now - 3_600_000),
  ])
}
const address = (req: Request) => sha256('ip:' + (req.headers.get('cf-connecting-ip') ?? 'local'))

async function openSession(db: D1Database, player: string) {
  const token = 's' + randomHex(24)
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE player_id = ? AND expires_at < ?').bind(player, Date.now()),
    db.prepare('INSERT INTO sessions (id, player_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), player, Date.now() + YEAR),
  ])
  return { token, me: await me(db, player) }
}

/** Stejná tabulka jako v migrations/0003_recovery.sql, aby se nová verze dala nasadit i bez ruční migrace. */
const recoveryTable = (db: D1Database) =>
  db.prepare('CREATE TABLE IF NOT EXISTS recovery (player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, code_hash TEXT NOT NULL) WITHOUT ROWID').run()

/** Nový záchranný kód, starý tím přestane platit. Kód vidí jen hráč, tady zůstane otisk. */
async function giveCode(db: D1Database, player: string) {
  const code = newRescueCode()
  await recoveryTable(db)
  await db.prepare('INSERT INTO recovery (player_id, code_hash) VALUES (?, ?) ON CONFLICT (player_id) DO UPDATE SET code_hash = excluded.code_hash')
    .bind(player, await hashRescue(player, rescueKey(code)!)).run()
  return code
}

async function freshCode(db: D1Database, player: string) {
  if (!(await db.prepare('SELECT 1 AS x FROM players WHERE id = ? AND nick IS NOT NULL').bind(player).first())) throw new HttpError(409, 'Nejdřív se přihlas.')
  await limit(db, 'kod:' + player, 10, 15)
  return { code: await giveCode(db, player) }
}

/** Zapomenuté heslo: záchranný kód nastaví nové, odhlásí ostatní zařízení a sám se vymění za další. */
async function recover(db: D1Database, req: Request) {
  const { nick, code, password } = await body(req)
  if (typeof nick !== 'string' || nick.length > 60 || typeof code !== 'string') throw new HttpError(400, 'Vyplň přezdívku a záchranný kód.')
  const bad = passwordError(password)
  if (bad) throw new HttpError(400, bad)
  const ip = await address(req), key = nickKey(nick), typed = rescueKey(code)
  await limit(db, 'ip:' + ip, 40, 15)
  await limit(db, 'obnova:' + (await sha256(ip + key)), 10, 15)
  const wrong = new HttpError(403, 'Přezdívka nebo záchranný kód nesedí.')
  if (!typed) throw wrong
  await recoveryTable(db)
  const row = await db.prepare('SELECT p.id, r.code_hash FROM players p JOIN recovery r ON r.player_id = p.id WHERE p.nick_key = ?').bind(key).first<{ id: string; code_hash: string }>()
  const used = await hashRescue(row?.id ?? 'nikdo', typed)
  if (!row || !sameHash(used, row.code_hash)) throw wrong
  const salt = randomHex(16), hash = await hashPassword(password as string, salt)
  // podmínka je uvnitř zápisu, aby jeden kód nešel použít dvakrát naráz
  const valid = 'EXISTS (SELECT 1 FROM recovery WHERE player_id = ? AND code_hash = ?)'
  await db.batch([
    db.prepare(`UPDATE players SET salt = ?, pass_hash = ? WHERE id = ? AND ${valid}`).bind(salt, hash, row.id, row.id, used),
    db.prepare(`DELETE FROM sessions WHERE player_id = ? AND ${valid}`).bind(row.id, row.id, used),
    db.prepare('DELETE FROM recovery WHERE player_id = ? AND code_hash = ?').bind(row.id, used),
  ])
  if (await db.prepare('SELECT pass_hash FROM players WHERE id = ?').bind(row.id).first<string>('pass_hash') !== hash) throw wrong
  return { ...await openSession(db, row.id), code: await giveCode(db, row.id) }
}

/** Z hosta udělá registrovaného hráče, takže mu zůstanou štítky i groše. */
async function register(db: D1Database, req: Request) {
  const player = await playerId(req, db), { nick, password, home } = await body(req)
  const bad = nickError(nick) ?? passwordError(password) ?? (isRegion(home) ? null : 'Vyber svůj kraj.')
  if (bad) throw new HttpError(400, bad)
  await limit(db, 'reg:' + (await address(req)), 10, 60)
  const key = nickKey(nick as string), salt = randomHex(16), hash = await hashPassword(password as string, salt)
  const taken = new HttpError(409, 'Tuhle přezdívku už někdo má.')
  if (await db.prepare('SELECT 1 AS x FROM players WHERE nick_key = ?').bind(key).first()) throw taken
  try {
    await db.batch([
      db.prepare('INSERT INTO players (id) VALUES (?) ON CONFLICT DO NOTHING').bind(player),
      db.prepare('UPDATE players SET nick = ?, nick_key = ?, home = ?, salt = ?, pass_hash = ? WHERE id = ? AND nick IS NULL').bind(nick as string, key, home as string, salt, hash, player),
    ])
  } catch (e) { if (/UNIQUE/i.test(String(e))) throw taken; throw e }
  const row = await db.prepare('SELECT nick_key, pass_hash FROM players WHERE id = ?').bind(player).first<{ nick_key: string; pass_hash: string }>()
  if (row?.pass_hash !== hash) throw new HttpError(409, 'Účet už máš založený.')
  return { ...await openSession(db, player), code: await giveCode(db, player) }
}

async function login(db: D1Database, req: Request) {
  const { nick, password } = await body(req)
  if (typeof nick !== 'string' || typeof password !== 'string' || password.length > 100 || nick.length > 60) throw new HttpError(400, 'Vyplň přezdívku a heslo.')
  const ip = await address(req), key = nickKey(nick)
  await limit(db, 'ip:' + ip, 40, 15)
  await limit(db, 'nick:' + (await sha256(ip + key)), 10, 15)
  const row = await db.prepare('SELECT * FROM players WHERE nick_key = ?').bind(key).first<PlayerRow>()
  // i pro neznámou přezdívku se počítá stejně dlouho, aby se nedalo zjišťovat, kdo tu má účet
  const hash = await hashPassword(password, row?.salt ?? 'nikdo')
  if (!row?.pass_hash || !sameHash(hash, row.pass_hash)) throw new HttpError(403, 'Přezdívka nebo heslo nesedí.')
  return openSession(db, row.id)
}

async function logout(db: D1Database, req: Request) {
  const token = /^Bearer (s[0-9a-f]{48})$/.exec(req.headers.get('authorization') ?? '')?.[1]
  if (token) await db.prepare('DELETE FROM sessions WHERE id = ?').bind(await sha256(token)).run()
  return { ok: true }
}

async function update(db: D1Database, player: string, req: Request) {
  const { gear, home } = await body(req)
  if (home !== undefined && !isRegion(home)) throw new HttpError(400, 'Neznámý kraj')
  const jobs = [db.prepare('INSERT INTO players (id) VALUES (?) ON CONFLICT DO NOTHING').bind(player)]
  if (gear !== undefined) jobs.push(db.prepare('UPDATE players SET gear = ? WHERE id = ?').bind(JSON.stringify(cleanGear(gear, (await wallet(db, player)).owned)), player))
  if (home !== undefined) jobs.push(db.prepare('UPDATE players SET home = ? WHERE id = ? AND nick IS NOT NULL').bind(home, player))
  await db.batch(jobs)
  return me(db, player)
}

async function buy(db: D1Database, player: string, req: Request) {
  const { item: id } = await body(req), item = typeof id === 'string' ? itemById(id) : undefined
  if (!item) throw new HttpError(404, 'Tohle v obchodě není')
  const w = await wallet(db, player)
  if (w.owned.includes(item.id)) return me(db, player)
  if (!onSale(item, gameDate())) throw new HttpError(409, 'Tahle věc teď není v prodeji.')
  // zůstatek se ověřuje uvnitř zápisu, aby dva nákupy naráz neutratily stejné groše
  await db.batch([
    db.prepare('INSERT INTO players (id) VALUES (?) ON CONFLICT DO NOTHING').bind(player),
    db.prepare('INSERT INTO purchases (player_id, item, price) SELECT ?, ?, ? WHERE (SELECT COALESCE(SUM(price), 0) FROM purchases WHERE player_id = ?) + ? <= ? ON CONFLICT DO NOTHING')
      .bind(player, item.id, item.price, player, item.price, w.earned),
  ])
  const row = await db.prepare('SELECT gear FROM players WHERE id = ?').bind(player).first<{ gear: string }>()
  if (!(await db.prepare('SELECT 1 AS x FROM purchases WHERE player_id = ? AND item = ?').bind(player, item.id).first())) throw new HttpError(409, 'Na tohle ještě nemáš dost grošů.')
  await db.prepare('UPDATE players SET gear = ? WHERE id = ?').bind(JSON.stringify({ ...JSON.parse(row?.gear ?? '{}'), [item.slot]: item.id }), player).run()
  return me(db, player)
}

async function board(db: D1Database, player: string, range: string): Promise<Board> {
  if (!RANGES.includes(range as Range)) throw new HttpError(404, 'Neznámé období')
  const from = rangeStart(range as Range, gameDate())
  const ranked = `SELECT p.id, p.nick, p.home, p.gear, SUM(r.total) AS points, COUNT(*) AS days, RANK() OVER (ORDER BY SUM(r.total) DESC) AS rank
    FROM results r JOIN players p ON p.id = r.player_id WHERE r.date >= ? AND p.nick IS NOT NULL GROUP BY p.id`
  type Row = Omit<BoardRow, 'gear'> & { id: string; gear: string }
  const [top, mine, regions, total] = await db.batch([
    db.prepare(`${ranked} ORDER BY points DESC, p.nick_key LIMIT 100`).bind(from),
    db.prepare(`SELECT * FROM (${ranked}) WHERE id = ?`).bind(from, player),
    db.prepare(`SELECT p.home AS region, COUNT(DISTINCT p.id) AS players, CAST(ROUND(AVG(r.total)) AS INTEGER) AS average
      FROM results r JOIN players p ON p.id = r.player_id WHERE r.date >= ? AND p.nick IS NOT NULL GROUP BY p.home ORDER BY average DESC, players DESC`).bind(from),
    db.prepare('SELECT COUNT(DISTINCT p.id) AS n FROM results r JOIN players p ON p.id = r.player_id WHERE r.date >= ? AND p.nick IS NOT NULL').bind(from),
  ])
  const row = ({ rank, nick, home, points, days, gear }: Row): BoardRow => ({ rank, nick, home, points, days, gear: JSON.parse(gear) })
  const m = mine!.results[0] as Row | undefined
  return { players: (top!.results as Row[]).map(row), regions: regions!.results as unknown as RegionRow[], total: (total!.results[0] as { n: number }).n, mine: m ? row(m) : null }
}

async function profile(db: D1Database, nick: string): Promise<Profile> {
  const row = await db.prepare('SELECT * FROM players WHERE nick_key = ?').bind(nickKey(nick)).first<PlayerRow>()
  if (!row) throw new HttpError(404, 'Takového hráče neznáme')
  return toProfile({ nick: row.nick!, home: row.home!, since: row.created_at.slice(0, 10), gear: JSON.parse(row.gear) }, await history(db, row.id), gameDate())
}

/** Smaže účet i všechno, co k němu patří. */
async function remove(db: D1Database, player: string, req: Request) {
  const { password } = await body(req)
  const row = await db.prepare('SELECT * FROM players WHERE id = ?').bind(player).first<PlayerRow>()
  if (!row?.pass_hash) throw new HttpError(409, 'Nejdřív se přihlas.')
  await limit(db, 'del:' + player, 10, 15)
  if (typeof password !== 'string' || password.length > 100 || !sameHash(await hashPassword(password, row.salt!), row.pass_hash)) throw new HttpError(403, 'Heslo nesedí.')
  await recoveryTable(db)
  await db.batch(['answers', 'results', 'purchases', 'sessions', 'recovery'].map((t) => db.prepare(`DELETE FROM ${t} WHERE player_id = ?`).bind(player)).concat(db.prepare('DELETE FROM players WHERE id = ?').bind(player)))
  return { ok: true }
}

async function stats(db: D1Database, date: string): Promise<DayStats> {
  if (!isDate(date) || date > gameDate()) throw new HttpError(404, 'Tento den ještě není')
  const r = await db.prepare('SELECT COUNT(*) AS players, COALESCE(ROUND(AVG(total)), 0) AS average FROM results WHERE date = ?').bind(date).first<DayStats>()
  return r ?? { players: 0, average: 0 }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url)
    if (!pathname.startsWith('/api/')) {
      if (!env.ASSETS) return new Response('Not found', { status: 404 })
      try { return await page(req, { DB: env.DB, ASSETS: env.ASSETS }) ?? await env.ASSETS.fetch(req) } catch (e) {
        console.error(e)
        return new Response('Něco se pokazilo, zkus to za chvíli.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } })
      }
    }
    const [, , what = '', arg = '', action] = pathname.split('/')
    const db = env.DB, who = () => playerId(req, db)
    const route = `${req.method} ${what}${arg ? '/:' : ''}${action !== undefined ? '/' + action : ''}`
    try {
      switch (route) {
        case 'GET health': return json({ ok: true, date: gameDate() })
        case 'GET day/:': return json(await day(db, await who(), arg))
        case 'POST day/:/answer': return json(await answer(db, await who(), arg, req))
        case 'GET history': return json(await history(db, await who()))
        case 'GET stats/:': return json(await stats(db, arg), 200, 'public, max-age=60')
        case 'GET me': return json(await me(db, await who()))
        case 'POST me': return json(await update(db, await who(), req))
        case 'POST register': return json(await register(db, req))
        case 'POST login': return json(await login(db, req))
        case 'POST recover': return json(await recover(db, req))
        case 'POST code': return json(await freshCode(db, await who()))
        case 'POST logout': return json(await logout(db, req))
        case 'POST delete': return json(await remove(db, await who(), req))
        case 'POST buy': return json(await buy(db, await who(), req))
        case 'GET board/:': return json(await board(db, await who(), arg))
        case 'GET profile/:': {
          let nick; try { nick = decodeURIComponent(arg) } catch { throw new HttpError(400, 'Neplatná přezdívka') }
          await who()
          if (!member(req)) throw new HttpError(403, 'Detail hráče vidí jen přihlášení.')
          return json(await profile(db, nick))
        }
        default: throw new HttpError(404, 'Neznámá adresa')
      }
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status)
      console.error(e)
      return json({ error: 'Něco se pokazilo' }, 500)
    }
  },
} satisfies ExportedHandler<Env>
