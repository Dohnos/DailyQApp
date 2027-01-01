import type { Place } from '../types.ts'

export const MSK: Place[] = [
  {
    id: 'tvrdkov', name: 'Tvrdkov', where: 'v Tvrdkově', region: 'MSK', lat: 49.8955, lon: 17.1781, landmark: 'krizovacesta',
    hello: 'Na kopec vedou kamenné sochy. U každé si odpočinu a dělám, že obdivuju umění.',
    advice: 'Jdi dnes pomaleji než obvykle a všímej si maličkostí.',
    questions: [
      { kind: 'ab', text: 'Z čeho vytesal Michelangelo sochu Davida?', options: ['Z pískovce', 'Z mramoru'], correct: 1,
        explain: 'Z jediného kusu mramoru. David stojí ve Florencii a měří přes pět metrů.' },
      { kind: 'write', text: 'Jak se jmenuje nejvyšší hora Moravy?', answer: 'Praděd', accept: ['Praděda', 'hora Praděd'],
        explain: 'Praděd v Jeseníkách měří 1491 metrů. Na vrcholu má vysílač s rozhlednou.' },
      { kind: 'choice', text: 'Kde v kraji se vyrábějí auta Hyundai?', options: ['Nošovice', 'Kopřivnice', 'Opava', 'Krnov'], correct: 0,
        explain: 'Automobilka v Nošovicích jede od roku 2008. V Kopřivnici se vyrábějí náklaďáky Tatra.' },
      { kind: 'slider', text: 'Kolik sousoší má křížová cesta v Rudě, která patří k Tvrdkovu?', min: 3, max: 40, answer: 14, unit: '', full: 1, zero: 12,
        explain: 'Čtrnáct, tolik zastavení křížové cesty obvykle mívají. Tahle vede na Křížový vrch.' },
    ],
  },
  {
    id: 'hornimesto', name: 'Horní Město', where: 'v Horním Městě', region: 'MSK', lat: 49.9084, lon: 17.2111, landmark: 'stola',
    hello: 'Kopalo se tu stříbro. Já našel jen starý knoflík, ale beru ho taky.',
    advice: 'Prohlédni dnes kapsy starých kabátů. Třeba v nich něco najdeš.',
    questions: [
      { kind: 'ab', text: 'Který kov vede nejlíp elektřinu?', options: ['Zlato', 'Stříbro'], correct: 1,
        explain: 'Stříbro je ze všech kovů nejlepší vodič. Hned za ním je měď.' },
      { kind: 'write', text: 'Podle které mince z Jáchymova dostal jméno dolar?', answer: 'tolar', accept: ['tolary', 'tolaru', 'jáchymovský tolar'],
        explain: 'Tolary se v Jáchymově razily z místního stříbra od 16. století.' },
      { kind: 'choice', text: 'Který slavný běžec se narodil v Kopřivnici?', options: ['Roman Šebrle', 'Emil Zátopek', 'Pavel Maslák', 'Jakub Holuša'], correct: 1,
        explain: 'Emil Zátopek vyhrál v roce 1952 v Helsinkách během osmi dnů tři zlaté medaile.' },
      { kind: 'slider', text: 'Ve kterém roce tu za císaře Rudolfa II. vzniklo horní město?', min: 1250, max: 1750, answer: 1580, unit: '', full: 4, zero: 110,
        explain: 'V roce 1580. Doly na stříbro tu ale byly už na začátku 15. století.' },
    ],
  },
]
