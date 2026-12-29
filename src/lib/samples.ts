import { addDays, dayNumber, gameDate, itineraryIndex, START_DATE } from '../../shared/calendar.ts'
import { PLACES } from '../../shared/places.ts'
import type { Gear } from '../../shared/shop.ts'
import type { DayResult, RegionId } from '../../shared/types.ts'

export interface Sample { nick: string; home: RegionId; gear: Gear; since: string; results: Pick<DayResult, 'date' | 'total' | 'place'>[] }
const WHO: [string, RegionId, Gear, number][] = [
  ['Děda Vrbka', 'VYS', { hlava: 'cylindr', partak: 'jezevcik' }, 415], ['Bára na cestách', 'JHM', { hlava: 'slamak', kosile: 'zelena', krk: 'fotak' }, 390],
  ['Vandrák 67', 'STC', { krk: 'satek', zada: 'kytara' }, 372], ['Zuzka z hor', 'LBK', { kosile: 'dres', hlava: 'helma' }, 350],
  ['Mlsná Lída', 'OLK', { hlava: 'muchomurka' }, 338], ['Kapitán Vltava', 'JHC', { kosile: 'namornik', krk: 'dalekohled' }, 310],
  ['Ostravak', 'MSK', { hlava: 'ksiltovka', kosile: 'modra' }, 296], ['Kulička', 'PHA', { krk: 'motylek' }, 240],
]
let cache: { date: string; list: Sample[] } | null = null
/** Ukázkoví hráči pro předváděcí verzi. V ostré hře nejsou a všude jsou označení. */
export function samplePlayers(): Sample[] {
  if (import.meta.env.VITE_PREVIEW !== '1') return []
  const today = gameDate()
  if (cache?.date === today) return cache.list
  const days = Array.from({ length: Math.min(dayNumber(today), 60) }, (_, i) => addDays(today, -i)).filter((d) => d >= START_DATE)
  const list = WHO.map(([nick, home, gear, base], w) => ({
    nick, home, gear, since: START_DATE,
    results: days.filter((d) => (dayNumber(d) * 7 + w * 3) % (5 + w) !== 4).map((date) => {
      const { id, name, region, landmark, lat, lon } = PLACES[itineraryIndex(date, PLACES.length)]!
      return { date, total: Math.min(500, base + ((dayNumber(date) * 37 + w * 53) % 90) - 40), place: { id, name, region, landmark, lat, lon } }
    }),
  }))
  cache = { date: today, list }
  return list
}
