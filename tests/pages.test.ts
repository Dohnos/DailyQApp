import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addDays, START_DATE } from '../shared/calendar.ts'
import { fromPath, ORIGIN, PAGES, pathOf, slugify } from '../shared/pages.ts'
import { PLACES } from '../shared/places.ts'

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const on = (i: number, h = 12) => vi.setSystemTime(new Date(`${addDays(START_DATE, i)}T${String(h).padStart(2, '0')}:00:00Z`))
// soubory z dist: šablony jsou v projektu, obrázek stačí poznat podle existence
const ASSETS = { fetch: async (u: URL | Request) => {
  const p = new URL(u instanceof Request ? u.url : u).pathname
  const html = { '/': 'index.html', '/obec/': 'obec/index.html', '/o-hre/': 'o-hre/index.html' }[p]
  return html ? new Response(read(html)) : p.startsWith('/obce/') && existsSync(new URL(`../public${p}`, import.meta.url)) ? new Response('obrázek') : new Response(read('404.html'), { status: 404 })
} }
let db: DatabaseSync, get: (path: string, host?: string) => Promise<{ status: number; text: string; h: Headers }>
const meta = (h: string, n: string) => new RegExp(`<meta (?:name|property)="${n}" content="([^"]*)"`).exec(h)?.[1] ?? ''

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(START_DATE + 'T12:00:00Z') })
  db = new DatabaseSync(':memory:')
  for (const f of readdirSync('migrations').sort()) db.exec(readFileSync('migrations/' + f, 'utf8'))
  const DB = { prepare: (sql: string) => ({ bind: (...a: string[]) => ({ first: async () => db.prepare(sql).get(...a) }) }) }
  const file = '../worker/index.ts', worker = (await import(/* @vite-ignore */ file)).default
  get = async (path, host = 'ceskypepik.cz') => { const r: Response = await worker.fetch(new Request(`https://${host}${path}`), { DB, ASSETS }); return { status: r.status, text: await r.text(), h: r.headers } }
})
const played = (date: string, rows: [number[], number][]) => {
  const p = PLACES.find((_, i) => addDays(START_DATE, i) === date)!
  db.prepare('INSERT OR IGNORE INTO places VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, p.name, p.where, p.region, p.lat, p.lon, p.landmark, p.hello, p.advice)
  rows.forEach(([points, km], i) => { db.prepare('INSERT OR IGNORE INTO players (id) VALUES (?)').run(`h${i}`); db.prepare('INSERT INTO results (player_id, date, place_id, total, points, km) VALUES (?, ?, ?, ?, ?, ?)').run(`h${i}`, date, p.id, points.reduce((a, b) => a + b, 0), JSON.stringify(points), km) })
}

describe('stránka obce', () => {
  it('projitá obec ukáže den, souhrn hráčů, štítky, otázky i mapu', async () => {
    played(START_DATE, [[[100, 100, 100, 100, 100], 0], [[100, 0, 100, 60, 40], 90], [[0, 0, 0, 20, 30], 210]])
    on(1)
    const { status, text, h } = await get('/obec-krasna')
    expect(status).toBe(200)
    expect(h.get('content-type')).toContain('text/html')
    expect(text).toContain('Tady Pepík taky byl, 1.\u00a0ledna\u00a02027.')
    expect(text).toContain('<dt>hráči prošli obcí</dt><dd>3</dd>'); expect(text).toContain('<dt>průměr bodů</dt><dd>283<')
    expect(text).toContain('Zlaté: <b>1</b>'); expect(text).toContain('Stříbrné: <b>1</b>'); expect(text).toContain('Bronzové: <b>1</b>')
    expect([...text.matchAll(/--p:(\d+)/g)].map((m) => +m[1]!)).toEqual([67, 33, 67, 60, 57])
    expect(text).toContain('Nejvíc potrápila otázka z Česka, nejlíp dopadla otázka ze světa.')
    expect(text).toContain('přímo do obce 1\u00a0z\u00a03 hráčů'); expect(text).toContain('class="map"')
    expect(text).toContain(`<link rel="canonical" href="${ORIGIN}/obec-krasna">`)
    expect(text).not.toMatch(/<!--(HLAVA|OBSAH)-->|undefined|NaN/)
  })

  it('dnešní obec neprozradí mapu ani zítřek, budoucí obec neexistuje', async () => {
    const { text } = await get('/obec-krasna')
    expect(text).toContain('Právě dnes je tu Pepík'); expect(text).not.toContain('class="map"')
    for (const { text } of [await get('/obec-krasna'), await get('/obce'), await get('/sitemap.xml')]) expect(text).not.toMatch(/lesn[aá]/i)
    for (const p of ['/obec-lesna', '/obec-praha', '/obec-nesmysl', '/obec-', '/obce/lesna.jpg', '/obce/lesna.webp']) expect((await get(p)).status, p).toBe(404)
    expect((await get('/obce/krasna.jpg')).status).toBe(200)
    on(1, 4) // 5 ráno v Praze, pořád platí včerejší obec
    expect((await get('/obec-lesna')).status).toBe(404)
    on(1, 6)
    expect((await get('/obec-lesna')).status).toBe(200)
  })

  it('před začátkem cesty není žádná', async () => {
    vi.setSystemTime(new Date('2026-12-31T22:00:00Z'))
    expect((await get('/obec-krasna')).status).toBe(404)
    expect((await get('/sitemap.xml')).text).not.toContain('/obec-')
    expect((await get('/obce')).text).toContain('ještě nevyrazil')
  })

  it('háčky, velká písmena a lomítko přesměruje na jednu adresu', async () => {
    for (const p of ['/obec-krásná', '/obec-Krasna', '/obec-krasna/']) { const r = await get(p); expect([r.status, r.h.get('location')], p).toEqual([301, '/obec-krasna']) }
    for (const [a, b] of [['/obec/', '/obce'], ['/obce/', '/obce'], ['/hul/', '/hul']] as const) expect((await get(a)).h.get('location')).toBe(b)
  })

  it('každá obec na cestě má svou adresu, obrázky, titulek a popis správné délky', async () => {
    on(PLACES.length - 1)
    const list = (await get('/obce')).text, map = (await get('/sitemap.xml')).text, links = [...list.matchAll(/href="(\/obec-[\w-]+)"/g)].map((m) => m[1]!)
    expect(new Set(links).size).toBe(PLACES.length)
    for (const [i, path] of links.reverse().entries()) {
      const { status, text } = await get(path), p = PLACES[i]!
      expect(status, path).toBe(200); expect(text).toContain(`<h1>${p.name}</h1>`); expect(map).toContain(`<loc>${ORIGIN}${path}</loc>`)
      const t = /<title>(.*)<\/title>/.exec(text)![1]!
      expect(t.length, t).toBeLessThanOrEqual(65); expect(meta(text, 'description').length).toBeGreaterThan(70); expect(meta(text, 'description').length).toBeLessThanOrEqual(170)
      for (const e of ['jpg', 'webp']) expect(existsSync(new URL(`../public/obce/${p.id}.${e}`, import.meta.url)), `${p.id}.${e}: spusť npm run grafika -- obce`).toBe(true)
    }
  })
})

describe('odkazy v menu', () => {
  it('mají vlastní titulek, popis a adresu a jsou v mapě webu', async () => {
    const map = (await get('/sitemap.xml')).text, titles = new Set<string>()
    for (const p of Object.values(PAGES)) {
      const { status, text } = await get(p.path)
      expect(status).toBe(200); expect(text).toContain(`<title>${p.title}</title>`); expect(text).toContain(`<link rel="canonical" href="${ORIGIN}${p.path}">`)
      expect(meta(text, 'description')).toBe(p.description); expect(text).toContain(`<h1>${p.h1}</h1>`); expect(text.match(/<h1/g)).toHaveLength(1)
      expect(p.title.length).toBeLessThanOrEqual(60); expect(p.description.length).toBeLessThanOrEqual(160); expect(p.description.length).toBeGreaterThan(70)
      expect(map).toContain(`<loc>${ORIGIN}${p.path}</loc>`); titles.add(p.title)
      expect(fromPath(p.path)).toEqual({ screen: p.path.slice(1), who: null })
    }
    expect(titles.size).toBe(4)
    for (const p of ['/', '/obce', '/o-hre/', '/osobni-udaje/', '/obec-krasna']) expect(map).toContain(`<loc>${ORIGIN}${p}</loc>`)
  })
  it('profil hráče má adresu, ale do vyhledávače nepatří', async () => {
    expect(pathOf('profil', 'Bára na cestách')).toBe('/profil/B%C3%A1ra%20na%20cest%C3%A1ch')
    expect(fromPath(pathOf('profil', 'Bára na cestách'))).toEqual({ screen: 'profil', who: 'Bára na cestách' })
    const r = await get('/profil/B%C3%A1ra')
    expect(meta(r.text, 'robots')).toContain('noindex')
    for (const p of ['/', '/nic', '/constructor', '/hra']) expect(fromPath(p).screen).toBe('domu')
  })
  it('zkušební adresa se ve vyhledávačích neukáže ani na nových stránkách', async () => {
    for (const p of ['/hul', '/obec-krasna', '/sitemap.xml']) { expect((await get(p, 'x.workers.dev')).h.get('x-robots-tag')).toBe('noindex'); expect((await get(p)).h.get('x-robots-tag')).toBeNull() }
  })
  it('všechny adresy, které skládá server, k němu Cloudflare opravdu pustí', () => {
    const first = (JSON.parse(read('wrangler.jsonc')) as { assets: { run_worker_first: string[] } }).assets.run_worker_first.map((g) => new RegExp('^' + g.replaceAll('*', '.*') + '$'))
    for (const p of [...Object.values(PAGES).map((x) => x.path), '/profil/Bara', '/obce', '/obce/krasna.jpg', '/obec-krasna', '/obec/', '/sitemap.xml', '/api/me']) expect(first.some((r) => r.test(p)), p).toBe(true)
  })
  it('adresa obce nemá háčky', () => { expect(slugify('Loučná pod Klínovcem')).toBe('loucna-pod-klinovcem'); expect(slugify('Chvalnov-Lísky')).toBe('chvalnov-lisky') })
})
