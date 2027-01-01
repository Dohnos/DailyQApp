import type { RegionId } from './types.ts'
import geo from './regions.geo.json' with { type: 'json' }

/** Mapa Česka: z hry i ze stránek obcí vychází stejně. */
const LON0 = 12.02, LAT1 = 51.13, K = 100, COS = Math.cos((49.8 * Math.PI) / 180)
export const MAP_W = (18.93 - LON0) * COS * K, MAP_H = (LAT1 - 48.48) * K
export const project = (lat: number, lon: number) => ({ x: (lon - LON0) * COS * K, y: (LAT1 - lat) * K })
export const unproject = (x: number, y: number) => ({ lat: LAT1 - y / K, lon: x / K / COS + LON0 })

export const REGION_PATHS = Object.entries(geo as unknown as Record<RegionId, [number, number][][]>).map(([id, rings]) => ({
  id: id as RegionId,
  d: rings.map((r) => 'M' + r.map(([lon, lat]) => { const p = project(lat, lon); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}` }).join('L') + 'Z').join(''),
}))
