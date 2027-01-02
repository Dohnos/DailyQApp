import { describe, expect, it } from 'vitest'
import { addDays, START_DATE } from '../shared/calendar.ts'
import { dayCoins, earned, nickError, rangeStart, START_COINS, streaks, toBoard, toProfile, visits } from '../shared/players.ts'
import { cleanGear, giftOf, ITEMS, onSale, SLOTS, withGift, type Item } from '../shared/shop.ts'

const D = (n: number) => addDays(START_DATE, n)
describe('série a groše', () => {
  it('série přežije dnešní neodehraný den, ale ne vynechaný', () => {
    expect(streaks([D(0), D(1), D(2)], D(3))).toEqual({ now: 3, best: 3 })
    expect(streaks([D(0), D(1), D(2), D(5)], D(5))).toEqual({ now: 1, best: 3 })
    expect(streaks([D(0)], D(2))).toEqual({ now: 0, best: 1 })
    expect(streaks([], D(2))).toEqual({ now: 0, best: 0 })
  })
  it('bonus za sérii roste jen do šestého dne navíc', () => {
    expect([1, 2, 7, 50].map((n) => dayCoins(300, n).sum)).toEqual([40, 45, 70, 70])
    expect(earned([{ date: D(1), total: 300 }, { date: D(0), total: 300 }])).toBe(START_COINS + 85)
  })
})
describe('navštívená místa', () => {
  const r = (n: number, id: string) => ({ date: D(n), total: 300, place: { id, name: id, region: 'JHM' as const, landmark: 'vez' as const, lat: 49, lon: 16 } })
  it('každá obec se počítá jednou a nejnovější je první', () => {
    expect(visits([r(0, 'a'), r(1, 'b'), r(2, 'a')]).map((v) => [v.id, v.date])).toEqual([['a', D(2)], ['b', D(1)]])
  })
  it('veřejný profil neprozradí polohu dnešní obce', () => {
    const p = toProfile({ nick: 'Ota', home: 'JHM', since: D(0), gear: {} }, [r(0, 'a'), r(1, 'b')], D(1))
    expect(p.places.map((v) => [v.id, v.lat])).toEqual([['b', undefined], ['a', 49]])
    expect(JSON.stringify(p.last)).not.toContain('lat')
  })
})
describe('tabulka', () => {
  const row = (nick: string, points: number) => ({ nick, points, days: 1, home: 'PHA' as const, gear: {} })
  it('stejné body znamenají stejné pořadí', () => {
    const b = toBoard([row('C', 100), row('A', 300), row('B', 300)], 'C')
    expect(b.players.map((r) => r.rank)).toEqual([1, 1, 3])
    expect(b.mine?.rank).toBe(3)
  })
  it('týden začíná v pondělí a nikdy dřív než cesta', () => {
    expect(rangeStart('tyden', '2027-01-10')).toBe('2027-01-04')
    expect(rangeStart('tyden', '2027-01-11')).toBe('2027-01-11')
    expect(rangeStart('mesic', START_DATE)).toBe(START_DATE)
  })
})
describe('obchod', () => {
  it('má jedinečné věci, platné ceny i sezony a v každém měsíci je co kupovat', () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length)
    for (const i of ITEMS) { expect(SLOTS).toContain(i.slot); expect(i.price).toBeGreaterThan(0); expect(i.months?.every((m) => m >= 1 && m <= 12) ?? true).toBe(true) }
    for (let m = 1; m <= 12; m++) for (const s of SLOTS) expect(ITEMS.some((i) => i.slot === s && onSale(i, `2027-${String(m).padStart(2, '0')}-01`))).toBe(true)
  })
  it('neoblékne cizí věc', () => {
    expect(cleanGear({ hlava: 'koruna', krk: 'satek', zada: 'satek' }, ['satek'])).toEqual({ krk: 'satek' })
    expect(cleanGear('x', ['satek'])).toEqual({})
  })
  it('dárek od fanoušků má první den každý na sobě, potom je v prodeji', () => {
    const gift: Item = { id: 'darek', slot: 'zada', name: 'Dárek', price: 300, note: '', gift: '2027-01-03' }, items = [...ITEMS, gift], own = { zada: 'kytara', hlava: 'helma' }
    expect(withGift(own, '2027-01-02', items)).toEqual(own)
    expect(withGift(own, '2027-01-03', items)).toEqual({ zada: 'darek', hlava: 'helma' })
    expect(withGift(own, '2027-01-04', items)).toEqual(own)
    expect(['2027-01-02', '2027-01-03', '2027-01-04'].map((d) => onSale(gift, d))).toEqual([false, false, true])
    expect(giftOf('2027-01-03', items)).toBe(gift)
    // v jeden den jen jeden dárek
    const days = ITEMS.flatMap((i) => i.gift ?? []); expect(new Set(days).size).toBe(days.length)
  })
  it('přezdívky', () => {
    expect(nickError('Děda Vrbka')).toBeNull()
    for (const n of ['a', ' Ota', '...', 'Pepík!', 'admin']) expect(nickError(n)).not.toBeNull()
  })
})
