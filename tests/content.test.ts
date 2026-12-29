import { describe, expect, it } from 'vitest'
import { PLACES } from '../shared/places.ts'
import { REGIONS } from '../shared/regions.ts'
import { allQuestions, grade, toPublicPlace, toPublicQuestion } from '../shared/scoring.ts'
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
  it('první kolo projde všech 14 krajů a místa se neopakují', () => {
    expect(new Set(PLACES.map((p) => p.region)).size).toBe(Object.keys(REGIONS).length)
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
  })

  it.each(PLACES.map((p) => [p.name, p] as const))('%s má správnou stavbu a řešení', (_, p) => {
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

  it.each(PLACES.map((p) => [p.name, p] as const))('%s leží na mapě ve svém kraji', (_, p) => {
    const home = Object.entries(regions as Record<string, number[][][]>)
      .filter(([, rings]) => rings.reduce((hit, r) => (inside([p.lon, p.lat], r) ? !hit : hit), false))
      .map(([id]) => id)
    expect(home).toEqual([p.region])
  })

  it('do prohlížeče se před odpovědí neposílá řešení', () => {
    for (const p of PLACES) {
      const json = JSON.stringify([toPublicPlace(p), ...allQuestions(p).map(toPublicQuestion)])
      expect(json).not.toMatch(/"(correct|answer|accept|explain|lat|lon)"/)
    }
  })
})
