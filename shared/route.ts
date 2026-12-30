import { addDays, dayNumber, itineraryIndex, START_DATE } from './calendar.ts'
import type { Place } from './types.ts'

/** Osm světových stran po směru hodin, 0 = sever. */
export const WINDS = ['sever', 'severovýchod', 'východ', 'jihovýchod', 'jih', 'jihozápad', 'západ', 'severozápad'] as const
type Spot = Pick<Place, 'lat' | 'lon'>

/** Kterým směrem leží druhé místo od prvního. */
export function heading(from: Spot, to: Spot): number {
  const x = (to.lon - from.lon) * Math.cos((((from.lat + to.lat) / 2) * Math.PI) / 180), y = to.lat - from.lat
  return (Math.round((Math.atan2(x, y) * 4) / Math.PI) + 8) % 8
}
/** Směr dne: odkud Pepík včera vyšel. První den ještě žádné včera není. */
export const headingOn = (date: string, places: readonly Spot[]): number | null =>
  date <= START_DATE ? null : heading(places[itineraryIndex(addDays(date, -1), places.length)]!, places[itineraryIndex(date, places.length)]!)

/** Jak cesta vypadá: strana (1 doprava, -1 doleva), sklon do dálky (1 od nás, -1 k nám) a semínko pro zákruty. */
export interface Walk { side: 1 | -1; tilt: number; seed: number }
export const STRAIGHT: Walk = { side: 1, tilt: 0, seed: 0 }
/** Na mapě je východ vpravo a sever nahoře, tedy dál od nás. Liché a sudé dny se liší, i když jde Pepík dvakrát stejným směrem. */
export function walkOf(to: number | null, day: number): Walk {
  const a = ((to ?? 2) * Math.PI) / 4, x = Math.sin(a), odd = day % 2 ? 1 : -1
  return { side: Math.abs(x) < 0.01 ? odd : x > 0 ? 1 : -1, tilt: Math.max(-1, Math.min(1, Math.cos(a) * 0.75 + odd * 0.25)), seed: day }
}
export const walkOn = (date: string, places: readonly Spot[]) => walkOf(headingOn(date, places), dayNumber(date))
