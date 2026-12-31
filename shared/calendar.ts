/** První den Pepíkovy cesty. Začíná výjimečně o půlnoci a trvá do 6 ráno druhého dne. */
export const START_DATE = '2027-01-01'
/** Každé další kolo začíná v 6 ráno pražského času. */
export const NEW_DAY_HOUR = 6

const DAY = 86_400_000
const prague = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
})

function pragueParts(now: Date) {
  const p: Record<string, string> = {}
  for (const { type, value } of prague.formatToParts(now)) p[type] = value
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour!, minute: +p.minute!, second: +p.second! }
}

export const addDays = (date: string, n: number) => new Date(Date.parse(date + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10)
export const diffDays = (a: string, b: string) => Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / DAY)

/** Datum aktuálního kola (před 6. hodinou ještě platí včerejší). */
export function gameDate(now = new Date()): string {
  const p = pragueParts(now)
  const d = p.hour < NEW_DAY_HOUR ? addDays(p.date, -1) : p.date
  return d < START_DATE ? START_DATE : d
}

export const dayNumber = (date: string) => diffDays(date, START_DATE) + 1
export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s

/** Kdy kolo začíná (ms od roku 1970). Praha je před UTC o hodinu, v létě o dvě. */
export function roundStart(date: string): number {
  const hour = date === START_DATE ? 0 : NEW_DAY_HOUR, utc = Date.parse(date + 'T00:00:00Z') + hour * 3_600_000
  const winter = utc - 3_600_000
  return pragueParts(new Date(winter)).hour === hour ? winter : utc - 7_200_000
}
/** Už Pepík vyrazil? Do té doby se nedá hrát ani ve hře, ani přes server. */
export const hasStarted = (now = new Date()) => +now >= roundStart(START_DATE)
export const msToStart = (now = new Date()) => Math.max(0, roundStart(START_DATE) - +now)
/** Kolik milisekund zbývá do dalšího kola. */
export const msToNextDay = (now = new Date()): number => roundStart(addDays(gameDate(now), 1)) - +now

/** Pořadí místa v itineráři pro daný den. Po posledním místě začíná cesta znovu. */
export const itineraryIndex = (date: string, count: number) => (((dayNumber(date) - 1) % count) + count) % count
