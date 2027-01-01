import type { Place } from '../types.ts'

export const VYS: Place[] = [
  {
    id: 'krec', name: 'Křeč', where: 've Křeči', region: 'VYS', lat: 49.3893, lon: 14.917, landmark: 'kalich',
    hello: 'Já mám dneska Křeč! Totiž, jsem v ní. A nohy mě kupodivu vůbec nebolí.',
    advice: 'Protáhni si před spaním nohy, ať tě v noci nechytne křeč.',
    questions: [
      { kind: 'ab', text: 'Jak dlouho trvala stoletá válka?', options: ['Přesně 100 let', '116 let'], correct: 1,
        explain: 'Anglie s Francií válčily s přestávkami od roku 1337 do roku 1453.' },
      { kind: 'write', text: 'Který husitský vojevůdce měl pásku přes oko?', answer: 'Žižka', accept: ['Jan Žižka', 'Jan Žižka z Trocnova', 'Žižku'],
        explain: 'Jan Žižka velel husitům, i když nakonec oslepl na obě oči.' },
      { kind: 'choice', text: 'Které město v kraji má na seznamu UNESCO celé náměstí i zámek?', options: ['Telč', 'Jihlava', 'Pelhřimov', 'Havlíčkův Brod'], correct: 0,
        explain: 'Telč je na seznamu od roku 1992. Domy na náměstí mají podloubí a barevné štíty.' },
      { kind: 'slider', text: 'Ve kterém roce se u Křeče odehrála poslední bitva husitských válek?', min: 1300, max: 1700, answer: 1435, unit: '', full: 4, zero: 100,
        explain: 'V roce 1435. U silnice do Černovic ji připomíná kamenný kalich.' },
    ],
  },
  {
    id: 'cernovice-pe', name: 'Černovice', where: 'v Černovicích', region: 'VYS', lat: 49.3726, lon: 14.96, landmark: 'planety',
    hello: 'V dlažbě na náměstí mají planety. Od Slunce k Marsu jsem došel za chviličku.',
    advice: 'Podívej se večer na nebe a najdi si svou hvězdu.',
    questions: [
      { kind: 'ab', text: 'Která planeta je větší?', options: ['Jupiter', 'Saturn'], correct: 0,
        explain: 'Jupiter je největší planeta naší soustavy. Vešlo by se do něj přes tisíc Zemí.' },
      { kind: 'write', text: 'Který Čech letěl jako první do vesmíru?', answer: 'Remek', accept: ['Vladimír Remek', 'Remka'],
        explain: 'Vladimír Remek letěl v březnu 1978. Byl první, kdo nebyl ze Sovětského svazu ani z USA.' },
      { kind: 'choice', text: 'Který skladatel se narodil v Kalištích na Vysočině?', options: ['Leoš Janáček', 'Antonín Dvořák', 'Gustav Mahler', 'Bohuslav Martinů'], correct: 2,
        explain: 'Gustav Mahler se tam narodil v roce 1860. Dětství prožil v Jihlavě.' },
      { kind: 'slider', text: 'Ze kterého roku je první zpráva o zdejších trzích?', min: 1200, max: 1700, answer: 1379, unit: '', full: 5, zero: 120,
        explain: 'Z roku 1379. Dobytek se na náměstí prodával ještě v roce 1948.' },
    ],
  },
]
