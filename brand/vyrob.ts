// Vyrobí grafiku značky. Bez zadání celou stálou sadu, s obcí denní sadu: npm run grafika -- krasna
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { createServer } from 'vite'
import { addDays, dayNumber, gameDate, itineraryIndex, START_DATE } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import { walkOn } from '../shared/route.ts'
import { normalize } from '../shared/scoring.ts'
import { seasonOf } from '../src/scene/kit.ts'
import { DAILY, IDEA, START, STATIC, TOWN, WEBSITE, type Format } from './formaty.ts'
import type { Job } from './grafika.ts'

const HERE = import.meta.dirname, ROOT = join(HERE, '..'), PUBLIC = join(ROOT, 'public')
const wish = process.argv.slice(2).join(' '), today = gameDate(), t0 = Date.now()
const day = wish === 'zitra' || wish === 'zítra' ? addDays(today, 1) : today
const at = (date: string) => PLACES[itineraryIndex(date, PLACES.length)]!
const special = ['manual', 'start', 'obce', 'obce znovu', 'napad'].includes(wish), place = !wish || special ? undefined : day !== today || wish === 'dnes' ? at(day) : PLACES.find((p) => p.id === wish || normalize(p.name) === normalize(wish))
if (wish && !special && !place) { console.error(`Obec „${wish}“ neznám. Na výběr: ${PLACES.map((p) => p.id).join(', ')}`); process.exit(1) }

const need = createRequire(import.meta.url)
interface Page { on(e: 'pageerror', f: (e: Error) => void): void; addInitScript(s: string): Promise<unknown>; goto(u: string, o?: object): Promise<unknown>; setContent(s: string): Promise<unknown>; waitForFunction(s: string, a: null, o: { timeout: number }): Promise<unknown>; evaluate(s: string): Promise<unknown>; screenshot(o: object): Promise<Buffer>; pdf(o: object): Promise<Buffer>; close(): Promise<void> }
interface Browser { newPage(o: object): Promise<Page>; close(): Promise<void> }
let playwright: { chromium: { launch(o: object): Promise<Browser> } }
try { playwright = need('playwright') } catch { playwright = need(join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')) }
const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: 5198, hmr: false } })
await server.listen()
const url = server.resolvedUrls!.local[0]!
const browser = await playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })

async function paint(f: Format, job: Job, file: string, badge?: string) {
  const page = await browser.newPage({ viewport: { width: f.w / 2, height: f.h / 2 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' })
  let failed = ''
  page.on('pageerror', (e) => { failed = e.message })
  await page.addInitScript(`window.JOB=${JSON.stringify(job)}`)
  await page.goto(`${url}brand/grafika.html`)
  await page.waitForFunction('window.ready', null, { timeout: 40_000 }).catch(() => { throw new Error(`${f.id}: obrázek se nenačetl. ${failed}`) })
  const spill = await page.evaluate('spill()') as string[]
  if (spill.length) console.warn(`!! ${f.id}: přetéká ${spill.join(', ')}`)
  const jpg = file.endsWith('.jpg')
  writeFileSync(file, await page.screenshot(jpg ? { type: 'jpeg', quality: f.id === 'obec' ? 78 : 88 } : { type: 'png' }))
  if (badge) writeFileSync(badge, Buffer.from(await page.evaluate('webp()') as string, 'base64'))
  await page.close()
}
/** SVG na PNG s průhledným pozadím. */
async function raster(svg: string, w: number, file?: string) {
  const [, , vw, vh] = /viewBox="([^"]+)"/.exec(svg)![1]!.split(' ').map(Number) as [number, number, number, number], h = Math.round((w * vh) / vw)
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${w}px;height:${h}px}</style>${svg}`)
  const png = await page.screenshot({ omitBackground: true })
  if (file) writeFileSync(file, png)
  await page.close()
  return png
}
/** Favicon.ico: hlavička a uvnitř obyčejná PNG. */
function ico(images: [number, Buffer][]) {
  const head = Buffer.alloc(6 + 16 * images.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4)
  let at = head.length
  images.forEach(([s, png], i) => { const o = 6 + 16 * i; head.writeUInt8(s, o); head.writeUInt8(s, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(png.length, o + 8); head.writeUInt32LE(at, o + 12); at += png.length })
  return Buffer.concat([head, ...images.map(([, p]) => p)])
}
/** Tři obrázky najednou, víc by se přetahovalo o procesor. */
async function all(jobs: (() => Promise<void>)[]) { let i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < jobs.length) await jobs[i++]!() })) }
const start = (f: Format) => () => paint(f, { id: f.id, season: 'zima' }, join(HERE, 'site', `${f.id}.png`))

try {
  if (place) {
    let date = day
    while (at(date) !== place) date = addDays(date, 1)
    const out = join(HERE, 'hotovo', place.id); mkdirSync(out, { recursive: true })
    const job = { walk: walkOn(date, PLACES), season: seasonOf(date), place: place.id, tomorrow: at(addDays(date, 1)).id, number: dayNumber(date) }
    await all(DAILY.map((f) => () => paint(f, { id: f.id, ...job }, join(out, `${place.id}-${f.id}.png`))))
    console.log(`${place.name}, ${date}: brand/hotovo/${place.id}/ (${((Date.now() - t0) / 1000).toFixed(0)} s)`)
  } else if (wish.startsWith('obce')) {
    // stránky /obec-…: jen obce na cestě, které obrázek ještě nemají
    const out = join(PUBLIC, 'obce'); mkdirSync(out, { recursive: true })
    const todo = PLACES.map((p, i) => ({ p, date: addDays(START_DATE, i) })).filter(({ p }) => wish === 'obce znovu' || !existsSync(join(out, `${p.id}.jpg`)) || !existsSync(join(out, `${p.id}.webp`)))
    await all(todo.map(({ p, date }) => () => paint(TOWN, { id: TOWN.id, walk: walkOn(date, PLACES), season: seasonOf(date), place: p.id }, join(out, `${p.id}.jpg`), join(out, `${p.id}.webp`))))
    console.log(`Obrázky obcí: ${todo.length} nových v public/obce (${((Date.now() - t0) / 1000).toFixed(0)} s)`)
  } else if (wish === 'napad') {
    const p = at(today), out = join(HERE, 'hotovo', p.id); mkdirSync(out, { recursive: true })
    await paint(IDEA, { id: IDEA.id, walk: walkOn(today, PLACES), season: seasonOf(today), place: p.id, number: dayNumber(today) }, join(out, `${p.id}-${IDEA.id}.png`))
    console.log(`${p.name}: brand/hotovo/${p.id}/${p.id}-${IDEA.id}.png`)
  } else if (wish === 'start') {
    await all(START.map(start))
    console.log(`Hotovo za ${((Date.now() - t0) / 1000).toFixed(0)} s: brand/site/start-1.png a start-2.png`)
  } else {
    if (wish !== 'manual') {
      const LOGO = join(HERE, 'logo'), PNG = join(LOGO, 'png'), SITE = join(HERE, 'site')
      mkdirSync(PNG, { recursive: true }); mkdirSync(SITE, { recursive: true })
      const svg = (n: string) => readFileSync(join(LOGO, `${n}.svg`), 'utf8')
      await all([
        ...START.map(start),
        ...STATIC.map((f) => () => paint(f, { id: f.id, season: 'leto' }, join(SITE, `${f.id}.png`))),
        ...WEBSITE.map((f) => () => paint(f, { id: f.id, season: 'leto' }, join(PUBLIC, `${f.id}.jpg`))),
        ...readdirSync(LOGO).filter((n) => n.endsWith('.svg')).map((n) => async () => { await raster(svg(n.slice(0, -4)), n.startsWith('znacka') ? 1024 : n.includes('vysku') ? 1200 : 2000, join(PNG, n.replace('.svg', '.png'))) }),
      ])
      // stránky odkazují na pepik*, favicon.* a apple-touch-icon jsou pro ty, kdo si je berou bez odkazu; při změně loga soubory přejmenuj, prohlížeče si staré pamatují
      for (const n of ['favicon', 'pepik']) writeFileSync(join(PUBLIC, `${n}.svg`), svg('znacka-mala'))
      await raster(svg('znacka-mala'), 96, join(PUBLIC, 'pepik-96.png'))
      writeFileSync(join(PUBLIC, 'favicon.ico'), ico(await Promise.all([16, 32, 48].map(async (s) => [s, await raster(svg('znacka-mala'), s)] as [number, Buffer]))))
      for (const [n, s] of [['ikona-512', 512], ['ikona-maska-512', 512], ['ikona-192', 192], ['apple-touch-icon', 180], ['pepik-180', 180]] as const) await raster(svg('znacka'), s, join(PUBLIC, `${n}.png`))
      await raster(svg('znacka'), 1080, join(SITE, 'profilovka.png'))
    }
    const page = await browser.newPage({ viewport: { width: 1123, height: 794 } })
    await page.goto(`${url}brand/manual.html`, { waitUntil: 'networkidle' })
    await page.waitForFunction('window.ready', null, { timeout: 20_000 })
    for (const [n, over] of await page.evaluate('spill()') as number[][]) if (over! > 0) console.warn(`!! manuál, strana ${n}: přetéká o ${over} px`)
    writeFileSync(join(HERE, 'manual.pdf'), await page.pdf({ width: '297mm', height: '210mm', printBackground: true }))
    console.log(`Hotovo za ${((Date.now() - t0) / 1000).toFixed(0)} s: brand/site, brand/logo/png, brand/manual.pdf a ikony v public.`)
  }
} finally { await browser.close(); await server.close() }
process.exit(0)
