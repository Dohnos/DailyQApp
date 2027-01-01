import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import pkg from '../package.json'
import { PLACES } from '../shared/places.ts'
import { FINISH_COINS, POINTS_PER_COIN, STREAK_CAP, STREAK_COINS } from '../shared/players.ts'
import { MAX_TOTAL, tierOf } from '../shared/scoring.ts'
import { ABOUT, FACEBOOK, INVITE, LINK, shareText } from '../src/lib/share.ts'

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'), exists = (p: string) => existsSync(new URL(`../${p}`, import.meta.url))
const ORIGIN = 'https://ceskypepik.cz', meta = (h: string, n: string) => new RegExp(`<meta (?:name|property)="${n}" content="([^"]*)"`).exec(h)?.[1] ?? ''
const PAGES = [['index.html', '/'], ['o-hre/index.html', '/o-hre/']] as const

describe('vyhledávače', () => {
  it.each(PAGES)('%s má titulek, popis, adresu a náhled', (file, path) => {
    const h = read(file), title = /<title>(.*)<\/title>/.exec(h)![1]!
    expect(title.length).toBeGreaterThan(20); expect(title.length).toBeLessThanOrEqual(60)
    expect(meta(h, 'description').length).toBeGreaterThan(70); expect(meta(h, 'description').length).toBeLessThanOrEqual(160)
    expect(h).toContain(`<link rel="canonical" href="${ORIGIN}${path}">`)
    expect(meta(h, 'og:url')).toBe(ORIGIN + path)
    expect(h.match(/<h1/g)).toHaveLength(1)
    for (const [, json] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) expect(JSON.parse(json!)['@context']).toBe('https://schema.org')
  })

  it('všechny odkázané soubory existují a náhled má správný rozměr', () => {
    const all = [...PAGES.map(([f]) => f), '404.html'].flatMap((f) => [...read(f).matchAll(/(?:href|src|content|"image": |"logo": )="?(?:https:\/\/ceskypepik\.cz)?(\/[\w-]+\.(?:png|jpg|ico|svg|webmanifest))"/g)].map((m) => m[1]!))
    const icons = (JSON.parse(read('public/manifest.webmanifest')) as { icons: { src: string }[] }).icons.map((i) => i.src)
    expect(all.length).toBeGreaterThan(8)
    for (const f of [...all, ...icons]) expect(exists(`public${f}`), f).toBe(true)
    const b = readFileSync(new URL('../public/og.jpg', import.meta.url))
    let i = 2
    while (b[i + 1]! < 0xc0 || b[i + 1]! > 0xc3) i += 2 + b.readUInt16BE(i + 2)
    expect([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]).toEqual([1200, 630])
  })

  it('časté otázky pro vyhledávače jsou stejné jako na stránce', () => {
    const h = read('o-hre/index.html'), plain = (t: string) => t.replace(/<[^>]+>/g, '')
    const faq = [...h.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!)).find((d) => d['@type'] === 'FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
    const shown = [...h.slice(h.indexOf('Časté otázky</h2>')).matchAll(/<h3>(.*?)<\/h3>\s*<p>(.*?)<\/p>/g)].map((m) => [m[1], plain(m[2]!)])
    expect(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(shown)
  })

  it('náhled odkazu nezačíná názvem webu, iPhone by ho z titulku vystřihl', () => {
    for (const f of ['index.html', 'o-hre/index.html', 'osobni-udaje/index.html']) {
      const h = read(f), t = meta(h, 'og:title')
      expect(t.startsWith(meta(h, 'og:site_name')), f).toBe(false)
      expect(t.length).toBeGreaterThan(20); expect(t.length).toBeLessThanOrEqual(60); expect(meta(h, 'og:description').length).toBeGreaterThan(40)
    }
  })

  it('popis hry je stejný před spuštěním i po něm', () => { expect(read('index.html')).toContain(`<p>${ABOUT}</p>`) })

  it('popis pro vyhledávače při načítání hry neproblikne', () => {
    expect(read('index.html')).toMatch(/<script>document\.documentElement\.className = 'js'<\/script>\s*<\/head>/)
    expect(read('index.html')).toContain('class="sheet home uvod"'); expect(read('src/styles.css')).toContain('.js .uvod { display: none; }')
  })

  it('sdílený text vede na hru', () => {
    expect(LINK).toBe(ORIGIN)
    for (const t of [INVITE, shareText(1, 'Krásná', [100, 0, 50, 80, 70], 12)]) expect(t.endsWith(LINK)).toBe(true)
    // sdílení nesmí kamarádům prozradit odpovědi
    for (const f of ['src/lib/card.ts', 'src/lib/share.ts', 'src/ui/Share.tsx']) expect(read(f), f).not.toMatch(/solution|explain|questions|answers|\.lat|\.lon/)
    expect(new URL(FACEBOOK).searchParams.get('u')).toBe(LINK + '/')
  })

  it('stránka o hře mluví o stejných číslech jako hra', () => {
    const h = read('o-hre/index.html')
    expect(h).toContain(`celou cestu tedy až ${MAX_TOTAL}`)
    expect([tierOf(249), tierOf(250), tierOf(399), tierOf(400)]).toEqual(['bronz', 'stribro', 'stribro', 'zlato'])
    expect(h).toContain(`Za cestu je ${FINISH_COINS} grošů, k tomu až ${MAX_TOTAL / POINTS_PER_COIN} za body a až ${STREAK_COINS * STREAK_CAP} za dny v řadě`)
  })
})

describe('verze', () => {
  it('projekt.md a package.json mají stejné číslo a obsah', () => {
    const p = read('projekt.md')
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/)
    expect(p).toContain(`| **Aktuální verze** | ${pkg.version} |`)
    expect(/^### (\d+\.\d+\.\d+)/m.exec(p)![1]).toBe(pkg.version)
    expect((JSON.parse(read('package-lock.json')) as { version: string }).version).toBe(pkg.version)
    expect(p).toContain(`${PLACES.length} obcí`)
  })
})
