import type { Place } from '../shared/types.ts'
import { REGIONS } from '../shared/regions.ts'

export const WEB = 'ceskypepik.cz'
export type Scene = 'hadej' | 'cedule' | 'cesta' | 'otazka' | 'a' | 'b' | 'komentar' | 'dalsi' | 'ucet' | 'konec'
  | 'napad' | 'vsechny' | 'pocet' | 'denne' | 'roky' | 'otazky' | 'stitek' | 'utebe' | 'odkud' | 'rok' | 'chlub' | 'kdo' | 'tlacitko' | 'karta' | 'kam' | 'vyzva' | 'prekonaji' | 'posli' | 'copak' | 'navrhy' | 'lajky' | 'vyhra'
/** Co Pepík říká (say) a co je u toho v titulku (cap). gap = ticho před větou v sekundách. */
export interface Line { scene: Scene; say: string; cap?: string; gap: number; /** Navazuje na předchozí větu, řekne se s ní jedním dechem. */ on?: true }

const cap1 = (s: string) => s.charAt(0).toLocaleUpperCase('cs') + s.slice(1)
const low1 = (s: string) => s.charAt(0).toLocaleLowerCase('cs') + s.slice(1)
/** Delší pozdrav se dělí po větách, aby se titulek vešel. */
const sentences = (s: string) => s.match(/[^.!?…]+[.!?…]+/g)?.map((x) => x.trim()) ?? [s]

/** První věta denního videa, každý den jiná. Odpovídá na ni cedule („V Lesné!“), proto se vždy ptá kde. Slovo „probudil“ sem nepatří, hlas ho čte tvrdě. */
export const HELLOS = [
  'Hádej, kde jsem dneska!',
  'Dobré ráno! Poznáš, kde jsem?',
  'Tak schválně, kde jsem dneska vstával?',
  'Nový den, nová obec! Kde asi jsem?',
  'Haló, tady Pepík! Uhodneš, kde jsem?',
  'Už jsem zase jinde! Víš kde?',
  'Sbaleno, jde se dál! Poznáš, kde jsem?',
]
/** Scénář se skládá z toho, co už je v shared/obce. Nová obec tak má video bez další práce. */
export function script(p: Place, day = 0): Line[] {
  const [ab] = p.questions, where = cap1(p.where), region = p.region === 'PHA' ? '' : ` ${REGIONS[p.region]}.`
  // vlastní jména začínají velkým písmenem jen v textu, předložky na začátku odpovědi zní lépe malé
  const [a, b] = ab.options.map((o) => o.replace(/[„“]/g, ''))
  return [
    { scene: 'hadej', gap: 0.25, say: HELLOS[day % HELLOS.length]!, cap: HELLOS[day % HELLOS.length]! },
    { scene: 'cedule', gap: 0.3, say: `${where}!${region}`, cap: `${where}!${region}` },
    ...sentences(p.hello).map((s, i): Line => ({ scene: 'cesta', gap: 0.25, say: s, cap: s, ...(i ? { on: true as const } : {}) })),
    { scene: 'otazka', gap: 0.35, say: ab.text },
    { scene: 'a', gap: 0, say: `${a},`, on: true },
    { scene: 'b', gap: 0, say: `nebo ${low1(b!)}?`, on: true },
    { scene: 'komentar', gap: 0.2, say: 'Napiš do komentáře áčko, nebo béčko!' },
    { scene: 'dalsi', gap: 0.45, say: 'Další otázky najdeš ve hře.', cap: 'Další otázky najdeš ve hře' },
    { scene: 'ucet', gap: 0.35, say: 'Registruj se, sbírej štítky, oblékej Pepíka a umisťuj se v žebříčku!' },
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

Začínám v Krásné, nejzápadnější obci republiky. Každý den jiný kraj, jedna obec a v ní pro tebe pět otázek. Potrvá mi to 17 let.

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

/** Novoroční reels, první den cesty: npm run video -- novyrok */
export const newYear = (): Line[] => [
  { scene: 'rok', gap: 0.2, say: 'Šťastný nový rok!' },
  { scene: 'cedule', gap: 0.35, say: 'Cesta začala! Jsem v Krásné, úplně na západě Česka.', cap: 'Cesta začala! Jsem v Krásné.' },
  { scene: 'otazky', gap: 0.35, say: 'Mám tu pro tebe pět otázek.', cap: '' },
  { scene: 'konec', gap: 0.8, say: 'Hraj s námi! Odkaz je v profilu.' },
]
export const NEW_YEAR_CAPTION = `Šťastný nový rok! Pepík právě vyrazil. 🥾

První zastávka je Krásná, nejzápadnější obec Česka. Čeká tě 5 otázek a první štítek na hůl.

Hraj zdarma na ${WEB}, odkaz je v profilu 👆

Kolik bodů dáš? Napiš do komentářů 👇

#ceskypepik #novyrok2027 #krasna #kviz #cestujemepocesku
`

/** Body, kterými se Pepík v reels chlubí. Každý den jiné, vždy na zlatý štítek (403–480), aby kamarád mohl mít ještě víc. */
export const brag = (day: number) => 403 + ((day * 37) % 78)
/** Body za jednotlivé otázky, které dají ten součet a ve hře opravdu můžou padnout. */
export const bragPoints = (total: number) => { const word = total > 440 ? 100 : 60, rest = total - 200 - word, guess = Math.min(100, Math.ceil(rest / 2) + 7); return [100, word, 100, guess, rest - guess] }
const ONES = ['', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset', 'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct'], TENS = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát']
/** Číslo od 400 do 499 slovy, číslice by hlas četl cizí řečí. */
export const spoken = (n: number) => { const r = n - 400; return ['čtyři sta', r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]} ${ONES[r % 10]}`].join(' ').trim() }
/** Reels o sdílení výsledku: npm run video -- sdileni. Neprozrazuje žádnou otázku ani odpověď. */
export const sharing = (day = 1): Line[] => [
  { scene: 'chlub', gap: 0.2, say: `Mám ${spoken(brag(day))} bodů!`, cap: `Mám ${brag(day)} bodů!` },
  { scene: 'kdo', gap: 0.1, say: 'Kdo dá víc?', cap: 'Kdo dá víc?' },
  { scene: 'tlacitko', gap: 0.4, say: 'Dohraj dnešní cestu a klepni na Sdílet výsledek.', cap: 'Klepni na Sdílet výsledek' },
  { scene: 'karta', gap: 0.4, say: 'Hra ti vyrobí obrázek.', cap: 'Pochlub se!' },
  { scene: 'kam', gap: 0.1, say: 'Dej ho na Instagram, na Facebook, nebo ho pošli ve zprávě.', cap: 'Pochlub se!' },
  { scene: 'vyzva', gap: 0.4, say: 'Vyzvi kamarády!', cap: 'Vyzvi kamarády!' },
  { scene: 'prekonaji', gap: 0.15, say: 'Překonají tě?', cap: 'Překonají tě?' },
  { scene: 'posli', gap: 0.4, say: 'Klepni tady na vlaštovku a pošli tohle video kamarádovi!' },
  { scene: 'konec', gap: 0.6, say: 'Hraj s námi! Český Pepík, tečka, cé zet.' },
]
export const sharingCaption = (day = 1) => `Mám ${brag(day)} bodů. Kdo dá víc? 🥇

Nově se v Českém Pepíkovi můžeš pochlubit výsledkem:
1️⃣ Dohraj dnešní cestu
2️⃣ Klepni na „Sdílet výsledek“
3️⃣ Pošli obrázek na Instagram, Facebook nebo kamarádům

Správné odpovědi na něm nejsou, takže nikomu nic neprozradíš 🤫

📩 Klepni na vlaštovku a pošli tohle video kamarádovi, který tě má překonat.
Kolik bodů máš dneska ty? Napiš do komentářů 👇
Hraj s námi 👉 ${WEB}

#ceskypepik #kviz #vyzva #cestujemepocesku #ceskarepublika
`

/** Reels s výzvou do komentářů: npm run video -- napad. Nápad s nejvíc lajky dostane další den Pepík u všech hráčů (`gift` v shared/shop.ts), potom se prodává. */
export const idea = (): Line[] => [
  { scene: 'copak', gap: 0.2, say: 'Co si mám zítra vzít na cestu?', cap: 'Co si mám zítra vzít na cestu?' },
  { scene: 'navrhy', gap: 0.35, say: 'Vymysli něco, co ve hře ještě není!', cap: 'Vymysli něco, co ve hře ještě není!' },
  { scene: 'lajky', gap: 0.35, say: 'Nápad s nejvíc lajky vyhrává.', cap: 'Nejvíc lajků vyhrává' },
  { scene: 'vyhra', gap: 0.45, say: 'Zítra to ve hře dostanou všichni!', cap: 'Zítra to ve hře dostanou všichni!' },
  { scene: 'konec', gap: 0.35, say: 'Tak co to bude? Piš nápady!' },
]
export const IDEA_CAPTION = `Co si má Pepík zítra vzít na cestu? 🎒

1️⃣ Vymysli něco, co ve hře ještě není, a napiš to do komentáře
2️⃣ Lajkni ten, který se ti líbí
3️⃣ Nejvíc lajků dnes ve 20:00 vyhrává

🎁 Vítěznou věc dostane zítra Pepík u všech hráčů zdarma. Potom ji najdeš v obchodě ve hře za groše.

Fantazii se meze nekladou, stačí, když se to dá nakreslit a nikoho to neurazí 😄

Tak co to bude? 👇
Hraj s námi 👉 ${WEB}

#ceskypepik #kviz #vyzva #cestujemepocesku #ceskarepublika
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

Další otázky najdeš ve hře. Registruj se, sbírej štítky, oblékej Pepíka a umisťuj se v žebříčku.
Hraj s námi 👉 ${WEB}

#ceskypepik #${tag(p.name)} #${tag(REGIONS[p.region])} #cestujemepocesku #kviz #vylety
`
}
