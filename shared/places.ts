import { HKK } from './obce/hkk.ts'
import { JHC } from './obce/jhc.ts'
import { JHM } from './obce/jhm.ts'
import { KVK } from './obce/kvk.ts'
import { LBK } from './obce/lbk.ts'
import { MSK } from './obce/msk.ts'
import { OLK } from './obce/olk.ts'
import { PAK } from './obce/pak.ts'
import { PHA } from './obce/pha.ts'
import { PLK } from './obce/plk.ts'
import { STC } from './obce/stc.ts'
import { ULK } from './obce/ulk.ts'
import { VYS } from './obce/vys.ts'
import { ZLK } from './obce/zlk.ts'
import type { Place, RegionId } from './types.ts'

/** Obsah všech připravených obcí. V každém kraji jsou v pořadí, v jakém jimi Pepík projde (viz trasa/obce.csv). */
export const CONTENT: Record<RegionId, Place[]> = { KVK, PLK, JHC, STC, PHA, ULK, LBK, HKK, PAK, VYS, JHM, ZLK, OLK, MSK }

/** Kolečko krajů: každý den jiný. Praha je jedna obec, a tak je jen v prvním kole. */
export const CIRCUIT: RegionId[] = ['KVK', 'PLK', 'JHC', 'STC', 'PHA', 'ULK', 'LBK', 'HKK', 'PAK', 'VYS', 'JHM', 'ZLK', 'OLK', 'MSK']

/** Složí cestu: v každém kole jedna další obec z každého kraje. Skončí tam, kde první obec chybí. */
export function journey(content: Record<RegionId, Place[]>): Place[] {
  const out: Place[] = []
  for (let round = 0; ; round++) for (const region of CIRCUIT) {
    if (region === 'PHA' && round) continue
    const next = content[region][round]
    if (!next) return out
    out.push(next)
  }
}

/** Itinerář: jeden záznam = jeden den. */
export const PLACES: Place[] = /* @__PURE__ */ journey(CONTENT)
/** Všechny připravené obce i s těmi, které teprve přijdou na řadu. */
export const ALL_PLACES: Place[] = /* @__PURE__ */ CIRCUIT.flatMap((r) => CONTENT[r])
