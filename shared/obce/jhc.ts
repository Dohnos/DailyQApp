import type { Place } from '../types.ts'

export const JHC: Place[] = [
  {
    id: 'kvilda', name: 'Kvilda', where: 'na Kvildě', region: 'JHC', lat: 49.0192, lon: 13.5793, landmark: 'teplomer',
    hello: 'Výš už u nás žádná obec není. Čepici si dneska nesundám ani u polívky.',
    advice: 'Teple se obleč a buď dnes aspoň chvíli venku.',
    questions: [
      { kind: 'ab', text: 'Kde na Zemi bývá větší zima?', options: ['Na severním pólu', 'Na jižním pólu'], correct: 1,
        explain: 'Jižní pól leží na pevnině pod silnou vrstvou ledu, skoro tři kilometry nad mořem.' },
      { kind: 'write', text: 'Která řeka pramení na Šumavě nedaleko Kvildy?', answer: 'Vltava', accept: ['Teplá Vltava', 'řeka Vltava', 'Vltavu'],
        explain: 'Od pramene k soutoku s Labem má Vltava 430 kilometrů. Je to naše nejdelší řeka.' },
      { kind: 'choice', text: 'Které město v kraji má na náměstí Samsonovu kašnu?', options: ['Tábor', 'Písek', 'Třeboň', 'České Budějovice'], correct: 3,
        explain: 'Samsonova kašna stojí uprostřed čtvercového náměstí už od 18. století.' },
      { kind: 'slider', text: 'V jaké nadmořské výšce leží Kvilda?', min: 700, max: 1300, answer: 1065, unit: 'm', full: 10, zero: 200,
        explain: 'V 1065 metrech. U nedaleké Jezerní slati naměřili v lednu 1987 přes 41 stupňů pod nulou.' },
    ],
  },
  {
    id: 'novehute', name: 'Nové Hutě', where: 'v Nových Hutích', region: 'JHC', lat: 49.0387, lon: 13.6457, landmark: 'sklo',
    hello: 'Sklárna tu už dávno nestojí. Ale sklenku horkého čaje bych si dal hned.',
    advice: 'Najdi doma nejstarší hrnek a vypij si z něj čaj.',
    questions: [
      { kind: 'ab', text: 'Z čeho se taví sklo?', options: ['Z písku', 'Z jílu'], correct: 0,
        explain: 'Hlavní surovinou je čistý sklářský písek. V peci bývá kolem 1500 stupňů.' },
      { kind: 'write', text: 'Který národní park je v Česku největší?', answer: 'Šumava', accept: ['Národní park Šumava', 'NP Šumava', 'Šumavský'],
        explain: 'Národní park Šumava vznikl v roce 1991. Krkonošský park je starší, ale menší.' },
      { kind: 'choice', text: 'Které město v kraji má v zámecké zahradě otáčivé hlediště?', options: ['Jindřichův Hradec', 'Český Krumlov', 'Hluboká nad Vltavou', 'Třeboň'], correct: 1,
        explain: 'Diváci se v Českém Krumlově otáčejí za herci od roku 1958. Staré město patří na seznam UNESCO.' },
      { kind: 'slider', text: 'Ve kterém roce se tu začal stavět kostel Srdce Ježíšova?', min: 1750, max: 1950, answer: 1894, unit: '', full: 2, zero: 60,
        explain: 'V roce 1894. Je to druhý nejvýš položený kostel v Česku.' },
    ],
  },
  {
    id: 'borovalada', name: 'Borová Lada', where: 'v Borových Ladech', region: 'JHC', lat: 48.9899, lon: 13.6598, landmark: 'sova',
    hello: 'Soví voliéry otevřou až v květnu. Tak jsem zahoukal přes plot a něco zahoukalo zpátky.',
    advice: 'Zhasni dnes o půl hodiny dřív a pořádně se vyspi.',
    questions: [
      { kind: 'ab', text: 'O kolik dokáže sova otočit hlavu?', options: ['O celých 360 stupňů', 'Asi o 270 stupňů'], correct: 1,
        explain: 'Sova neumí hýbat očima, a tak otáčí celou hlavou. Jednou dokola to ale nezvládne.' },
      { kind: 'write', text: 'Jak se na Šumavě říká rašeliništi?', answer: 'slať', accept: ['slatě', 'slatím', 'slatina'],
        explain: 'Třeba Jezerní slať nebo Chalupská slať. Rašeliny v nich přibývá jen asi milimetr za rok.' },
      { kind: 'choice', text: 'Který rybník je v Česku největší?', options: ['Svět', 'Bezdrev', 'Rožmberk', 'Horusický rybník'], correct: 2,
        explain: 'Rožmberk u Třeboně postavil na konci 16. století Jakub Krčín.' },
      { kind: 'slider', text: 'Do kterého roku se Borová Lada jmenovala Nový Svět?', min: 1850, max: 2000, answer: 1971, unit: '', full: 2, zero: 50,
        explain: 'Do roku 1971. Kousek za vsí je slať s jezírkem, na kterém plavou ostrůvky.' },
    ],
  },
]
