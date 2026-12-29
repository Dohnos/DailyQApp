import { tierOf } from '../../shared/scoring.ts'

const MEDAL = { bronz: '🥉', stribro: '🥈', zlato: '🥇' }
export function shareText(number: number, place: string, points: number[], km: number) {
  const total = points.reduce((a, b) => a + b, 0)
  const row = points.slice(0, 4).map((p) => (p >= 80 ? '🟩' : p > 0 ? '🟨' : '⬜')).join('')
  return `🥾 ČESKÝ PEPÍK #${number} – ${place}\n${row} 📍 ${km} km\n${total}/500 ${MEDAL[tierOf(total)]}`
}

/** Vrací, co se povedlo, aby tlačítko mohlo dát vědět. */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text }); return 'shared' } catch (e) { if ((e as Error).name === 'AbortError') return 'shared' }
  }
  try { await navigator.clipboard.writeText(text); return 'copied' } catch { return 'failed' }
}
