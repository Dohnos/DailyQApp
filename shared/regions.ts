import type { RegionId } from './types.ts'

export const REGIONS: Record<RegionId, string> = {
  PHA: 'Praha', STC: 'Středočeský kraj', JHC: 'Jihočeský kraj', PLK: 'Plzeňský kraj',
  KVK: 'Karlovarský kraj', ULK: 'Ústecký kraj', LBK: 'Liberecký kraj', HKK: 'Královéhradecký kraj',
  PAK: 'Pardubický kraj', VYS: 'Vysočina', JHM: 'Jihomoravský kraj', OLK: 'Olomoucký kraj',
  ZLK: 'Zlínský kraj', MSK: 'Moravskoslezský kraj',
}

/** „Dnes vlakem do Plzeňského kraje“ */
export const TO_REGION: Record<RegionId, string> = {
  PHA: 'do Prahy', STC: 'do Středočeského kraje', JHC: 'do Jihočeského kraje', PLK: 'do Plzeňského kraje',
  KVK: 'do Karlovarského kraje', ULK: 'do Ústeckého kraje', LBK: 'do Libereckého kraje', HKK: 'do Královéhradeckého kraje',
  PAK: 'do Pardubického kraje', VYS: 'na Vysočinu', JHM: 'do Jihomoravského kraje', OLK: 'do Olomouckého kraje',
  ZLK: 'do Zlínského kraje', MSK: 'do Moravskoslezského kraje',
}
