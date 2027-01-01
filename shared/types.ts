export type RegionId =
  | 'PHA' | 'STC' | 'JHC' | 'PLK' | 'KVK' | 'ULK' | 'LBK'
  | 'HKK' | 'PAK' | 'VYS' | 'JHM' | 'OLK' | 'ZLK' | 'MSK'

export type LandmarkId =
  | 'rondel' | 'cukr' | 'zirafa' | 'kun' | 'tezni' | 'brana' | 'sklo'
  | 'zamek' | 'orloj' | 'hrad' | 'syr' | 'mrakodrap' | 'truba' | 'vez' | 'jezero'
  | 'meznik' | 'konik' | 'skalnivez' | 'rozhledna' | 'krystal' | 'vezzamku' | 'hradmost' | 'vlak' | 'pramen' | 'hradmic'
  | 'bobr' | 'teplomer' | 'krtek' | 'vysilac' | 'rychta' | 'poklad' | 'vuz' | 'kalich' | 'trubka' | 'zidle'
  | 'mustek' | 'krizovacesta' | 'milir' | 'viklan' | 'kovadlina' | 'zricenina' | 'ovce' | 'kunka' | 'planety' | 'arkady'
  | 'sochy' | 'ambit' | 'stola' | 'jelen' | 'sova' | 'motyl' | 'kaple'

/** Odkud otázka je. Pořadí v poli = pořadí ve hře. */
export const SCOPES = ['svet', 'cesko', 'kraj', 'obec', 'mapa'] as const
export type Scope = (typeof SCOPES)[number]

interface Base { text: string; explain: string }
export interface AbQuestion extends Base { kind: 'ab'; options: [string, string]; correct: 0 | 1 }
export interface WriteQuestion extends Base { kind: 'write'; answer: string; accept: string[] }
export interface ChoiceQuestion extends Base { kind: 'choice'; options: [string, string, string, string]; correct: 0 | 1 | 2 | 3 }
export interface SliderQuestion extends Base {
  kind: 'slider'; min: number; max: number; answer: number; unit: string
  /** Do této odchylky je plný počet bodů. */ full: number
  /** Od této odchylky je nula. */ zero: number
}
export interface MapQuestion extends Base { kind: 'map'; lat: number; lon: number }
export type Question = AbQuestion | WriteQuestion | ChoiceQuestion | SliderQuestion | MapQuestion

export interface Place {
  id: string
  name: string
  /** „v Kyjovicích“ */ where: string
  region: RegionId
  lat: number
  lon: number
  landmark: LandmarkId
  /** Čím Pepík přivítá hráče. */ hello: string
  /** Pepíkova rada dne. */ advice: string
  /** Zvláštní sdělení hráčům, třeba že je Praha na cestě jen jednou. */ note?: string
  questions: [AbQuestion, WriteQuestion, ChoiceQuestion, SliderQuestion]
}

/** Otázka tak, jak ji vidí hráč před odpovědí – bez řešení. */
export type PublicQuestion =
  | { kind: 'ab'; text: string; options: string[] }
  | { kind: 'write'; text: string; length: number; first: string }
  | { kind: 'choice'; text: string; options: string[] }
  | { kind: 'slider'; text: string; min: number; max: number; unit: string }
  | { kind: 'map'; text: string }

export type RawAnswer =
  | { kind: 'ab'; choice: number }
  | { kind: 'write'; text: string; hint: boolean }
  | { kind: 'choice'; choice: number }
  | { kind: 'slider'; value: number }
  | { kind: 'map'; lat: number; lon: number }

export type Solution =
  | { kind: 'ab' | 'choice'; correct: number }
  | { kind: 'write'; answer: string }
  | { kind: 'slider'; answer: number }
  | { kind: 'map'; lat: number; lon: number; km: number }

export interface AnswerRecord { raw: RawAnswer; points: number; solution: Solution; explain: string }

export interface PublicPlace {
  id: string; name: string; where: string; region: RegionId; landmark: LandmarkId; hello: string; advice: string; note?: string
}

export interface DayView {
  date: string
  number: number
  place: PublicPlace
  questions: PublicQuestion[]
  answers: AnswerRecord[]
  /** Světová strana, kterou Pepík dnes jde (viz shared/route.ts). První den null. */ heading: number | null
  /** Ochutnávka: kraj a obrys dominanty, jméno obce se neprozrazuje. */
  tomorrow: { region: RegionId; landmark: LandmarkId }
}

export interface DayResult {
  date: string; number: number; total: number; points: number[]; km: number
  place: { id: string; name: string; region: RegionId; landmark: LandmarkId; lat: number; lon: number; /** konec adresy stránky /obec-… */ slug?: string }
}

export interface DayStats { players: number; average: number }
