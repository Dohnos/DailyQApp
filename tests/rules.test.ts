import { describe, expect, it } from 'vitest'
import { addDays, dayNumber, gameDate, isDate, itineraryIndex, msToNextDay, START_DATE } from '../shared/calendar.ts'
import { falloff, grade, kmBetween, matches, tierOf } from '../shared/scoring.ts'

describe('kalendář', () => {
  it('nové kolo začíná v 6 ráno pražského času v zimě i v létě', () => {
    expect(gameDate(new Date('2027-01-15T04:59:00Z'))).toBe('2027-01-14')
    expect(gameDate(new Date('2027-01-15T05:00:00Z'))).toBe('2027-01-15')
    expect(gameDate(new Date('2027-07-15T03:59:00Z'))).toBe('2027-07-14')
    expect(gameDate(new Date('2027-07-15T04:00:00Z'))).toBe('2027-07-15')
  })
  it('odpočet vede přesně na další kolo', () => {
    const now = new Date('2027-01-15T04:00:00Z')
    expect(msToNextDay(now)).toBe(3_600_000)
    expect(msToNextDay(new Date('2027-01-15T05:00:00Z'))).toBe(86_400_000)
  })
  it('čísluje dny a po konci itineráře začne znovu', () => {
    expect(dayNumber(START_DATE)).toBe(1)
    expect(dayNumber(addDays(START_DATE, 365))).toBe(366)
    expect(itineraryIndex(START_DATE, 14)).toBe(0)
    expect(itineraryIndex(addDays(START_DATE, 14), 14)).toBe(0)
    expect(itineraryIndex(addDays(START_DATE, 13), 14)).toBe(13)
  })
  it('pozná neplatné datum', () => {
    expect(isDate('2027-02-28')).toBe(true)
    expect(isDate('2027-02-30')).toBe(false)
    expect(isDate("2027-01-01'; --")).toBe(false)
  })
})

describe('psané odpovědi', () => {
  it('odpustí háčky, velikost písmen a drobný překlep', () => {
    for (const t of ['tvarůžky', 'TVARUZKY', ' tvaružky. ', 'tvarušky']) expect(matches(t, ['tvarůžky'])).toBe(true)
  })
  it('krátká slova chce přesně a prázdnou odpověď neuzná', () => {
    expect(matches('duby', ['dudy'])).toBe(false)
    expect(matches('   ', ['dudy'])).toBe(false)
    expect(matches('Orlice', ['Vltava'])).toBe(false)
  })
})

describe('body', () => {
  it('klesají se vzdáleností', () => {
    expect(falloff(3, 3, 50)).toBe(100)
    expect(falloff(50, 3, 50)).toBe(0)
    expect(falloff(20, 3, 50)).toBeGreaterThan(falloff(30, 3, 50))
  })
  it('Praha–Brno je asi 185 km', () => {
    expect(kmBetween(50.0875, 14.4213, 49.1951, 16.6068)).toBeCloseTo(185, -1)
  })
  it('štítky mají správné hranice', () => {
    expect([0, 249, 250, 399, 400, 500].map(tierOf)).toEqual(['bronz', 'bronz', 'stribro', 'stribro', 'zlato', 'zlato'])
  })
  it('odmítne odpověď, která k otázce nepatří', () => {
    const q = { kind: 'ab', text: '', explain: '', options: ['a', 'b'], correct: 0 } as const
    expect(grade({ ...q, options: ['a', 'b'] }, { kind: 'slider', value: 1 })).toBeNull()
    expect(grade({ ...q, options: ['a', 'b'] }, { kind: 'ab', choice: 7 })).toBeNull()
  })
})
