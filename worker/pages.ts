// Stránky, které skládá server: obce, kudy Pepík prošel, obrazovky hry s vlastní adresou a mapa webu.
import { addDays, gameDate, hasStarted, START_DATE } from '../shared/calendar.ts'
import { MAP_H, MAP_W, project, REGION_PATHS } from '../shared/map.ts'
import { ORIGIN, PAGES, slugify, type PageMeta } from '../shared/pages.ts'
import { PLACES } from '../shared/places.ts'
import { REGIONS } from '../shared/regions.ts'
import { MAX_TOTAL, NEAR_KM, type Tier } from '../shared/scoring.ts'
import type { Place } from '../shared/types.ts'

export interface Stop { place: Place; date: string; number: number; slug: string }
/** Zastávky cesty s adresou stránky. Druhá obec stejného jména dostane na konec dvojku. */
export const STOPS: Stop[] = []
{
  const used = new Map<string, number>()
  PLACES.forEach((place, i) => {
    const base = slugify(place.name), n = (used.get(base) ?? 0) + 1
    used.set(base, n)
    STOPS.push({ place, date: addDays(START_DATE, i), number: i + 1, slug: n > 1 ? `${base}-${n}` : base })
  })
}
const BY_SLUG = new Map(STOPS.map((s) => [s.slug, s])), BY_ID = new Map(STOPS.map((s) => [s.place.id, s]))
export const slugOf = (placeId: string) => BY_ID.get(placeId)?.slug
/** Obce, o kterých se už smí mluvit: projité a dnešní. Co bude dál, zůstává tajné. */
const known = (today = gameDate()) => (hasStarted() ? STOPS.filter((s) => s.date <= today) : [])

export interface TownStats {
  players: number; average: number; best: number; bronze: number; silver: number; gold: number; km: number; hit: number
  q0: number; q1: number; q2: number; q3: number; q4: number
}
export const townStats = async (db: D1Database, date: string): Promise<TownStats> =>
  (await db.prepare(`SELECT COUNT(*) AS players, COALESCE(ROUND(AVG(total)), 0) AS average, COALESCE(MAX(total), 0) AS best,
    COALESCE(SUM(total < 250), 0) AS bronze, COALESCE(SUM(total >= 250 AND total < 400), 0) AS silver, COALESCE(SUM(total >= 400), 0) AS gold,
    COALESCE(ROUND(AVG(km)), 0) AS km, COALESCE(SUM(km <= ${NEAR_KM}), 0) AS hit,
    ${[0, 1, 2, 3, 4].map((i) => `COALESCE(ROUND(AVG(json_extract(points, '$[${i}]'))), 0) AS q${i}`).join(', ')}
    FROM results WHERE date = ?`).bind(date).first<TownStats>())!

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const num = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
const MONTHS = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince']
const long = (d: string) => `${+d.slice(8)}.\u00a0${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
const short = (d: string) => `${+d.slice(8)}.\u00a0${+d.slice(5, 7)}.\u00a0${d.slice(0, 4)}`
const count = (n: number, one: string, few: string, many: string) => (n === 1 ? one : n > 1 && n < 5 ? few : many)

const meta = (m: PageMeta, image: { url: string; w: number; h: number; alt: string }, crumbs: [string, string][]) => `<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${ORIGIN}${m.path}">
<meta property="og:type" content="article">
<meta property="og:url" content="${ORIGIN}${m.path}">
<meta property="og:title" content="${esc(m.h1)}">
<meta property="og:description" content="${esc(m.description)}">
<meta property="og:image" content="${ORIGIN}${image.url}">
<meta property="og:image:width" content="${image.w}">
<meta property="og:image:height" content="${image.h}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${esc(image.alt)}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + path })) }).replace(/</g, '\\u003c')}</script>`

const COLOR = ['#1c5fa8', '#cf2a27', '#23804a', '#f4b90a', '#8a5a2b'], NAME = ['Ze světa', 'Z Česka', 'Z kraje', 'Přímo odsud', 'Hůl do mapy'], HARD = ['otázka ze světa', 'otázka z Česka', 'otázka z kraje', 'otázka přímo z obce', 'mapa']
const mark = (i: number) => `<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0h24v24H0z" fill="#1d2438"/><path d="M1.8 1.8h20.4v20.4H1.8z" fill="#fff"/>${i === 4 ? `<path d="M12 5.5 19.5 18.5h-15z" fill="${COLOR[4]}"/>` : `<path d="M1.8 8.4h20.4v7.2H1.8z" fill="${COLOR[i]}"/>`}</svg>`
const TIERS: [Tier, 'gold' | 'silver' | 'bronze', string][] = [['zlato', 'gold', 'Zlaté'], ['stribro', 'silver', 'Stříbrné'], ['bronz', 'bronze', 'Bronzové']]

function map(stops: Stop[], label: string) {
  const been = new Set(stops.map((s) => s.place.region)), names = stops.length <= 4
  const d = REGION_PATHS.map((r) => `<path d="${r.d}" fill-rule="evenodd"${been.has(r.id) ? ' class="been"' : ''}/>`).join('')
  const pins = stops.map(({ place: p }) => { const c = project(p.lat, p.lon), half = p.name.length * 3.7; return `<g class="spot" transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})"><circle r="5.5"/>${names ? `<text y="18" text-anchor="${c.x < half ? 'start' : c.x > MAP_W - half ? 'end' : 'middle'}">${esc(p.name)}</text>` : ''}</g>` }).join('')
  return `<svg class="map" viewBox="0 0 ${MAP_W.toFixed(1)} ${MAP_H.toFixed(1)}" role="img" aria-label="${esc(label)}"><g class="regions">${d}</g>${pins}</svg>`
}

function numbers(s: TownStats, today: boolean) {
  if (!s.players) return `<h2>Čísla dne</h2><p>${today ? 'Zatím je tu ticho. Čísla naskočí, jakmile první hráč dojde do cíle.' : 'Ten den s Pepíkem nikdo nedošel až do cíle.'}</p>`
  const q = [s.q0, s.q1, s.q2, s.q3, s.q4], low = Math.min(...q), high = Math.max(...q)
  const tiers = TIERS.filter(([, k]) => s[k])
  return `<h2>${today ? 'Jak se zatím daří' : 'Jak se tu dařilo'}</h2>
<dl class="cisla"><div><dt>${count(s.players, 'hráč prošel obcí', 'hráči prošli obcí', 'hráčů prošlo obcí')}</dt><dd>${num(s.players)}</dd></div><div><dt>průměr bodů</dt><dd>${s.average}<small> z ${MAX_TOTAL}</small></dd></div><div><dt>nejlepší výsledek</dt><dd>${s.best}</dd></div></dl>
<h2>Štítky na holi</h2>
<div class="pomer" aria-hidden="true">${tiers.map(([t, k]) => `<i class="${t}" style="--n:${s[k]}"></i>`).join('')}</div>
<ul class="medals">${TIERS.map(([t, k, n]) => `<li class="${t}">${n}: <b>${num(s[k])}</b></li>`).join('')}</ul>
<h2>Průměr bodů za otázky</h2>
<ul class="otazky">${q.map((v, i) => `<li>${mark(i)}<span>${NAME[i]}</span><b>${v}</b><i style="--p:${v};--c:${COLOR[i]}"></i></li>`).join('')}</ul>
${high - low >= 5 ? `<p class="shrnuti">Nejvíc potrápila ${HARD[q.indexOf(low)]}, nejlíp dopadla ${HARD[q.indexOf(high)]}.</p>` : ''}`
}

export interface Page { meta: string; body: string }
export function townPage(stop: Stop, s: TownStats, stops: Stop[], today = gameDate()): Page {
  const { place: p, date, number, slug } = stop, now = date === today, i = stops.indexOf(stop), prev = stops[i - 1], next = stops[i + 1]
  const m: PageMeta = {
    path: `/obec-${slug}`, title: `${p.name}, ${number}. den cesty | Český Pepík`, h1: now ? `${p.name}: právě dnes je tu Pepík` : `${p.name}: tady Pepík taky byl`,
    description: now ? `Dnes, ${long(date)}, je Pepík ${p.where}. ${REGIONS[p.region]}, ${number}. den cesty po všech obcích Česka. Odpověz na pět otázek a získej štítek.`
      : `Pepík byl ${p.where} ${long(date)}. ${REGIONS[p.region]}, ${number}. den cesty po všech obcích Česka. Kolik hráčů šlo s ním a kolik získali bodů?`,
  }
  // dnešní obec na mapě neukážeme, je to poslední otázka dne
  const where = now ? '' : `<h2>Kde to je</h2>${s.players ? `<p>${s.hit ? `Hůl zapíchli přímo do obce ${num(s.hit)}\u00a0z\u00a0${num(s.players)} hráčů.` : 'Hůl přímo do obce nezapíchl nikdo.'} Průměrně chybělo ${num(s.km)}\u00a0km.</p>` : ''}${map([stop], `Mapa Česka, ${p.name} leží v kraji ${REGIONS[p.region]}`)}`
  return {
    meta: meta(m, { url: `/obce/${p.id}.jpg`, w: 1600, h: 840, alt: `Pepík u cedule Vítá vás ${p.name}` }, [['Český Pepík', '/'], ['Projité obce', '/obce'], [p.name, m.path]]),
    body: `<div class="obec"><img class="hero" src="/obce/${p.id}.jpg" width="1600" height="840" alt="Pepík u cedule Vítá vás ${esc(p.name)}">
<main>
<p class="meta"><b>${number}. den cesty</b></p>
<div class="top"><div><h1>${esc(p.name)}</h1><p class="kraj">${p.region === 'PHA' ? 'hlavní město' : REGIONS[p.region]}</p><p>${now ? 'Právě dnes je tu Pepík.' : `Tady Pepík taky byl, ${long(date).replace(' ', '\u00a0')}.`}</p></div><img class="stitek" src="/obce/${p.id}.webp" width="300" height="360" alt="Zlatý štítek ${esc(p.name)}"></div>
<p class="hello">„${esc(p.hello)}“</p>
${now ? '<p class="end"><a class="go big" href="/">Vyrazit s Pepíkem</a></p>' : ''}
${numbers(s, now)}
${where}
<p class="rada"><b>Pepíkova rada dne</b>${esc(p.advice)}</p>
<nav class="okolo" aria-label="Další obce na cestě">${prev ? `<a href="/obec-${prev.slug}"><small>Den předtím</small>${esc(prev.place.name)}</a>` : '<span></span>'}${next ? `<a href="/obec-${next.slug}"><small>Den potom</small>${esc(next.place.name)}</a>` : ''}</nav>
<p class="end">${now ? '' : '<a class="go big" href="/">Hrát dnešní cestu</a>'}<a class="go big plain" href="/obce">Kudy Pepík prošel</a></p>
</main></div>`,
  }
}

export function listPage(stops: Stop[], today = gameDate()): Page {
  const m: PageMeta = { path: '/obce', title: 'Kudy Pepík prošel, všechny obce | Český Pepík', h1: 'Kudy Pepík prošel', description: 'Všechny obce, kterými už Český Pepík prošel, den po dni. U každé je datum, kraj, kolik hráčů šlo s ním a jak se jim dařilo.' }
  const past = stops.filter((s) => s.date < today), n = stops.length
  return {
    meta: meta(m, { url: '/og.jpg', w: 1200, h: 630, alt: 'Pepík mává u cedule Vítá vás Česko' }, [['Český Pepík', '/'], ['Projité obce', '/obce']]),
    body: `<div class="obec"><main>
<h1 style="margin-top:28px">Kudy Pepík prošel</h1>
<p class="lead">${n ? `Každý den jiný kraj a v něm jedna obec. Má za sebou ${num(past.length)} ${count(past.length, 'obec', 'obce', 'obcí')} a dnes je ${esc(stops.at(-1)!.place.where)}.` : 'Pepík ještě nevyrazil.'}</p>
${past.length ? map(past, `Mapa projitých obcí: ${past.map((s) => s.place.name).join(', ')}`) : ''}
<ul class="karty">${[...stops].reverse().map(({ place: p, date, slug }, i) => `<li><a href="/obec-${slug}"><img src="/obce/${p.id}.jpg" width="1600" height="840" alt=""${i > 3 ? ' loading="lazy"' : ''}><p><b>${esc(p.name)}</b>${date === today ? 'právě dnes' : short(date)}, ${REGIONS[p.region]}</p></a></li>`).join('')}</ul>
<p class="end"><a class="go big" href="/">Hrát dnešní cestu</a></p>
</main></div>`,
  }
}

/** Doplní do stránky hry titulek, popis a text podle obrazovky, ať ji vyhledávače poznají od úvodu. */
export function screenPage(html: string, m: PageMeta, index = true): string {
  const set = (t: string, re: RegExp, v: string) => { if (!re.test(t)) throw new Error(`V index.html chybí ${re}`); return t.replace(re, () => v) }
  const tag = (t: string, attr: string, v: string) => set(t, new RegExp(`<meta ${attr} content="[^"]*">`), `<meta ${attr} content="${esc(v)}">`)
  let t = set(html, /<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`)
  t = set(t, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${ORIGIN}${m.path}">`)
  for (const [a, v] of [['name="description"', m.description], ['property="og:url"', ORIGIN + m.path], ['property="og:title"', m.title.split(' | ')[0]!], ['property="og:description"', m.description]] as const) t = tag(t, a, v)
  if (!index) t = tag(t, 'name="robots"', 'noindex, follow')
  return set(t, /<h1>[^<]*<\/h1>\s*<p>[^<]*<\/p>/, `<h1>${esc(m.h1)}</h1>\n<p>${esc(m.description)}</p>`)
}

export function sitemap(stops: Stop[], today = gameDate()): string {
  const url = (path: string, mod?: string) => `  <url><loc>${ORIGIN}${path}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[url('/', today), ...Object.values(PAGES).map((p) => url(p.path)), url('/obce', today), url('/o-hre/', '2027-01-01'), url('/osobni-udaje/', '2027-01-01'),
    // stránka obce se naposledy změní druhý den, kdy přibudou konečná čísla
    ...stops.map((s) => url(`/obec-${s.slug}`, s.date < today ? addDays(s.date, 1) : today))].join('\n')}
</urlset>
`
}

/** Vrátí stránku, nebo null, když adresa patří obyčejnému souboru (a případně stránce 404). */
export async function page(req: Request, env: { DB: D1Database; ASSETS: Fetcher }): Promise<Response | null> {
  if (req.method !== 'GET' && req.method !== 'HEAD') return null
  const url = new URL(req.url)
  let path: string
  try { path = decodeURIComponent(url.pathname) } catch { return null }
  const bare = path.replace(/\/+$/, '') || '/'
  const send = (body: string, seconds: number, type = 'text/html') => new Response(req.method === 'HEAD' ? null : body, { headers: {
    'content-type': `${type}; charset=utf-8`, 'cache-control': `public, max-age=${seconds}`, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin',
    ...(url.hostname.endsWith('.workers.dev') ? { 'x-robots-tag': 'noindex' } : {}),
  } })
  const move = (to: string) => new Response(null, { status: 301, headers: { location: to + url.search } })
  const file = async (p: string) => { const r = await env.ASSETS.fetch(new URL(p, url)); if (!r.ok) throw new Error(`Chybí ${p}`); return r.text() }
  const town = async (p: Page, seconds: number) => send((await file('/obec/')).replace('<!--HLAVA-->', () => p.meta).replace('<!--OBSAH-->', () => p.body), seconds)
  const today = gameDate(), stops = known(today)

  if (bare === '/sitemap.xml') return send(sitemap(stops, today), 3600, 'application/xml')
  const screen = Object.values(PAGES).find((p) => p.path === bare)
  if (screen) return bare === path ? send(screenPage(await file('/'), screen), 300) : move(bare)
  if (/^\/profil\/[^/]+$/.test(bare)) return send(screenPage(await file('/'), PAGES.profil, false), 300)
  // šablona sama o sobě není stránka
  if (bare === '/obec' || bare === '/obec/index.html' || (bare === '/obce' && path !== bare)) return move('/obce')
  if (bare === '/obce') return town(listPage(stops, today), 300)

  const image = /^\/obce\/([\w-]+)\.(?:jpg|webp)$/.exec(path)
  if (image) return stops.some((s) => s.place.id === image[1]) ? null : env.ASSETS.fetch(new URL('/tudy-cesta-nevede', url))

  if (!bare.startsWith('/obec-')) return null
  const slug = slugify(bare.slice(6)), stop = BY_SLUG.get(slug)
  if (!stop || !stops.includes(stop)) return null
  if (path !== `/obec-${slug}`) return move(`/obec-${slug}`)
  return town(townPage(stop, await townStats(env.DB, stop.date), stops, today), stop.date < today ? 3600 : 60)
}
