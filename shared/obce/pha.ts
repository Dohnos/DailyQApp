import type { Place } from '../types.ts'

export const PHA: Place[] = [
  {
    id: 'praha', name: 'Praha', where: 'v Praze', region: 'PHA', lat: 50.087, lon: 14.4207, landmark: 'orloj',
    note: 'Praha je jedna jediná obec. Pepík se tu proto za celou cestu zastaví jen dnes.',
    hello: 'Praha! Stojím pod orlojem a mávám apoštolům. Zatím mi žádný nezamával zpátky.',
    advice: 'Dopřej si dnes deset minut jen pro sebe a nekoukej na hodiny.',
    questions: [
      { kind: 'ab', text: 'Které město leží víc na severu?', options: ['Praha', 'Paříž'], correct: 0,
        explain: 'Praha leží na padesáté rovnoběžce. Paříž je o víc než sto kilometrů jižněji.' },
      { kind: 'write', text: 'Kolik apoštolů se ukazuje v okénkách pražského orloje?', answer: 'dvanáct', accept: ['12', 'dvanáct apoštolů'],
        explain: 'Dvanáct. Procházejí každou celou hodinu od devíti ráno do jedenácti večer a pak zakokrhá kohout.' },
      { kind: 'choice', text: 'Která věž je v Praze nejvyšší?', options: ['Petřínská rozhledna', 'Prašná brána', 'Žižkovský vysílač', 'Staroměstská radnice'], correct: 2,
        explain: 'Žižkovský vysílač měří 216 metrů. Petřínská rozhledna má necelých 64.' },
      { kind: 'slider', text: 'Ve kterém roce je orloj poprvé zapsaný v listinách?', min: 1200, max: 1800, answer: 1410, unit: '', full: 5, zero: 120,
        explain: 'V roce 1410. Starší orloj, který by pořád fungoval, na světě není.' },
    ],
  },
]
