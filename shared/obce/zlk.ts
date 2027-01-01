import type { Place } from '../types.ts'

export const ZLK: Place[] = [
  {
    id: 'korycany', name: 'Koryčany', where: 'v Koryčanech', region: 'ZLK', lat: 49.1087, lon: 17.1645, landmark: 'zidle',
    hello: 'Celý den na nohách a konečně židle! Ohýbat dřevo tu uměli jako málokdo.',
    advice: 'Sedni si dnes na deset minut a nedělej vůbec nic.',
    questions: [
      { kind: 'ab', text: 'Čím se dřevo změkčí, aby šlo ohnout?', options: ['Horkou párou', 'Ledovou vodou'], correct: 0,
        explain: 'Napařené dřevo jde ohnout do formy. Když v ní vyschne, nový tvar si podrží.' },
      { kind: 'write', text: 'Který strom je národním stromem Čechů?', answer: 'lípa', accept: ['lípu', 'lípa srdčitá', 'lipka'],
        explain: 'Lípu za svůj strom vybral Slovanský sjezd v roce 1848.' },
      { kind: 'choice', text: 'Kdo proslavil Zlín výrobou bot?', options: ['Emil Kolben', 'Tomáš Baťa', 'Václav Klement', 'František Křižík'], correct: 1,
        explain: 'Tomáš Baťa založil firmu se sourozenci v roce 1894. Začínali ve třech.' },
      { kind: 'slider', text: 'Kolik lidí nejvíc pracovalo ve zdejší továrně na ohýbaný nábytek?', min: 100, max: 5000, answer: 1500, unit: '', full: 100, zero: 1500,
        explain: 'Až patnáct set. Továrnu tu v roce 1856 založil Michael Thonet, otec slavných židlí.' },
    ],
  },
  {
    id: 'strilky', name: 'Střílky', where: 've Střílkách', region: 'ZLK', lat: 49.1401, lon: 17.2146, landmark: 'sochy',
    hello: 'Na starém hřbitově stojí samé kamenné sochy. Sundal jsem čepici a šel po špičkách.',
    advice: 'Vzpomeň si dnes na někoho, kdo ti chybí. Třeba nad starými fotkami.',
    questions: [
      { kind: 'ab', text: 'Kdo daroval Americe Sochu Svobody?', options: ['Francie', 'Británie'], correct: 0,
        explain: 'Přišla po částech lodí přes oceán. V New Yorku stojí od roku 1886.' },
      { kind: 'write', text: 'Kdo vytvořil sochu svatého Václava na Václavském náměstí?', answer: 'Myslbek', accept: ['Josef Václav Myslbek', 'J. V. Myslbek', 'Myslbeka'],
        explain: 'Josef Václav Myslbek na ní pracoval mnoho let. Na náměstí stojí od roku 1912.' },
      { kind: 'choice', text: 'Ve kterých lázních v kraji stavěl architekt Dušan Jurkovič?', options: ['Jeseník', 'Lázně Kynžvart', 'Luhačovice', 'Třeboň'], correct: 2,
        explain: 'Jeho domy v Luhačovicích vypadají jako z pohádky. Pije se tu třeba Vincentka.' },
      { kind: 'slider', text: 'Ve kterém roce byl hotový zdejší barokní hřbitov?', min: 1500, max: 1850, answer: 1743, unit: '', full: 5, zero: 90,
        explain: 'V roce 1743 po třinácti letech práce. Sochy pro něj tesal Gottfried Fritsch.' },
    ],
  },
]
