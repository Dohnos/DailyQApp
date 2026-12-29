import type { Place } from '../shared/types.ts'
import { REGIONS } from '../shared/regions.ts'

export const WEB = 'ceskypepik.cz'
export type Scene = 'hadej' | 'cedule' | 'cesta' | 'otazka' | 'a' | 'b' | 'komentar' | 'dalsi' | 'ucet' | 'konec'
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
