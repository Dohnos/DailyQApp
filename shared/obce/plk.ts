import type { Place } from '../types.ts'

export const PLK: Place[] = [
  {
    id: 'lesna', name: 'Lesná', where: 'v Lesné', region: 'PLK', lat: 49.7542, lon: 12.5377, landmark: 'bobr',
    hello: 'Vlak mě vyklopil v Tachově a dál už po svých. Tady je les, les a potom zase les.',
    advice: 'Zajdi dnes na chvíli mezi stromy. Stačí i park za rohem.',
    questions: [
      { kind: 'ab', text: 'Který hlodavec je větší?', options: ['Bobr', 'Kapybara'], correct: 1,
        explain: 'Kapybara z Jižní Ameriky je největší hlodavec na světě. Bobr je hned druhý.' },
      { kind: 'write', text: 'Kterých stromů roste v českých lesích nejvíc?', answer: 'smrk', accept: ['smrků', 'smrky', 'smrk ztepilý'],
        explain: 'Smrk roste skoro na polovině plochy našich lesů. Hned po něm je borovice.' },
      { kind: 'choice', text: 'Jak se jmenují hory na hranici s Bavorskem u Tachova?', options: ['Brdy', 'Český les', 'Jeseníky', 'Orlické hory'], correct: 1,
        explain: 'Český les se táhne podél bavorské hranice. Nejvyšší je v něm Čerchov, měří 1042 metrů.' },
      { kind: 'slider', text: 'Kolik procent území Lesné pokrývá les?', min: 10, max: 100, answer: 75, unit: '%', full: 3, zero: 35,
        explain: 'Jsou to tři čtvrtiny, přes šest tisíc hektarů. Dají se tu pozorovat i bobři.' },
    ],
  },
  {
    id: 'milire', name: 'Milíře', where: 'v Milířích', region: 'PLK', lat: 49.7963, lon: 12.5504, landmark: 'milir',
    hello: 'Uhlíři tu kdysi pálili dřevo na uhlí. Kabát mi voní kouřem, i když už nikde nehoří.',
    advice: 'Zapal si dnes svíčku a povečeř bez telefonu.',
    questions: [
      { kind: 'ab', text: 'Co je tvrdší?', options: ['Diamant', 'Ocel'], correct: 0,
        explain: 'Diamant je nejtvrdší přírodní látka. Přitom je to čistý uhlík.' },
      { kind: 'write', text: 'Kdo čistí komíny a nosí lidem štěstí?', answer: 'kominík', accept: ['kominíci', 'kominíka'],
        explain: 'Když kominíka potkáš, chyť se prý knoflíku a něco si přej.' },
      { kind: 'choice', text: 'Které pivo se vaří v Plzni od roku 1842?', options: ['Budvar', 'Staropramen', 'Pilsner Urquell', 'Velkopopovický Kozel'], correct: 2,
        explain: 'První várku uvařil sládek Josef Groll 5. října 1842. Podle Plzně se světlému ležáku říká ve světě pils.' },
      { kind: 'slider', text: 'Ze kterého roku jsou Milíře poprvé zapsané?', min: 1300, max: 1850, answer: 1669, unit: '', full: 5, zero: 130,
        explain: 'Z roku 1669. Osadníci tu káceli les a dřevo pálili v milířích na uhlí.' },
    ],
  },
  {
    id: 'obora', name: 'Obora', where: 'v Oboře', region: 'PLK', lat: 49.8146, lon: 12.5377, landmark: 'jelen',
    hello: 'Obec se jmenuje Obora. Jelen na mě koukal, jako bych tu byl na návštěvě já.',
    advice: 'Nasyp dnes ptákům do krmítka. V zimě to ocení.',
    questions: [
      { kind: 'ab', text: 'Co jelenovi každý rok spadne a znovu naroste?', options: ['Kopyta', 'Paroží'], correct: 1,
        explain: 'Paroží shazuje většinou na konci zimy. Nové mu naroste během pár měsíců.' },
      { kind: 'write', text: 'Jak se říká samici jelena?', answer: 'laň', accept: ['laně', 'laní'],
        explain: 'Samice jelena je laň a mládě kolouch. Srna patří k srnci, a to je jiný druh.' },
      { kind: 'choice', text: 'Kdo kdysi hlídal hranici u Domažlic a má ve znaku psí hlavu?', options: ['Chodové', 'Hanáci', 'Valaši', 'Horáci'], correct: 0,
        explain: 'Chodové chodili podél hranice a střežili ji. Od toho mají i své jméno.' },
      { kind: 'slider', text: 'Kolik kilometrů je to odsud vzdušnou čarou do Ostravy?', min: 200, max: 800, answer: 413, unit: 'km', full: 12, zero: 130,
        explain: 'Zhruba 413 kilometrů, skoro přes celou republiku. Do Německa je to odsud jen kousek.' },
    ],
  },
]
