import { tierOf } from '../../shared/scoring.ts'

const MEDAL = { bronz: '🥉', stribro: '🥈', zlato: '🥇' }
/** Adresa hry. Je v každém sdíleném textu, aplikace z ní pak ukážou náhled s obrázkem. */
export const LINK = 'https://ceskypepik.cz'
/** Co je to za hru. Stejný text je v `index.html`, aby ho vyhledávač našel před spuštěním hry i po něm. */
export const ABOUT = 'Denní kvíz o Česku i o světě, zdarma a bez stahování. Pepík se každý den probudí v jiné české obci a ty mu pomůžeš s pěti otázkami. Na konci zapíchneš hůl do mapy a dostaneš turistický štítek.'
export const INVITE = `🥾 Každý den jiná česká obec, pět otázek a štítek na hůl. Hraj se mnou Českého Pepíka:\n${LINK}`
export function shareText(number: number, place: string, points: number[], km: number) {
  const total = points.reduce((a, b) => a + b, 0)
  const row = points.slice(0, 4).map((p) => (p >= 80 ? '🟩' : p > 0 ? '🟨' : '⬜')).join('')
  return `🥾 ČESKÝ PEPÍK #${number} – ${place}\n${row} 📍 ${km} km\n${total}/500 ${MEDAL[tierOf(total)]}\nZahraj si taky: ${LINK}`
}

/** Vrací, co se povedlo, aby tlačítko mohlo dát vědět. */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text }); return 'shared' } catch (e) { if ((e as Error).name === 'AbortError') return 'shared' }
  }
  try { await navigator.clipboard.writeText(text); return 'copied' } catch { return 'failed' }
}
