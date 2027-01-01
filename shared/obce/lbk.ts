import type { Place } from '../types.ts'

export const LBK: Place[] = [
  {
    id: 'kravare', name: 'Kravaře', where: 'v Kravařích', region: 'LBK', lat: 50.6326, lon: 14.3931, landmark: 'rychta',
    hello: 'Kráva žádná, zato roubenka jako hora. Trámy bych počítal až do večera.',
    advice: 'Oprav dnes něco, co už dlouho čeká. Klidně jen knoflík.',
    questions: [
      { kind: 'ab', text: 'Co býka v koridě doopravdy dráždí?', options: ['Červená barva', 'Pohyb látky'], correct: 1,
        explain: 'Býk červenou skoro nerozezná. Útočí, protože se před ním látkou mává.' },
      { kind: 'write', text: 'Jak se říká domu postavenému z trámů?', answer: 'roubenka', accept: ['roubenky', 'roubený dům', 'roubená chalupa', 'srub'],
        explain: 'Trámy se v rozích zaklesnou do sebe a mezery se ucpou třeba mechem a hlínou.' },
      { kind: 'choice', text: 'Kdo navrhl hotel a vysílač na Ještědu?', options: ['Karel Hubáček', 'Jan Kotěra', 'Josef Gočár', 'Jan Kaplický'], correct: 0,
        explain: 'Stavba architekta Karla Hubáčka se otevřela v roce 1973. Je vidět z půlky kraje.' },
      { kind: 'slider', text: 'Ve kterém roce vznikla dnešní podoba Vísecké rychty?', min: 1600, max: 1900, answer: 1797, unit: '', full: 3, zero: 60,
        explain: 'V roce 1797 ji postavil rychtář Kern. Dnes je v té obří roubence muzeum.' },
    ],
  },
  {
    id: 'stvolinky', name: 'Stvolínky', where: 've Stvolínkách', region: 'LBK', lat: 50.6323, lon: 14.4288, landmark: 'zricenina',
    hello: 'Nad vsí je kopec a na něm hrad. Tedy to, co z něj zbylo. Jako z mojí svačiny.',
    advice: 'Vyjdi dnes pěšky schody, které jindy jezdíš výtahem.',
    questions: [
      { kind: 'ab', text: 'Která hora je vyšší?', options: ['Mont Blanc', 'Kilimandžáro'], correct: 1,
        explain: 'Kilimandžáro v Tanzanii měří 5895 metrů. Mont Blanc je asi o tisíc metrů nižší.' },
      { kind: 'write', text: 'Který básník napsal Máj?', answer: 'Mácha', accept: ['Karel Hynek Mácha', 'K. H. Mácha', 'Hynek Mácha'],
        explain: 'Karel Hynek Mácha vydal Máj v roce 1836. Jmenuje se po něm i Máchovo jezero nedaleko odsud.' },
      { kind: 'choice', text: 'Čím je známý Jablonec nad Nisou?', options: ['Klobouky', 'Tužkami', 'Bižuterií', 'Hodinami'], correct: 2,
        explain: 'Jablonecká bižuterie se vozí do celého světa. Ve městě má i svoje muzeum.' },
      { kind: 'slider', text: 'Jak vysoký je Ronov, kopec se zříceninou nad Stvolínkami?', min: 200, max: 1200, answer: 552, unit: 'm', full: 15, zero: 250,
        explain: 'Ronov měří 552 metrů. Hrad na jeho vrcholu se jmenoval stejně.' },
    ],
  },
]
