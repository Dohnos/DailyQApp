// Vyrobí video na Instagram pro jednu obec: npm run video -- krasna. Upoutávka na celou cestu: npm run video -- start. Story na představení hry: npm run video -- story
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { cpus } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { addDays, dayNumber, gameDate, itineraryIndex, START_DATE } from '../shared/calendar.ts'
import { PLACES } from '../shared/places.ts'
import { walkOn } from '../shared/route.ts'
import { normalize } from '../shared/scoring.ts'
import { seasonOf } from '../src/scene/kit.ts'
import { compose, RATE as TUNE_RATE } from '../src/lib/tune.ts'
import { liveliest, seams, VOICE_SOUND } from './hlas.ts'
import type { Order } from './mluv.ts'
import type { Plan } from './studio.ts'
import { caption, idea, ideaCaption, NEW_YEAR_CAPTION, newYear, script, sharing, sharingCaption, story, STORY_NOTE, trailer, TRAILER_CAPTION, type Line, type Scene } from './scenar.ts'

const VOICE_SHA = '82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427'
const SHERPA = 'sherpa-onnx-node@2.0.4'
const MODEL = 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11'
const FPS = 30, HERE = import.meta.dirname, CACHE = join(HERE, '.cache'), OUT = join(HERE, 'hotovo')

const args = process.argv.slice(2), option = (name: string, or: number) => { const i = args.indexOf(`--${name}`); return i < 0 ? or : Number(args.splice(i, 2)[1]) }
const voice = option('hlas', 5), speed = option('tempo', 1.02), tries = option('pokusy', 4), onlyAt = option('snimek', -1), soundOnly = option('zvuk', 0) > 0, tripDay = option('den', 0), wish = args.join(' ')
/** Filmy, které nejsou k jedné obci. */
const EXTRA = { start: { title: 'Upoutávka na celou cestu', lines: trailer, text: TRAILER_CAPTION }, story: { title: 'Story na představení hry', lines: story, text: STORY_NOTE }, novyrok: { title: 'Novoroční reels', lines: newYear, text: NEW_YEAR_CAPTION }, sdileni: { title: 'Reels o sdílení výsledku', lines: sharing, text: sharingCaption }, napad: { title: 'Reels: co si má Pepík vzít na cestu', lines: () => idea(), text: ideaCaption() } }
const special = wish in EXTRA ? EXTRA[wish as keyof typeof EXTRA] : undefined

const today = gameDate()
const day = wish === 'zitra' || wish === 'zítra' ? addDays(today, 1) : today
const place = !wish || special || day !== today ? PLACES[itineraryIndex(day, PLACES.length)]! : PLACES.find((p) => p.id === wish || normalize(p.name) === normalize(wish))
if (!place) { console.error(`Obec „${wish}“ neznám. Na výběr: ${PLACES.map((p) => p.id).join(', ')}`); process.exit(1) }
/** Nejbližší den, kdy v obci Pepík je. Podle něj má video roční období. */
let date = day
while (PLACES[itineraryIndex(date, PLACES.length)] !== place) date = addDays(date, 1)

const t0 = Date.now(), log = (s: string) => console.log(`${((Date.now() - t0) / 1000).toFixed(0).padStart(3)} s  ${s}`)
// reels o sdílení a o nápadech ukazují obec dne, kdy vyjdou, ostatní patří k začátku cesty
if (special) date = wish !== 'sdileni' && wish !== 'napad' ? START_DATE : tripDay ? addDays(START_DATE, tripDay - 1) : today
const name = special ? wish : place.id
log(special ? special.title : `${place.name}, ${dayNumber(date)}. den cesty (${date})`)

// 1. hlas: model se stáhne jen jednou
function loadVoice() {
  mkdirSync(CACHE, { recursive: true })
  if (!existsSync(join(CACHE, 'node_modules/sherpa-onnx-node'))) {
    log('stahuji hlasový program')
    writeFileSync(join(CACHE, 'package.json'), '{"private":true}')
    execFileSync('npm', ['install', '--silent', '--no-audit', '--no-fund', SHERPA], { cwd: CACHE, stdio: 'inherit' })
  }
  if (!existsSync(join(CACHE, MODEL, 'voice.bin'))) {
    log('stahuji český hlas (129 MB)')
    const tar = join(CACHE, 'hlas.tar.bz2')
    execFileSync('curl', ['-fsSL', '--retry', '3', '-o', tar, `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${MODEL}.tar.bz2`], { stdio: 'inherit' })
    if (execFileSync('sha256sum', [tar]).toString().split(' ')[0] !== VOICE_SHA) throw new Error('Stažený hlas nemá správný otisk.')
    execFileSync('tar', ['xjf', tar, '-C', CACHE]); rmSync(tar)
  }
}
loadVoice()
/** Věty, které se říkají jedním dechem, jsou jedna nahrávka. Jednotlivé scény v ní mají jen svůj čas. */
const breaths = (special ? special.lines(dayNumber(date)) : script(place, PLACES.indexOf(place))).reduce<Line[][]>((a, l) => { if (l.on) a.at(-1)!.push(l); else a.push([l]); return a }, [])
const takes = breaths.flatMap((b, i) => Array.from({ length: tries }, (_, k) => ({ text: b.map((l) => l.say).join(' '), file: join(CACHE, `veta${i}-${k}.f32`) })))
const crews = Math.max(1, Math.min(4, cpus().length))
// dlouhé věty napřed a střídavě, ať všichni skončí zhruba naráz
const queue = [...takes].sort((a, b) => b.text.length - a.text.length)
const [rate] = await Promise.all(Array.from({ length: crews }, async (_, c) => {
  const p = spawn('node', [join(HERE, 'mluv.ts')], { stdio: ['pipe', 'pipe', 'inherit'] }), jobs = queue.filter((_, i) => i % crews === c)
  let out = ''
  p.stdout.on('data', (d: Buffer) => { out += d })
  p.stdin.end(JSON.stringify({ cache: CACHE, model: MODEL, voice, speed, jobs } satisfies Order))
  if ((await once(p, 'close'))[0]) throw new Error('Hlas se nepovedlo vyrobit.')
  return Number(out)
})) as [number]
const load = (file: string) => { const b = readFileSync(file); rmSync(file); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
let t = 0
const wavs: { from: number; wav: Float32Array }[] = []
const said = breaths.flatMap((b, i) => {
  const says = b.map((l) => l.say), wav = liveliest(Array.from({ length: tries }, (_, k) => load(join(CACHE, `veta${i}-${k}.f32`))), rate), from = t + b[0]!.gap, cuts = [0, ...seams(wav, rate, says), wav.length / rate]
  wavs.push({ from, wav }); t = from + wav.length / rate
  return b.map((l, i) => ({ ...l, from: from + cuts[i]!, to: from + cuts[i + 1]! }))
})
const total = Math.ceil((t + 1.5) * FPS), n = Math.ceil((total / FPS) * rate)
log(`hlas ${voice} namluvil ${said.length} vět, video bude mít ${(total / FPS).toFixed(1)} s`)

// 2. zvuk: hlas, tišší hudba pod ním a pár cvaknutí
const speech = new Float32Array(n)
for (const l of wavs) speech.set(l.wav.subarray(0, n - Math.floor(l.from * rate)), Math.floor(l.from * rate))
/** Prožene zvuk filtry ffmpegu, počet vzorků zůstane stejný. */
const filter = (x: Float32Array, af: string) => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', '-', '-af', af, '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-'], { input: Buffer.from(x.buffer), maxBuffer: 1e9 }); const y = new Float32Array(x.length); y.set(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).subarray(0, x.length)); return y }
const clear = filter(speech, VOICE_SOUND), power = Math.sqrt(clear.reduce((s, v) => s + v * v, 0) / wavs.reduce((s, l) => s + l.wav.length, 0))
for (let i = 0; i < n; i++) clear[i]! *= 0.13 / power
const mouth = Array.from({ length: total }, (_, i) => { let s = 0; const a = Math.floor((i / FPS) * rate), w = Math.floor(rate * 0.04); for (let k = a; k < a + w; k++) s += (speech[k] ?? 0) ** 2; return +Math.min(1, Math.sqrt(s / w) / 0.2).toFixed(2) })
const tune = await compose(), skip = 16 * (60 / 104)
const pcm = new Float32Array(n * 2)
let duck = 0
for (let i = 0; i < n; i++) {
  const s = i / rate, talk = said.some((l) => s > l.from - 0.12 && s < l.to + 0.1) ? 1 : 0
  duck += (talk - duck) / (rate * 0.12)
  const fade = Math.min(1, s / 0.25, (n / rate - s) / 1.2), g = (0.6 - 0.42 * duck) * fade, x = (s + skip) * TUNE_RATE, k = Math.floor(x) % (tune.left.length - 1), r = x % 1
  pcm[i * 2] = clear[i]! + (tune.left[k]! * (1 - r) + tune.left[k + 1]! * r) * g
  pcm[i * 2 + 1] = clear[i]! + (tune.right[k]! * (1 - r) + tune.right[k + 1]! * r) * g
}
const hit = (at: number, hz: number, sec: number, vol: number) => { for (let i = 0, a = Math.floor(at * rate); i < sec * rate && a + i < n; i++) { const q = i / rate, v = Math.sin(2 * Math.PI * hz * q) * Math.exp((-6 * q) / sec) * vol; pcm[(a + i) * 2]! += v; pcm[(a + i) * 2 + 1]! += v } }
const at = (s: Scene) => said.find((l) => l.scene === s)!.from
if (wish === 'sdileni') {
  for (let k = 0; k < 10; k++) hit(0.1 + k * 0.1, 500 + k * 55, 0.09, 0.07)
  ;[659, 880, 1319].forEach((hz, k) => hit(1.15 + k * 0.07, hz, 0.45, 0.09))
  hit(said.find((l) => l.scene === 'tlacitko')!.to - 0.15, 700, 0.12, 0.16); hit(at('karta') - 0.1, 988, 0.35, 0.1)
  const l = said.find((x) => x.scene === 'kam')!; [0.24, 0.52, 0.84].forEach((k, i) => hit(l.from + (l.to - l.from) * k - 0.08, 600 + i * 110, 0.12, 0.1))
  ;[at('vyzva'), at('prekonaji') + 0.1, at('prekonaji') + 0.75].forEach((s, i) => hit(s, [660, 880, 990][i]!, 0.14, 0.1))
  const p = said.find((x) => x.scene === 'posli')!, fly = p.from + (p.to - p.from) * 0.42; hit(fly - 0.1, 700, 0.12, 0.16); for (let k = 0; k < 7; k++) hit(fly + k * 0.12, 620 + k * 70, 0.08, 0.05); [988, 1319].forEach((hz, k) => hit(fly + 0.95 + k * 0.09, hz, 0.4, 0.1))
} else if (wish === 'napad') {
  [0, 1, 2].forEach((k) => hit(at('navrhy') + 0.05 + k * 0.3, 560 + k * 110, 0.12, 0.12)); for (let k = 0; k < 9; k++) hit(at('lajky') - 0.3 + k * 0.14, 620 + k * 50, 0.08, 0.06)
  ;[784, 988, 1319].forEach((hz, k) => hit(at('vyhra') - 0.1 + k * 0.08, hz, 0.5, 0.09))
} else if (special) {
  if (wish === 'start') hit(at('pocet') + 1.6, 988, 0.4, 0.12)
  if (wish === 'novyrok') [523, 659, 784, 1047].forEach((hz, k) => hit(at('rok') + k * 0.09, hz, 0.6, 0.09))
  ;[0, 1, 2, 3, 4].forEach((k) => hit(at('otazky') + k * 0.3, 520 + k * 70, 0.12, 0.1))
  if (wish !== 'novyrok') [0, 1, 2].forEach((k) => hit(at('stitek') + k * 0.35, 784 + k * 200, 0.3, 0.09))
} else {
  hit(at('a') - 0.05, 520, 0.12, 0.13); hit(at('b') - 0.05, 660, 0.12, 0.13); hit(at('komentar') - 0.05, 780, 0.14, 0.12)
  ;[0, 1, 2, 3].forEach((k) => hit(at('dalsi') + k * 0.3, 520 + k * 90, 0.12, 0.1))
}
;[784, 988, 1175, 1568].forEach((hz, k) => hit(at('konec') + 0.9 + k * 0.08, hz, 0.5, 0.08))
mkdirSync(OUT, { recursive: true })
const wavFile = join(CACHE, 'zvuk.f32')
writeFileSync(wavFile, Buffer.from(pcm.buffer))

if (soundOnly) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', wavFile, '-b:a', '192k', join(OUT, `${name}-hlas.mp3`)]); rmSync(wavFile); log(`poslech: video/hotovo/${name}-hlas.mp3`); process.exit(0) }

// 3. obraz: několik prohlížečů natáčí každý svůj úsek
const need = createRequire(import.meta.url)
/** Playwright není v závislostech hry, bere se z projektu nebo globálně. Tady jen to, co video používá. */
interface Page { on(e: 'pageerror', f: (e: Error) => void): void; addInitScript(s: string): Promise<unknown>; goto(u: string): Promise<unknown>; waitForFunction(s: string, a: null, o: { timeout: number }): Promise<unknown>; evaluate(s: string): Promise<unknown>; context(): { newCDPSession(p: Page): Promise<{ send(m: string, a: object): Promise<{ data: string }> }> } }
interface Browser { newPage(o: object): Promise<Page>; close(): Promise<void> }
let playwright: { chromium: { launch(o: object): Promise<Browser> } }
try { playwright = need('playwright') } catch { playwright = need(join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')) }
const server = await createServer({ root: join(HERE, '..'), logLevel: 'error', server: { port: 5199, hmr: false } })
await server.listen()
const url = `${server.resolvedUrls!.local[0]}video/${special ? wish : 'film'}.html`
const plan: Plan = { place: name, date, town: PLACES[itineraryIndex(date, PLACES.length)]!.id, season: seasonOf(date), walk: walkOn(date, PLACES), total, mouth, lines: said }
const open = async () => {
  const browser = await playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 })
  let failed = ''
  page.on('pageerror', (e) => { failed = e.message })
  await page.addInitScript(`window.PLAN=${JSON.stringify(plan)}`)
  await page.goto(url)
  await page.waitForFunction('window.ready', null, { timeout: 40_000 }).catch(() => { throw new Error(`Scéna se nenačetla. ${failed}`) })
  const cdp = await page.context().newCDPSession(page)
  const shot = async (i: number, quality = 93) => {
    await page.evaluate(`show(${i})`)
    if (failed) throw new Error(failed)
    return Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality, optimizeForSpeed: true, clip: { x: 0, y: 0, width: 540, height: 960, scale: 2 } })).data, 'base64')
  }
  return { browser, page, shot }
}
try {
  if (onlyAt >= 0) {
    // zkušební přehled: jeden snímek z každé scény
    const { browser, page, shot } = await open(), files: string[] = []
    for (const [k, l] of [...plan.lines.entries()]) { const p = join(CACHE, `n${String(k).padStart(2, '0')}.jpg`); writeFileSync(p, await shot(Math.floor((l.from + (l.to - l.from) * onlyAt) * FPS), 80)); files.push(p) }
    console.log(JSON.stringify(await page.evaluate('sizes()')))
    await browser.close()
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(CACHE, 'n%02d.jpg'), '-vf', `scale=270:-1,tile=${Math.ceil(files.length / 2)}x2`, '-frames:v', '1', join(OUT, `${name}-nahled.png`)])
    files.forEach((p) => rmSync(p))
    log('náhled hotový')
  } else {
    const crew = Math.max(1, Math.min(4, cpus().length)), parts = Array.from({ length: crew }, (_, k) => join(CACHE, `cast${k}.mp4`))
    await Promise.all(parts.map(async (file, k) => {
      const { browser, shot } = await open()
      const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file], { stdio: ['pipe', 'inherit', 'inherit'] })
      const ended = once(enc, 'close')
      for (let i = Math.floor((total * k) / crew); i < Math.floor((total * (k + 1)) / crew); i++) if (!enc.stdin.write(await shot(i))) await once(enc.stdin, 'drain')
      enc.stdin.end()
      if ((await ended)[0]) throw new Error('Kódování videa selhalo.')
      await browser.close()
    }))
    log(`natočeno ${total} snímků`)
    // 4. střih
    const list = join(CACHE, 'casti.txt'), out = join(OUT, `${name}.mp4`)
    writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'))
    // hlasitost se nejdřív změří a pak jen celá posune, jinak by automatika hlas i hudbu slyšitelně pumpovala
    const source = ['-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', wavFile], lufs = Number(/I:\s+(-?[\d.]+) LUFS\s+Threshold/.exec(spawnSync('ffmpeg', ['-hide_banner', ...source, '-af', 'ebur128', '-f', 'null', '-']).stderr.toString().split('Summary').at(-1)!)![1])
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...source, '-c:v', 'copy', '-af', `volume=${(-14 - lufs).toFixed(2)}dB,alimiter=limit=0.84:level=false`, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out])
    ;[...parts, list, wavFile].forEach((p) => rmSync(p))
    const size = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out]).toString().trim()
    if (size !== '1080,1920') throw new Error(`Video má špatný rozměr: ${size}`)
    writeFileSync(join(OUT, `${name}.txt`), special ? (typeof special.text === 'string' ? special.text : special.text(dayNumber(date))) : caption(place))
    log(`hotovo: video/hotovo/${name}.mp4 (${(readFileSync(out).length / 1e6).toFixed(1)} MB) a popisek ${name}.txt`)
  }
} finally { await server.close() }
process.exit(0)
