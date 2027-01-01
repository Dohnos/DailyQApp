import type { Place } from '../types.ts'

export const OLK: Place[] = [
  {
    id: 'stity', name: 'Štíty', where: 've Štítech', region: 'OLK', lat: 49.9612, lon: 16.7658, landmark: 'mustek',
    hello: 'Na lyžích tu skáčou z můstku rovnou do vody. Mně ráno úplně stačí sprcha.',
    advice: 'Zkus dnes něco, z čeho máš malinko strach.',
    questions: [
      { kind: 'ab', text: 'Kdo vyskočí výš v poměru ke svému tělu?', options: ['Klokan', 'Blecha'], correct: 1,
        explain: 'Blecha vyskočí mnohonásobně výš, než sama měří. Klokan zhruba jen o svou výšku.' },
      { kind: 'write', text: 'Která Češka má olympijské zlato z lyží i ze snowboardu?', answer: 'Ledecká', accept: ['Ester Ledecká', 'Ledeckou'],
        explain: 'Ester Ledecká obě zlata vyhrála na jedné olympiádě v roce 2018. Nikdo před ní to nedokázal.' },
      { kind: 'choice', text: 'Který voňavý sýr se vyrábí v Lošticích?', options: ['Hermelín', 'Niva', 'Oštiepok', 'Olomoucké tvarůžky'], correct: 3,
        explain: 'Tvarůžky mají v Lošticích vlastní muzeum a cukrárnu se zákusky z tvarůžků.' },
      { kind: 'slider', text: 'Do kterého roku se Štíty jmenovaly Šilperk?', min: 1850, max: 2000, answer: 1949, unit: '', full: 2, zero: 40,
        explain: 'Do roku 1949. Podle veselých pověstí se jim říká i Moravský Kocourkov.' },
    ],
  },
  {
    id: 'hornistudenky', name: 'Horní Studénky', where: 'v Horních Studénkách', region: 'OLK', lat: 49.9526, lon: 16.8118, landmark: 'ambit',
    hello: 'Kolem kostela vede krytá chodba pro poutníky. To je ohromné místo na svačinu.',
    advice: 'Podrž dnes někomu dveře nebo pomoz s taškou.',
    questions: [
      { kind: 'ab', text: 'Kam dojdou poutníci po Svatojakubské cestě?', options: ['Do Santiaga', 'Do Říma'], correct: 0,
        explain: 'Santiago de Compostela je na severozápadě Španělska. Každý rok tam dojdou statisíce lidí.' },
      { kind: 'write', text: 'Která spisovatelka napsala Babičku?', answer: 'Němcová', accept: ['Božena Němcová', 'Němcovou'],
        explain: 'Babička vyšla v roce 1855. Božena Němcová je i na pětistovce.' },
      { kind: 'choice', text: 'Která památka v Olomouci je na seznamu UNESCO?', options: ['Radniční orloj', 'Arionova kašna', 'Sloup Nejsvětější Trojice', 'Svatý Kopeček'], correct: 2,
        explain: 'Sloup je na seznamu od roku 2000. Dole má schovanou malou kapli.' },
      { kind: 'slider', text: 'Ve kterém roce se začal stavět zdejší kostel svatého Linharta?', min: 1400, max: 1850, answer: 1666, unit: '', full: 4, zero: 90,
        explain: 'V roce 1666 na místě dřevěného. Poutníci sem chodili už předtím.' },
    ],
  },
]
