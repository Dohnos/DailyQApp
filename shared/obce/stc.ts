import type { Place } from '../types.ts'

export const STC: Place[] = [
  {
    id: 'krty', name: 'Krty', where: 'v Krtech', region: 'STC', lat: 50.092, lon: 13.4319, landmark: 'krtek',
    hello: 'Obec se jmenuje Krty. Zaklepal jsem na první krtinec a čekám, kdo vyleze.',
    advice: 'Ukliď dnes jednu zásuvku. Hned se ti bude líp hledat.',
    questions: [
      { kind: 'ab', text: 'Kdo prospí celou zimu?', options: ['Krtek', 'Ježek'], correct: 1,
        explain: 'Ježek spí až do jara. Krtek si jen vyhrabe chodby hlouběji, kam mráz nedosáhne.' },
      { kind: 'write', text: 'Na kterou horu podle pověsti vystoupil praotec Čech?', answer: 'Říp', accept: ['na Říp', 'hora Říp', 'Řípu'],
        explain: 'Na vrcholu Řípu stojí románská rotunda svatého Jiří.' },
      { kind: 'choice', text: 'Ve kterém městě v kraji se razily pražské groše?', options: ['Kutná Hora', 'Beroun', 'Mělník', 'Kolín'], correct: 0,
        explain: 'V Kutné Hoře se razily od roku 1300. Mincovna byla ve Vlašském dvoře.' },
      { kind: 'slider', text: 'Ze kterého roku je první písemná zmínka o Krtech?', min: 1100, max: 1600, answer: 1227, unit: '', full: 5, zero: 130,
        explain: 'Z roku 1227. Jméno má obec po člověku, kterému se říkalo Krt.' },
    ],
  },
  {
    id: 'jesenice-ra', name: 'Jesenice', where: 'v Jesenici', region: 'STC', lat: 50.0985, lon: 13.4718, landmark: 'viklan',
    hello: 'Opřel jsem se do viklanu a ani se nehnul. Prý se nekýve už pěkných pár let.',
    advice: 'Nech dnes jednu věc plavat. Se vším hnout nemusíš.',
    questions: [
      { kind: 'ab', text: 'Kde stojí Stonehenge?', options: ['V Irsku', 'V Anglii'], correct: 1,
        explain: 'Kamenný kruh je na jihu Anglie víc než čtyři tisíce let. K čemu sloužil, přesně nevíme.' },
      { kind: 'write', text: 'Která rostlina se pěstuje kolem Žatce a patří do piva?', answer: 'chmel', accept: ['chmele', 'žatecký chmel'],
        explain: 'Krajina žateckého chmele je od roku 2023 na seznamu UNESCO.' },
      { kind: 'choice', text: 'Ve kterém městě v kraji se vyrábějí auta Škoda?', options: ['Kladno', 'Příbram', 'Mladá Boleslav', 'Benešov'], correct: 2,
        explain: 'Firmu tam v roce 1895 založili pánové Laurin a Klement. Začínali s jízdními koly.' },
      { kind: 'slider', text: 'Kolik hektarů má Velký rybník u Jesenice?', min: 5, max: 150, answer: 45, unit: 'ha', full: 3, zero: 40,
        explain: 'Má 45 hektarů, asi jako šedesát fotbalových hřišť. V létě se v něm koupe celé okolí.' },
    ],
  },
  {
    id: 'drahous', name: 'Drahouš', where: 'v Drahouši', region: 'STC', lat: 50.0801, lon: 13.4757, landmark: 'motyl',
    hello: 'V létě tu v lomu poletují motýli. Já mám v zimě jen jednoho, vyšitého na ponožce.',
    advice: 'Vezmi si dnes na sebe něco pořádně barevného.',
    questions: [
      { kind: 'ab', text: 'Čím motýl ochutnává?', options: ['Tykadly', 'Nohama'], correct: 1,
        explain: 'Chuť pozná čidly na nohou. Stačí mu na květ dosednout.' },
      { kind: 'write', text: 'Který žlutý motýl létá jako jeden z prvních na jaře?', answer: 'žluťásek', accept: ['žluťásek řešetlákový', 'žluťáska'],
        explain: 'Žluťásek přečká zimu jako dospělý motýl. Vylétne hned za prvních teplých dnů.' },
      { kind: 'choice', text: 'Na kterém zámku v kraji žil František Ferdinand d’Este?', options: ['Konopiště', 'Křivoklát', 'Lány', 'Průhonice'], correct: 0,
        explain: 'Konopiště koupil v roce 1887. Na zámku jsou dodnes jeho lovecké sbírky.' },
      { kind: 'slider', text: 'Kolik druhů motýlů napočítali ve zdejším starém lomu?', min: 10, max: 400, answer: 133, unit: '', full: 5, zero: 100,
        explain: 'Rovných 133 druhů. V lomu se kdysi lámala žula, dnes je v něm klid.' },
    ],
  },
]
