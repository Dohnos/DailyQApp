import type { Place } from '../types.ts'

export const ULK: Place[] = [
  {
    id: 'loucna-kl', name: 'Loučná pod Klínovcem', where: 'v Loučné pod Klínovcem', region: 'ULK', lat: 50.4188, lon: 12.9814, landmark: 'vysilac',
    hello: 'Jedno z nejmenších měst u nás. Než jsem si zavázal botu, byl jsem na konci.',
    advice: 'Pozdrav dnes souseda, se kterým se skoro neznáš.',
    questions: [
      { kind: 'ab', text: 'Který stát je menší?', options: ['Monako', 'Vatikán'], correct: 1,
        explain: 'Vatikán nemá ani půl kilometru čtverečního. Menší stát na světě není.' },
      { kind: 'write', text: 'Jak se jmenuje nejvyšší hora Česka?', answer: 'Sněžka', accept: ['Sněžku', 'hora Sněžka'],
        explain: 'Sněžka měří 1603 metrů. Klínovec nad Loučnou je nejvyšší v Krušných horách, má 1244 metrů.' },
      { kind: 'choice', text: 'Co najdeš v Českém Švýcarsku u Hřenska?', options: ['Macochu', 'Ještěd', 'Trosky', 'Pravčickou bránu'], correct: 3,
        explain: 'Pravčická brána je největší pískovcový skalní most v Evropě.' },
      { kind: 'slider', text: 'Od kterého roku má Loučná v názvu Klínovec?', min: 1950, max: 2026, answer: 2004, unit: '', full: 1, zero: 30,
        explain: 'Od 1. ledna 2004. Rozhodli o tom sami obyvatelé v místním referendu.' },
    ],
  },
  {
    id: 'kovarska', name: 'Kovářská', where: 'v Kovářské', region: 'ULK', lat: 50.4382, lon: 13.0539, landmark: 'kovadlina',
    hello: 'Zkusil jsem zvednout kovářské kladivo. Kladivo zůstalo, kde bylo, a já vedle něj.',
    advice: 'Kuj železo, dokud je žhavé. Pusť se dnes do toho, co odkládáš.',
    questions: [
      { kind: 'ab', text: 'Který kov je při pokojové teplotě tekutý?', options: ['Rtuť', 'Cín'], correct: 0,
        explain: 'Rtuť ztuhne až při mínus 39 stupních. Dřív bývala v každém teploměru.' },
      { kind: 'write', text: 'Co nosí kůň na kopytech a lidé si to věší pro štěstí?', answer: 'podkova', accept: ['podkovu', 'podkovy', 'podkovička'],
        explain: 'Kovář koni podkovu přibije hřebíky do kopyta. Nebolí to, je to jako stříhat nehty.' },
      { kind: 'choice', text: 'Kterou stavbu v Mostě přestěhovali v roce 1975 po kolejích?', options: ['Radnici', 'Kostel', 'Nádraží', 'Divadlo'], correct: 1,
        explain: 'Kostel popojel o 841 metrů, protože pod ním leželo uhlí.' },
      { kind: 'slider', text: 'Ve kterém roce založili v Kovářské hasičský sbor?', min: 1800, max: 2000, answer: 1875, unit: '', full: 2, zero: 50,
        explain: 'V listopadu 1875. Do konce roku měl sbor 72 hasičů.' },
    ],
  },
  {
    id: 'medenec', name: 'Měděnec', where: 'v Měděnci', region: 'ULK', lat: 50.4212, lon: 13.1147, landmark: 'kaple',
    hello: 'Nahoře na kopci stojí kaplička. Vítr mi sebral čepici a málem s ní utekl do Saska.',
    advice: 'Kolik z novoročních předsevzetí ještě platí? Stačí, když vydrží aspoň jedno.',
    questions: [
      { kind: 'ab', text: 'Jakou barvu má stará měděná střecha?', options: ['Zelenou', 'Stříbrnou'], correct: 0,
        explain: 'Měď venku časem zezelená. Proto je zelená i Socha Svobody.' },
      { kind: 'write', text: 'Ve kterém měsíci jsou Hromnice?', answer: 'únor', accept: ['v únoru', 'únoru', '2. února', 'února'],
        explain: 'Hromnice jsou 2. února. Říká se: Na Hromnice o hodinu více.' },
      { kind: 'choice', text: 'Který hrad stojí na skále nad Labem v Ústí?', options: ['Bezděz', 'Kost', 'Hazmburk', 'Střekov'], correct: 3,
        explain: 'Střekov stojí přímo nad řekou. Hledal tu inspiraci i skladatel Richard Wagner.' },
      { kind: 'slider', text: 'Jak vysoký je Mědník, kopec s kaplí nad Měděncem?', min: 300, max: 1300, answer: 910, unit: 'm', full: 10, zero: 200,
        explain: 'Mědník měří 910 metrů. Kaple na něm je z roku 1674 a kopec patří na seznam UNESCO.' },
    ],
  },
]
