import { useEffect, useRef } from 'react'
import { FINISH_COINS, POINTS_PER_COIN, START_COINS, STREAK_CAP, STREAK_COINS } from '../../shared/players.ts'
import { MAX_TOTAL } from '../../shared/scoring.ts'
import { Coin } from './icons.tsx'

/** Čísla se berou přímo z pravidel hry, takže vysvětlení vždycky sedí. */
export const CoinRules = () => (
  <>
    <ul className="tariff">
      <li><p><b>Dohraná cesta</b>Všech pět otázek, na výsledku nezáleží.</p><strong>+{FINISH_COINS}</strong></li>
      <li><p><b>Body</b>Za každých {POINTS_PER_COIN} bodů jeden groš.</p><strong>až +{MAX_TOTAL / POINTS_PER_COIN}</strong></li>
      <li><p><b>Dny v řadě</b>Za každý další den +{STREAK_COINS}, naplno od {STREAK_CAP + 1}. dne.</p><strong>až +{STREAK_COINS * STREAK_CAP}</strong></li>
    </ul>
    <p className="note">Do začátku má každý {START_COINS} grošů. Když den vynecháš, řada začne znovu, ale našetřené groše ti zůstanou.</p>
  </>
)

export function CoinDialog({ streak, onClose }: { streak: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="za-co">
      <h2 id="za-co"><Coin size={30} /> Za co jsou groše</h2>
      <CoinRules />
      {streak > 0 && <p className="streak">Tvoje řada: <b>{streak}. den</b></p>}
      <button className="go big" onClick={() => ref.current?.close()}>Rozumím</button>
    </dialog>
  )
}
