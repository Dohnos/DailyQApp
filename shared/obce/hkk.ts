import type { Place } from '../types.ts'

export const HKK: Place[] = [
  {
    id: 'rokytnany', name: 'Rokytňany', where: 'v Rokytňanech', region: 'HKK', lat: 50.3776, lon: 15.128, landmark: 'poklad',
    hello: 'Našly se tu staré denáry a groše. Tak jdu pomalu a koukám hlavně pod nohy.',
    advice: 'Dej si dnes stranou pár korun. Za rok z nich může být výlet.',
    questions: [
      { kind: 'ab', text: 'Kde vznikly první papírové peníze?', options: ['V Číně', 'V Anglii'], correct: 0,
        explain: 'V Číně se bankovkami platilo už před tisícem let. Evropa na ně čekala až do 17. století.' },
      { kind: 'write', text: 'Který panovník je na naší stokoruně?', answer: 'Karel IV.', accept: ['Karel čtvrtý', 'Karel 4', 'Karel', 'Karla IV.'],
        explain: 'Karel IV. Na druhé straně bankovky je pečeť jeho univerzity.' },
      { kind: 'choice', text: 'U kterého města v kraji bydlel loupežník Rumcajs?', options: ['Náchod', 'Trutnov', 'Nový Bydžov', 'Jičín'], correct: 3,
        explain: 'Rumcajs žil v lese Řáholci u Jičína. Vymyslel ho spisovatel Václav Čtvrtek.' },
      { kind: 'slider', text: 'V jaké nadmořské výšce leží Rokytňany?', min: 100, max: 600, answer: 248, unit: 'm', full: 10, zero: 150,
        explain: 'Je to 248 metrů. Jméno má obec po rokytě, tedy po vrbě.' },
    ],
  },
  {
    id: 'bacalky', name: 'Bačalky', where: 'v Bačalkách', region: 'HKK', lat: 50.3849, lon: 15.1534, landmark: 'ovce',
    hello: 'Bačové tu prý kdysi lkali nad chudou půdou. Ovce vypadají docela spokojeně.',
    advice: 'Usni dnes bez telefonu. Ovečky počítat můžeš.',
    questions: [
      { kind: 'ab', text: 'Kde žije víc ovcí než lidí?', options: ['V Itálii', 'Na Novém Zélandu'], correct: 1,
        explain: 'Na jednoho Novozélanďana připadají víc než čtyři ovce. Kdysi jich bylo i přes dvacet.' },
      { kind: 'write', text: 'Jak se jmenuje druhý z kutilů? Pat a…', answer: 'Mat', accept: ['a Mat', 'Pat a Mat'],
        explain: 'Pat a Mat poprvé něco opravovali v roce 1976. A je to!' },
      { kind: 'choice', text: 'Ve kterém městě se potkávají Labe a Orlice?', options: ['Hradec Králové', 'Jaroměř', 'Náchod', 'Trutnov'], correct: 0,
        explain: 'Hradec Králové leží přímo na soutoku. Kdysi patřil českým královnám.' },
      { kind: 'slider', text: 'Ze kterého roku jsou Bačalky poprvé zapsané?', min: 1200, max: 1700, answer: 1371, unit: '', full: 5, zero: 130,
        explain: 'Z roku 1371. Vesnice má málo lidí, ale je dlouhá přes dva kilometry.' },
    ],
  },
]
