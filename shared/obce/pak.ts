import type { Place } from '../types.ts'

export const PAK: Place[] = [
  {
    id: 'kojice', name: 'Kojice', where: 'v Kojicích', region: 'PAK', lat: 50.043, lon: 15.3866, landmark: 'vuz',
    hello: 'Vedla tudy stará Solná stezka. Sůl jsem nenašel, ale na vajíčko by se hodila.',
    advice: 'Uvař si dnes něco dobrého. Ochutnej, než to osolíš.',
    questions: [
      { kind: 'ab', text: 'Které moře je slanější?', options: ['Baltské', 'Středozemní'], correct: 1,
        explain: 'Do Baltu teče hodně řek a málo vody se odpaří. Středozemní moře je asi pětkrát slanější.' },
      { kind: 'write', text: 'Která řeka teče z Krkonoš přes Pardubice až do Německa?', answer: 'Labe', accept: ['řeka Labe', 'Labem'],
        explain: 'Labe od nás odtéká u Hřenska a do moře se vlévá za Hamburkem.' },
      { kind: 'choice', text: 'Kterou cukrovinkou jsou známé Pardubice?', options: ['Oplatkami', 'Trubičkami', 'Perníkem', 'Marcipánem'], correct: 2,
        explain: 'Pardubický perník má chráněné jméno v celé Evropské unii. U Kunětické hory má i muzeum.' },
      { kind: 'slider', text: 'Ve kterém roce se do Kojic zavedla elektřina?', min: 1890, max: 1990, answer: 1921, unit: '', full: 1, zero: 35,
        explain: 'V roce 1921. Obecní rada se pro ni rozhodla o dva roky dřív.' },
    ],
  },
  {
    id: 'chrcice', name: 'Labské Chrčice', where: 'v Labských Chrčicích', region: 'PAK', lat: 50.0514, lon: 15.4102, landmark: 'kunka',
    hello: 'V mokřadech tu žije kuňka ohnivá. Teď v zimě spí, tak mluvím radši potichu.',
    advice: 'Ztlum dnes na chvíli všechno kolem a poslouchej, co zůstane.',
    questions: [
      { kind: 'ab', text: 'Jak žába pije?', options: ['Jazykem', 'Kůží'], correct: 1,
        explain: 'Žába vodu nepolyká. Nasává ji kůží, hlavně na břiše.' },
      { kind: 'write', text: 'Jak pokračuje naše hymna? Kde domov…', answer: 'můj', accept: ['moje', 'domov můj', 'kde domov můj'],
        explain: 'Píseň zazněla poprvé v roce 1834 v divadle. Hudbu složil František Škroup.' },
      { kind: 'choice', text: 'Který kůň se chová v nedalekých Kladrubech nad Labem?', options: ['Starokladrubský', 'Huculský', 'Arabský', 'Shetlandský pony'], correct: 0,
        explain: 'Tito koně tahali kočáry císařů. Hřebčín i s okolím je od roku 2019 na seznamu UNESCO.' },
      { kind: 'slider', text: 'Ze kterého roku je první písemná zmínka o Chrčicích?', min: 1250, max: 1750, answer: 1436, unit: '', full: 5, zero: 110,
        explain: 'Z roku 1436. Kousek za vsí jsou i písečné duny, zbytek dávných dob.' },
    ],
  },
]
