import type { Place } from '../shared/types.ts'
import { REGIONS } from '../shared/regions.ts'

export const WEB = 'ceskypepik.cz'
export type Scene = 'hadej' | 'cedule' | 'cesta' | 'otazka' | 'a' | 'b' | 'komentar' | 'dalsi' | 'ucet' | 'konec'
  | 'napad' | 'vsechny' | 'pocet' | 'denne' | 'roky' | 'otazky' | 'stitek' | 'utebe' | 'odkud' | 'odpocet' | 'rok'
/** Co Pepík říká (say) a co je u toho v titulku (cap). gap = ticho před větou v sekundách. */
export interface Line { scene: Scene; say: string; cap?: string; gap: number }

const cap1 = (s: string) => s.charAt(0).toLocaleUpperCase('cs') + s.slice(1)
const low1 = (s: string) => s.charAt(0).toLocaleLowerCase('cs') + s.slice(1)
/** Delší pozdrav se dělí po větách, aby se titulek vešel. */
const sentences = (s: string) => s.match(/[^.!?…]+[.!?…]+/g)?.map((x) => x.trim()) ?? [s]

/** Scénář se skládá z toho, co už je v shared/places.ts. Nová obec tak má video bez další práce. */
export function script(p: Place): Line[] {
  const [ab] = p.questions, where = cap1(p.where), region = p.region === 'PHA' ? '' : ` ${REGIONS[p.region]}.`
  // vlastní jména začínají velkým písmenem jen v textu, předložky na začátku odpovědi zní lépe malé
  const [a, b] = ab.options.map((o) => o.replace(/[„“]/g, ''))
  return [
    { scene: 'hadej', gap: 0.25, say: 'Hádej, kde jsem se dneska probudil?', cap: 'Hádej, kde jsem se dneska probudil?' },
    { scene: 'cedule', gap: 0.3, say: `${where}!${region}`, cap: `${where}!${region}` },
    ...sentences(p.hello).map((s, i): Line => ({ scene: 'cesta', gap: i ? 0.08 : 0.25, say: s, cap: s })),
    { scene: 'otazka', gap: 0.35, say: ab.text },
    { scene: 'a', gap: 0.1, say: `${a},` },
    { scene: 'b', gap: 0.02, say: `nebo ${low1(b!)}?` },
    { scene: 'komentar', gap: 0.2, say: 'Napiš do komentáře áčko, nebo béčko!' },
    { scene: 'dalsi', gap: 0.45, say: 'Další otázky najdeš ve hře.', cap: 'Další otázky najdeš ve hře' },
    { scene: 'ucet', gap: 0.35, say: 'Zaregistruj se, sbírej štítky a ukaž se v žebříčku.' },
    { scene: 'konec', gap: 0.4, say: 'Hraj s námi! Český Pepík, tečka, cé zet.' },
  ]
}

/** Upoutávka na celou cestu: npm run video -- start. Adresu neříká, odkaz je v profilu. */
export const trailer = (): Line[] => [
  { scene: 'napad', gap: 0.2, say: 'Projdu pěšky celé Česko.', cap: 'Projdu pěšky celé Česko.' },
  { scene: 'vsechny', gap: 0.15, say: 'Obec po obci. Úplně všechny!', cap: 'Obec po obci. Úplně všechny!' },
  { scene: 'pocet', gap: 0.35, say: 'Je jich šest tisíc dvě stě padesát osm.' },
  { scene: 'denne', gap: 0.35, say: 'Každý den dojdu do jedné.' },
  { scene: 'roky', gap: 0.15, say: 'Potrvá mi to sedmnáct let.' },
  { scene: 'otazky', gap: 0.4, say: 'V každé obci pro tebe mám pět otázek.', cap: '' },
  { scene: 'stitek', gap: 0.3, say: 'A za odpovědi dostaneš štítek na hůl.' },
  { scene: 'utebe', gap: 0.4, say: 'Jednou dojdu i k tobě!', cap: 'Jednou dojdu i k tobě!' },
  { scene: 'odkud', gap: 0.15, say: 'Napiš mi, odkud jsi.' },
  { scene: 'konec', gap: 0.45, say: 'Vyrážím prvního ledna. Hraj s námi! Odkaz najdeš v profilu.' },
]
export const TRAILER_CAPTION = `Projdu pěšky celé Česko. Obec po obci, všech 6 258. 🥾

Začínám v Krásné, nejzápadnější obci republiky. Skončím v Bukovci, úplně na východě. Každý den jedna obec a v ní pro tebe pět otázek. Potrvá mi to 17 let.

Vyrážím 1. 1. 2027. Hra je zdarma, odkaz najdeš v profilu.

Jednou dojdu i k tobě. Odkud jsi? Napiš do komentářů 👇

#ceskypepik #cestujemepocesku #ceskarepublika #kviz #vylety
`

/** Story na představení hry: npm run video -- story. Na konci nechává místo na nálepku s odkazem. */
export const story = (): Line[] => [
  { scene: 'napad', gap: 0.2, say: 'Ahoj! Já jsem Pepík a jdu pěšky přes celé Česko.', cap: 'Jsem Pepík a jdu pěšky přes celé Česko' },
  { scene: 'otazky', gap: 0.35, say: 'Každý den jiná obec a pět otázek.', cap: '' },
  { scene: 'stitek', gap: 0.3, say: 'Za odpovědi sbíráš štítky na hůl.' },
  { scene: 'ucet', gap: 0.35, say: 'Zaregistruj se, stačí přezdívka a heslo.' },
  { scene: 'konec', gap: 0.4, say: 'Pojď se mnou! Český Pepík, tečka, cé zet.' },
]
export const STORY_NOTE = `Story na představení hry

1. Přidej nálepku Odkaz: https://${WEB}
   Text nálepky: Hrát s Pepíkem
2. Polož ji dole do volného místa pod šipku, objeví se v posledních vteřinách.
3. Ulož story do výběru „Jak hrát“, ať ji najdou i noví sledující.
`

/** Silvestrovské reels ke startu, bez odpočtu, aby platilo kdykoliv: npm run video -- silvestr */
export const newYear = (): Line[] => [
  { scene: 'odpocet', gap: 0.2, say: 'Startujeme prvního ledna, hned po půlnoci!' },
  { scene: 'rok', gap: 0.3, say: 'Ať žije rok dva tisíce dvacet sedm!' },
  { scene: 'denne', gap: 0.35, say: 'Každý den jiná obec a pět otázek.', cap: 'Každý den jiná obec a 5 otázek' },
  { scene: 'konec', gap: 0.35, say: 'Hraj s námi! Odkaz je v profilu a v popisku.' },
]
export const NEW_YEAR_CAPTION = `Nový rok, nová cesta! 🎆

Pepík vyráží 1. 1. 2027 hned po půlnoci a jde pěšky přes celé Česko. Každý den jiná obec, 5 otázek a štítek na hůl.

Hraj s námi 👉 ${WEB} (odkaz je i v profilu)

Šťastný nový rok! 🥂 S kým půjdeš? Označ ho 👇

#ceskypepik #silvestr #novyrok #novyrok2027 #kviz #cestujemepocesku
`

const tag = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '')
/** Text pod příspěvek na Instagram. */
export function caption(p: Place): string {
  const [ab] = p.questions, region = p.region === 'PHA' ? '' : ` (${REGIONS[p.region]})`
  return `Pepík se dneska probudil ${p.where}${region} 🥾

${ab.text}
🅰️ ${ab.options[0]}
🅱️ ${ab.options[1]}
Piš do komentářů 👇

Další otázky najdeš ve hře. Zaregistruj se, sbírej štítky na hůl a ukaž se v žebříčku.
Hraj s námi 👉 ${WEB}

#ceskypepik #${tag(p.name)} #${tag(REGIONS[p.region])} #cestujemepocesku #kviz #vylety
`
}
