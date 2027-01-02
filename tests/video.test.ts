import { describe, expect, it } from 'vitest'
import { ALL_PLACES, PLACES } from '../shared/places.ts'
import { ITEMS } from '../shared/shop.ts'
import { THINGS } from '../brand/veci.ts'
import { TOWNS } from '../brand/cesta.ts'
import { brag, bragPoints, caption, idea, ideaCaption, NEW_YEAR_CAPTION, newYear, script, sharing, sharingCaption, spoken, story, STORY_NOTE, trailer, vote, TRAILER_CAPTION, WEB } from '../video/scenar.ts'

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
  it('výzva k nápadům je krátká a popisek říká, jak se vyhrává', () => {
    for (const l of idea()) expect((l.cap ?? '').length).toBeLessThanOrEqual(55)
    expect(idea().at(-1)!.scene).toBe('konec')
    expect(ideaCaption()).toContain(WEB)
    const c = ideaCaption(vote('2027-01-04'))
    for (const s of ['do pondělí 4. 1. do 20:00', 'V úterý 5. 1.', 'Od středy 6. 1.']) expect(c).toContain(s)
    // příklady nesmí být věci, které už obchod má
    for (const x of THINGS) for (const s of ITEMS) expect(x.text.toLowerCase()).not.toContain(s.name.toLowerCase().slice(0, 5))
  })
  it('popisek neprozradí správnou odpověď a má adresu hry', () => {
    const c = caption(PLACES[0]!)
    expect(c).toContain(WEB)
    expect(c).toContain('#krasna')
    expect(c).not.toContain(PLACES[0]!.questions[0].explain)
  })
})

describe('reels o sdílení', () => {
  it('body jsou každý den jiné, zlaté, sedí na součet a shodují se v řeči, titulku i popisku', () => {
    const days = Array.from({ length: 400 }, (_, i) => i + 1)
    for (const d of days) {
      const n = brag(d), p = bragPoints(n)
      expect(n).toBeGreaterThan(400); expect(n + 19).toBeLessThan(500)
      expect(p.reduce((a, b) => a + b)).toBe(n)
      expect(p.every((x) => x > 0 && x <= 100)).toBe(true)
      expect(sharing(d)[0]!.cap).toContain(String(n)); expect(sharingCaption(d)).toContain(`Mám ${n} bodů`)
      expect(sharing(d)[0]!.say).toContain(spoken(n)); expect(sharing(d)[0]!.say).not.toMatch(/\d/)
      expect(n).not.toBe(brag(d + 1))
    }
    expect([spoken(403), spoken(412), spoken(440), spoken(477)]).toEqual(['čtyři sta tři', 'čtyři sta dvanáct', 'čtyři sta čtyřicet', 'čtyři sta sedmdesát sedm'])
  })
})
