import { describe, expect, it } from 'vitest'
import { PLACES } from '../shared/places.ts'
import { caption, script, WEB } from '../video/scenar.ts'

describe('scénář videa', () => {
  it.each(PLACES.map((p) => [p.name, p] as const))('%s má všechny scény a titulky, které se vejdou', (_, p) => {
    const lines = script(p)
    expect([...new Set(lines.map((l) => l.scene))]).toEqual(['hadej', 'cedule', 'cesta', 'otazka', 'a', 'b', 'komentar', 'dalsi', 'ucet', 'konec'])
    for (const l of lines) { expect(l.say.trim()).not.toBe(''); expect((l.cap ?? '').length).toBeLessThanOrEqual(75) }
    // celý pozdrav zazní, nic se při dělení na věty neztratí
    expect(lines.filter((l) => l.scene === 'cesta').map((l) => l.say).join(' ')).toBe(p.hello)
  })
  it('popisek neprozradí správnou odpověď a má adresu hry', () => {
    const c = caption(PLACES[0]!)
    expect(c).toContain(WEB)
    expect(c).toContain('#kyjovice')
    expect(c).not.toContain(PLACES[0]!.questions[0].explain)
  })
})
