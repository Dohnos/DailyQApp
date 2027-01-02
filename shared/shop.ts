/** Kam se věc obléká. Od každého druhu má Pepík na sobě nejvýš jednu. */
export const SLOTS = ['hlava', 'kosile', 'krk', 'zada', 'hul', 'partak'] as const
export type Slot = (typeof SLOTS)[number]
export type Gear = Partial<Record<Slot, string>>
export const SLOT_NAME: Record<Slot, string> = { hlava: 'Hlava', kosile: 'Košile', krk: 'Krk', zada: 'Záda', hul: 'Hůl', partak: 'Parťák' }

export interface Item {
  id: string; slot: Slot; name: string; price: number; note: string
  /** Měsíce, kdy je věc v prodeji. Bez nich celý rok. Koupená věc zůstává napořád. */
  months?: number[]
  /** Nápad fanoušků: herní den (RRRR-MM-DD), kdy ho má Pepík na sobě u všech zdarma. Do té doby o něm obchod mlčí, druhý den se začne prodávat. */
  gift?: string
}

/** Ceny: za poctivě odehraný týden je zhruba 450 grošů, za rok kolem 25 000. */
export const ITEMS: Item[] = [
  { id: 'ksiltovka', slot: 'hlava', name: 'Kšiltovka', price: 90, note: 'Do deště i na slunce.' },
  { id: 'helma', slot: 'hlava', name: 'Cyklohelma', price: 260, note: 'Pepík žádné kolo nemá. Zatím.' },
  { id: 'slamak', slot: 'hlava', name: 'Slaměný klobouk', price: 320, note: 'Na žně a k rybníku.', months: [5, 6, 7, 8] },
  { id: 'muchomurka', slot: 'hlava', name: 'Muchomůrka', price: 650, note: 'Nejíst, jen nosit.', months: [8, 9, 10, 11] },
  { id: 'cylindr', slot: 'hlava', name: 'Cylindr', price: 1400, note: 'Pro zámecké pány a kominíky.' },
  { id: 'koruna', slot: 'hlava', name: 'Královská koruna', price: 6000, note: 'Na celý rok šetření.' },

  { id: 'modra', slot: 'kosile', name: 'Modrá kostka', price: 120, note: 'Stejná, jen modrá.' },
  { id: 'zelena', slot: 'kosile', name: 'Zelená kostka', price: 120, note: 'V lese ho neuvidíš.' },
  { id: 'namornik', slot: 'kosile', name: 'Vodácké tričko', price: 380, note: 'Ahoj!', months: [4, 5, 6, 7, 8, 9] },
  { id: 'dres', slot: 'kosile', name: 'Reprezentační dres', price: 900, note: 'Kdo neskáče, není Čech.' },
  { id: 'kroj', slot: 'kosile', name: 'Vyšívaný kroj', price: 2600, note: 'Od babičky ze Slovácka.' },

  { id: 'satek', slot: 'krk', name: 'Trampský šátek', price: 70, note: 'První výbava každého tuláka.' },
  { id: 'motylek', slot: 'krk', name: 'Motýlek', price: 210, note: 'Do divadla i do hospody.' },
  { id: 'dalekohled', slot: 'krk', name: 'Dalekohled', price: 480, note: 'Ze Sněžky je vidět až domů.' },
  { id: 'fotak', slot: 'krk', name: 'Foťák na film', price: 850, note: 'Šestatřicet snímků a dost.' },

  { id: 'cerveny', slot: 'zada', name: 'Červený batoh', price: 160, note: 'Aby byl v kopcích vidět.' },
  { id: 'nuse', slot: 'zada', name: 'Proutěná nůše', price: 550, note: 'Vejde se do ní půl sadu.' },
  { id: 'kytara', slot: 'zada', name: 'Kytara', price: 1700, note: 'Umí tři akordy. Stačí to.' },
  { id: 'krosna', slot: 'zada', name: 'Velká krosna', price: 2200, note: 'Stan, ešus a dvoje ponožky.' },

  { id: 'bila', slot: 'hul', name: 'Březová hůl', price: 180, note: 'Oloupaná kudlou u ohně.' },
  { id: 'destnik', slot: 'hul', name: 'Deštník', price: 360, note: 'Hůl, která prší.', months: [3, 4, 10, 11] },
  { id: 'valaska', slot: 'hul', name: 'Valaška', price: 1200, note: 'Z Beskyd, ručně vyřezávaná.' },
  { id: 'zlata', slot: 'hul', name: 'Zlatá hůl', price: 4500, note: 'Trochu těžká, ale ta krása.' },

  { id: 'jezek', slot: 'partak', name: 'Ježek', price: 500, note: 'Jde pomalu, ale jde.', months: [9, 10, 11] },
  { id: 'kapr', slot: 'partak', name: 'Kapr v kbelíku', price: 450, note: 'Zachráněný z vánoční kádě.', months: [12, 1] },
  { id: 'husa', slot: 'partak', name: 'Husa', price: 950, note: 'Hlídá líp než pes.' },
  { id: 'kocka', slot: 'partak', name: 'Mourek', price: 1500, note: 'Přidal se sám. Kočky to tak dělají.' },
  { id: 'jezevcik', slot: 'partak', name: 'Jezevčík', price: 1900, note: 'Krátké nohy, velké srdce.' },
]
const byId = new Map(ITEMS.map((i) => [i.id, i]))
export const itemById = (id: string) => byId.get(id)
export const onSale = (i: Item, date: string) => (!i.gift || date > i.gift) && (!i.months || i.months.includes(+date.slice(5, 7)))
/** Dnešní dárek, který má Pepík na sobě u všech. */
export const giftOf = (date: string, items = ITEMS) => items.find((i) => i.gift === date)
/** Co má Pepík na sobě na obrázku. Uložené oblečení se nemění, zítra se vrátí. */
export const withGift = (gear: Gear, date: string, items = ITEMS): Gear => { const g = giftOf(date, items); return g ? { ...gear, [g.slot]: g.id } : gear }

/** Nechá jen věci, které hráč opravdu má a které do daného místa patří. */
export function cleanGear(gear: unknown, owned: Iterable<string>): Gear {
  const have = new Set(owned), out: Gear = {}
  if (gear && typeof gear === 'object') for (const s of SLOTS) {
    const id = (gear as Record<string, unknown>)[s]
    if (typeof id === 'string' && have.has(id) && byId.get(id)?.slot === s) out[s] = id
  }
  return out
}
