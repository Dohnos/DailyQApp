import type { Place } from '../types.ts'

export const JHM: Place[] = [
  {
    id: 'vratenin', name: 'Vratěnín', where: 've Vratěníně', region: 'JHM', lat: 48.9041, lon: 15.5952, landmark: 'trubka',
    hello: 'Tudy jezdila císařská pošta z Vídně do Prahy. Já nesu jen pohled pro babičku.',
    advice: 'Pošli dnes někomu pohled nebo pár milých vět.',
    questions: [
      { kind: 'ab', text: 'Která země vydala první poštovní známku?', options: ['Velká Británie', 'Francie'], correct: 0,
        explain: 'Černá známka s královnou Viktorií se začala prodávat v roce 1840.' },
      { kind: 'write', text: 'Jaký hudební nástroj má naše pošta ve znaku?', answer: 'trubka', accept: ['trubku', 'poštovní trubka', 'roh', 'trumpeta'],
        explain: 'Na trubku troubil postilion, aby mu ostatní uhnuli z cesty.' },
      { kind: 'choice', text: 'Který národní park leží u Znojma?', options: ['Šumava', 'Podyjí', 'České Švýcarsko', 'Krkonoše'], correct: 1,
        explain: 'Podyjí chrání hluboké údolí Dyje. Je to náš nejmenší národní park.' },
      { kind: 'slider', text: 'Ve kterém roce se zdejší pošta stala hlavní poštovní stanicí?', min: 1600, max: 1900, answer: 1723, unit: '', full: 3, zero: 80,
        explain: 'V roce 1723. Měnili se tu koně a cestující se mohli najíst a přespat.' },
    ],
  },
  {
    id: 'uhercice-zn', name: 'Uherčice', where: 'v Uherčicích', region: 'JHM', lat: 48.9132, lon: 15.6304, landmark: 'arkady',
    hello: 'Zámek má tři nádvoří. Na druhém jsem zabloudil a na třetím potkal vlastní stopy.',
    advice: 'Dej dnes do pořádku jednu polici. Zámky se taky opravují po kouskách.',
    questions: [
      { kind: 'ab', text: 'Ve které zemi stojí pohádkový zámek Neuschwanstein?', options: ['V Rakousku', 'V Německu'], correct: 1,
        explain: 'Stojí v Bavorsku a nechal ho postavit král Ludvík II.' },
      { kind: 'write', text: 'Na kterém jihočeském zámku se natáčela Pyšná princezna?', answer: 'Hluboká', accept: ['Hluboká nad Vltavou', 'na Hluboké', 'Hluboké'],
        explain: 'Bílý zámek Hluboká si v pohádce zahrál v roce 1952.' },
      { kind: 'choice', text: 'Jak se jmenuje nejznámější propast v Moravském krasu?', options: ['Macocha', 'Soos', 'Punkva', 'Býčí skála'], correct: 0,
        explain: 'Macocha je hluboká asi 138 metrů. Na jejím dně teče říčka Punkva.' },
      { kind: 'slider', text: 'Ve kterém roce se zdejší tvrz začala měnit v zámek?', min: 1400, max: 1800, answer: 1552, unit: '', full: 4, zero: 90,
        explain: 'V roce 1552. Majitel se předtím rozhlížel po palácích v Itálii.' },
    ],
  },
]
