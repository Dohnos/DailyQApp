import { describe, expect, it } from 'vitest'
import { ALL_PLACES, PLACES } from '../shared/places.ts'
import { TOWNS } from '../brand/cesta.ts'
import { caption, NEW_YEAR_CAPTION, newYear, script, story, STORY_NOTE, trailer, TRAILER_CAPTION, WEB } from '../video/scenar.ts'

describe('scénář videa', () => {
  it.each(ALL_PLACES.map((p) => [p.name, p] as const))('%s má všechny scény a titulky, které se vejdou', (_, p) => {
    const lines = script(p)
    expect([...new Set(lines.map((l) => l.scene))]).toEqual(['hadej', 'cedule', 'cesta', 'otazka', 'a', 'b', 'komentar', 'dalsi', 'ucet', 'konec'])
    for (const l of lines) { expect(l.say.trim()).not.toBe(''); expect((l.cap ?? '').length).toBeLessThanOrEqual(75) }
    // celý pozdrav zazní, nic se při dělení na věty neztratí
    expect(lines.filter((l) => l.scene === 'cesta').map((l) => l.say).join(' ')).toBe(p.hello)
  })
  it('upoutávka má titulky, které se vejdou, a mluví o stejném počtu obcí jako mapa', () => {
    for (const l of trailer()) expect((l.cap ?? '').length).toBeLessThanOrEqual(75)
    expect(TOWNS).toBe(6258)
    expect(TRAILER_CAPTION).toContain('6 258')
  })
  it('story má krátké titulky a končí adresou hry', () => {
    for (const l of story()) expect((l.cap ?? '').length).toBeLessThanOrEqual(75)
    expect(story().at(-1)!.scene).toBe('konec')
    expect(STORY_NOTE).toContain(WEB)
  })
  it('novoroční reels má krátké titulky a v popisku adresu', () => {
    for (const l of newYear()) expect((l.cap ?? '').length).toBeLessThanOrEqual(75)
    expect(NEW_YEAR_CAPTION).toContain(WEB)
  })
  it('popisek neprozradí správnou odpověď a má adresu hry', () => {
    const c = caption(PLACES[0]!)
    expect(c).toContain(WEB)
    expect(c).toContain('#krasna')
    expect(c).not.toContain(PLACES[0]!.questions[0].explain)
  })
})
