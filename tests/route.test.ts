import { describe, expect, it } from 'vitest'
import { addDays, START_DATE } from '../shared/calendar.ts'
import { ALL_PLACES, PLACES } from '../shared/places.ts'
import { heading, headingOn, walkOf, walkOn, WINDS } from '../shared/route.ts'

const spot = (id: string) => ALL_PLACES.find((p) => p.id === id)!
const days = Array.from({ length: PLACES.length * 2 }, (_, i) => addDays(START_DATE, i))

describe('směr cesty', () => {
  it('odpovídá skutečné mapě', () => {
    expect(WINDS[heading(spot('krasna'), spot('hranice'))]).toBe('sever')
    expect(WINDS[heading(spot('as'), spot('hazlov'))]).toBe('jihovýchod')
    expect(WINDS[heading({ lat: 50, lon: 15 }, { lat: 51, lon: 15 })]).toBe('sever')
    expect(WINDS[heading({ lat: 50, lon: 15 }, { lat: 49, lon: 15 })]).toBe('jih')
  })
  it('první den nemá včerejšek a po konci itineráře cesta pokračuje', () => {
    expect(headingOn(START_DATE, PLACES)).toBeNull()
    expect(headingOn(addDays(START_DATE, PLACES.length), PLACES)).toBe(heading(PLACES.at(-1)!, PLACES[0]!))
  })
  it('na západ se jde doleva, na východ doprava', () => {
    for (const day of [3, 4]) {
      for (const w of [5, 6, 7]) expect(walkOf(w, day).side).toBe(-1)
      for (const w of [1, 2, 3]) expect(walkOf(w, day).side).toBe(1)
    }
  })
  it('dva dny po sobě nejsou nikdy stejné a pro stejný den vyjde vždy totéž', () => {
    const walks = days.map((d) => walkOn(d, PLACES))
    walks.forEach((w, i) => {
      expect(walkOn(days[i]!, PLACES)).toEqual(w)
      expect(Math.abs(w.tilt)).toBeLessThanOrEqual(1)
      const prev = walks[i - 1]
      if (prev) expect(prev.side !== w.side || Math.abs(prev.tilt - w.tilt) > 0.2).toBe(true)
    })
  })
})
