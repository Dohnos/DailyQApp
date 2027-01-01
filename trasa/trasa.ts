// Deník cesty. `npm run trasa` zapíše do obce.csv, kde Pepík byl a bude, a vypíše stav každého kraje.
import { readFileSync, writeFileSync } from 'node:fs'
import { addDays, gameDate, START_DATE } from '../shared/calendar.ts'
import { CIRCUIT, CONTENT, PLACES } from '../shared/places.ts'
import { REGIONS } from '../shared/regions.ts'
import type { RegionId } from '../shared/types.ts'

const CSV = new URL('obce.csv', import.meta.url), MD = new URL('PREHLED.md', import.meta.url)
export interface Row { kraj: RegionId; poradi: number; obec: string; kod: string; lat: number; lon: number; id: string; den: string }
export const read = (): Row[] => readFileSync(CSV, 'utf8').trim().split('\n').slice(1).map((l) => {
  const [kraj, poradi, obec, kod, lat, lon, id, den] = l.split(',')
  return { kraj: kraj as RegionId, poradi: +poradi!, obec: obec!, kod: kod!, lat: +lat!, lon: +lon!, id: id!, den: den! }
})
const DAY = new Map(PLACES.map((p, i) => [p.id, addDays(START_DATE, i)]))
/** Doplní k obcím z plánu připravený obsah a den. Obsah musí jít přesně v pořadí plánu. */
export const sync = (rows: Row[]): Row[] => rows.map((r) => {
  const p = CONTENT[r.kraj][r.poradi - 1]
  if (p && p.name !== r.obec) throw new Error(`${REGIONS[r.kraj]}: na ${r.poradi}. místě má být ${r.obec}, v shared/obce je ${p.name}`)
  return { ...r, id: p?.id ?? '', den: (p && DAY.get(p.id)) ?? '' }
})
export const toCsv = (rows: Row[]) => 'kraj,poradi,obec,kod,lat,lon,id,den\n' + rows.map((r) => `${r.kraj},${r.poradi},${r.obec},${r.kod},${r.lat},${r.lon},${r.id},${r.den}\n`).join('')

const cz = (d: string) => { const [y, m, n] = d.split('-'); return `${+n!}. ${+m!}. ${y}` }
const last = addDays(START_DATE, PLACES.length - 1)
export function toMd(rows: Row[]) {
  const of = (k: RegionId) => rows.filter((r) => r.kraj === k)
  const state = CIRCUIT.map((k) => {
    const all = of(k), on = all.filter((r) => r.den), spare = all.filter((r) => r.id && !r.den), next = all.filter((r) => !r.id).slice(0, 3), end = on.at(-1)
    return `| ${REGIONS[k]} | ${on.length} z ${all.length} | ${end ? `${end.obec} (${cz(end.den)})` : 'zatím nikde'} | ${spare.map((r) => r.obec).join(', ') || '–'} | ${next.map((r) => r.obec).join(', ') || 'hotovo'} |`
  })
  return `# Deník cesty

Soubor vyrábí \`npm run trasa\`, ručně se nemění. Všech ${rows.length.toLocaleString('cs')} obcí v pořadí, jak jimi Pepík projde, je v \`obce.csv\`.

Naplánováno je **${PLACES.length} dní, do ${cz(last)}**. Obsah na další den je potřeba mít hotový do ${cz(addDays(last, 1))} 6:00, jinak začne cesta znovu od Krásné.

## Kde Pepík v kterém kraji je

| Kraj | Naplánováno | Poslední obec v plánu | Připravené v záloze | Další na řadě (ještě bez otázek) |
|---|---|---|---|---|
${state.join('\n')}

## Den po dni

| Den | Obec | Kraj |
|---|---|---|
${PLACES.map((p, i) => `| ${cz(addDays(START_DATE, i))} | ${p.name} | ${REGIONS[p.region]} |`).join('\n')}
`
}
export const saved = () => ({ csv: readFileSync(CSV, 'utf8'), md: readFileSync(MD, 'utf8') })

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').slice(-2).join('/'))) {
  const rows = sync(read()), today = gameDate()
  writeFileSync(CSV, toCsv(rows)); writeFileSync(MD, toMd(rows))
  console.log(`Dnes ${cz(today)}: ${rows.find((r) => r.den === today)?.obec ?? 'mimo plán'}. Naplánováno do ${cz(last)}.`)
  for (const k of CIRCUIT) {
    const all = rows.filter((r) => r.kraj === k), been = all.filter((r) => r.den && r.den <= today).at(-1), next = all[been ? been.poradi : 0]
    console.log(`${REGIONS[k].padEnd(22)} naposledy ${(been?.obec ?? '–').padEnd(14)} příště ${next ? `${next.obec}${next.den ? `, ${cz(next.den)}` : next.id ? ', připravená' : ', chybí otázky'}` : 'nic, hotovo'}`)
  }
}
