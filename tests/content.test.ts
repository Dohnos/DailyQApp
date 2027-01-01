import { describe, expect, it } from 'vitest'
import { ALL_PLACES, CIRCUIT, CONTENT, PLACES } from '../shared/places.ts'
import { allQuestions, grade, kmBetween, toPublicPlace, toPublicQuestion } from '../shared/scoring.ts'
import { read, saved, sync, toCsv, toMd } from '../trasa/trasa.ts'
import regions from '../shared/regions.geo.json'

const inside = ([x, y]: [number, number], ring: number[][]) => {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i] as [number, number], [xj, yj] = ring[j] as [number, number]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

describe('obsah', () => {
  it('obce ani otázky se neopakují', () => {
    expect(new Set(ALL_PLACES.map((p) => p.id)).size).toBe(ALL_PLACES.length)
    expect(new Set(ALL_PLACES.map((p) => `${p.lat},${p.lon}`)).size).toBe(ALL_PLACES.length)
    expect(new Set(ALL_PLACES.flatMap((p) => p.questions.map((q) => q.text))).size).toBe(ALL_PLACES.length * 4)
  })

  it('každý den je jiný kraj, kolo jde pořád ve stejném pořadí a Praha je v něm jen jednou', () => {
    PLACES.slice(1).forEach((p, i) => expect(p.region, `${PLACES[i]!.name} – ${p.name}`).not.toBe(PLACES[i]!.region))
    expect(new Set(CIRCUIT)).toEqual(new Set(Object.keys(CONTENT)))
    expect(PLACES.slice(0, CIRCUIT.length).map((p) => p.region)).toEqual(CIRCUIT)
    const later = CIRCUIT.filter((r) => r !== 'PHA')
    PLACES.slice(CIRCUIT.length).forEach((p, i) => expect(p.region).toBe(later[i % later.length]))
    expect(PLACES.filter((p) => p.region === 'PHA')).toHaveLength(1)
  })

  it('v kraji se pokračuje tam, kde Pepík skončil: nic se nepřeskočí a deník sedí s obsahem', () => {
    const rows = read(), synced = sync(rows), file = saved()
    expect(file.csv, 'spusť npm run trasa').toBe(toCsv(synced)); expect(file.md, 'spusť npm run trasa').toBe(toMd(synced))
    expect(rows).toHaveLength(6254); expect(new Set(rows.map((r) => r.kod)).size).toBe(rows.length)
    for (const k of CIRCUIT) {
      const all = synced.filter((r) => r.kraj === k)
      expect(all.map((r) => r.poradi)).toEqual(all.map((_, i) => i + 1))
      expect(all.filter((r) => r.id).map((r) => r.id)).toEqual(CONTENT[k].map((p) => p.id))
      const days = all.map((r) => r.den).filter(Boolean)
      expect(all.slice(0, days.length).map((r) => r.den)).toEqual([...days].sort())
      CONTENT[k].forEach((p, i) => expect(kmBetween(p.lat, p.lon, all[i]!.lat, all[i]!.lon), p.name).toBeLessThan(3))
      all.slice(1).forEach((r, i) => expect(kmBetween(r.lat, r.lon, all[i]!.lat, all[i]!.lon), `${all[i]!.obec} – ${r.obec}`).toBeLessThan(25))
    }
  })

  it.each(ALL_PLACES.map((p) => [p.name, p] as const))('%s má správnou stavbu a řešení', (_, p) => {
    expect(p.questions.map((q) => q.kind)).toEqual(['ab', 'write', 'choice', 'slider'])
    const [ab, write, choice, slider] = p.questions
    expect(grade(ab, { kind: 'ab', choice: ab.correct })!.points).toBe(100)
    expect(grade(choice, { kind: 'choice', choice: choice.correct })!.points).toBe(100)
    expect(new Set(choice.options).size).toBe(4)
    for (const text of [write.answer, ...write.accept]) expect(grade(write, { kind: 'write', text, hint: false })!.points).toBe(100)
    expect(slider.answer).toBeGreaterThan(slider.min)
    expect(slider.answer).toBeLessThan(slider.max)
    expect(slider.zero).toBeGreaterThan(slider.full)
    // prostředek posuvníku nesmí dát plný počet zadarmo
    expect(grade(slider, { kind: 'slider', value: Math.round((slider.min + slider.max) / 2) })!.points).toBeLessThan(80)
    for (const q of p.questions) {
      expect(q.explain.length).toBeGreaterThan(20)
      expect(q.text.length).toBeLessThan(100)
    }
  })

  it.each(ALL_PLACES.map((p) => [p.name, p] as const))('%s leží na mapě ve svém kraji', (_, p) => {
    const home = Object.entries(regions as Record<string, number[][][]>)
      .filter(([, rings]) => rings.reduce((hit, r) => (inside([p.lon, p.lat], r) ? !hit : hit), false))
      .map(([id]) => id)
    expect(home).toEqual([p.region])
  })

  it('do prohlížeče se před odpovědí neposílá řešení', () => {
    for (const p of ALL_PLACES) {
      const json = JSON.stringify([toPublicPlace(p), ...allQuestions(p).map(toPublicQuestion)])
      expect(json).not.toMatch(/"(correct|answer|accept|explain|lat|lon)"/)
    }
  })
})
