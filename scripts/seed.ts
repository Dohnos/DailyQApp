// Převede shared/places.ts na SQL pro D1. Dá se spouštět opakovaně.
import { writeFileSync } from 'node:fs'
import { PLACES } from '../shared/places.ts'

const q = (v: string | number) => (typeof v === 'number' ? String(v) : `'${v.replaceAll("'", "''")}'`)
const upsert = (table: string, keys: string[], row: Record<string, string | number>) => {
  const cols = Object.keys(row), rest = cols.filter((c) => !keys.includes(c))
  return `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${Object.values(row).map(q).join(', ')}) ON CONFLICT (${keys.join(', ')}) DO UPDATE SET ${rest.map((c) => `${c} = excluded.${c}`).join(', ')};`
}
const sql = PLACES.flatMap((p, stop) => [
  upsert('places', ['id'], { id: p.id, name: p.name, place_where: p.where, region: p.region, lat: p.lat, lon: p.lon, landmark: p.landmark, hello: p.hello, advice: p.advice }),
  ...p.questions.map((body, position) => upsert('questions', ['place_id', 'position'], { place_id: p.id, position, body: JSON.stringify(body) })),
  upsert('itinerary', ['stop'], { stop, place_id: p.id }),
])
sql.push(`DELETE FROM itinerary WHERE stop >= ${PLACES.length};`)
writeFileSync('.seed.sql', sql.join('\n') + '\n')
console.log(`Připraveno ${PLACES.length} míst a ${PLACES.length * 4} otázek v .seed.sql`)
