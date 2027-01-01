import { useEffect, useRef, useState } from 'react'
import type { Gear } from '../../shared/shop.ts'
import type { DayResult } from '../../shared/types.ts'
import { resultCard } from '../lib/card.ts'
import { canSend, FACEBOOK, sendImage, share, shareText } from '../lib/share.ts'
import type { Season } from '../scene/kit.ts'
import { CloseIcon, FacebookIcon, InstagramIcon, SaveIcon, ShareIcon } from './icons.tsx'

/** Sdílení výsledku: hotový obrázek do story a cesta na Instagram, Facebook nebo do zprávy. */
export function ShareResult({ result, gear, season, onClose }: { result: DayResult; gear: Gear; season: Season; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [card, setCard] = useState<{ file: File; url: string } | null>(null), [said, setSaid] = useState(''), [broken, setBroken] = useState(false)
  useEffect(() => { dialog.current?.showModal() }, [])
  // obrázek musí být hotový dřív, než se ťukne: telefon pustí sdílení jen hned po dotyku
  const key = JSON.stringify(gear)
  useEffect(() => {
    let off = false, url = ''
    resultCard(result, JSON.parse(key) as Gear, season).then((file) => { if (!off) setCard({ file, url: url = URL.createObjectURL(file) }) }, () => { if (!off) setBroken(true) })
    return () => { off = true; if (url) URL.revokeObjectURL(url) }
  }, [result, key, season])

  const text = shareText(result.number, result.place.name, result.points, result.km), phone = matchMedia('(pointer: coarse)').matches, direct = !!card && canSend(card.file)
  const save = () => { if (!card) return; const a = document.createElement('a'); a.href = card.url; a.download = card.file.name; a.click() }
  const send = async () => { setSaid(''); if (card && !(await sendImage(card.file))) setSaid('Nepovedlo se to. Podrž prst na obrázku a ulož ho.') }
  const instagram = () => {
    if (direct) return void send()
    if (phone) return setSaid('Podrž prst na obrázku, ulož ho a na Instagramu ho přidej do story.')
    save(); setSaid('Obrázek je stažený. Na Instagram ho nahraj jako story nebo příspěvek.')
  }
  const facebook = () => {
    if (direct) return void send()
    open(FACEBOOK, '_blank', 'noopener,width=640,height=720')
    navigator.clipboard.writeText(text).then(() => setSaid('Facebook sdílí odkaz na hru. Výsledek máš zkopírovaný, vlož ho k němu.'), () => {})
  }
  const message = async () => { const r = await share(text); setSaid(r === 'copied' ? 'Zkopírováno, vlož do zprávy.' : r === 'failed' ? 'Tady kopírování nejde.' : '') }

  return (
    <dialog ref={dialog} className="sharing" onClose={onClose} aria-labelledby="sdilet">
      <div className="top"><h2 id="sdilet">Sdílet výsledek</h2><button aria-label="Zavřít" onClick={() => dialog.current?.close()}><CloseIcon /></button></div>
      <div className="card">{card ? <img src={card.url} alt={`${result.place.name}: ${result.total} z 500 bodů`} /> : <p className="note">{broken ? 'Obrázek se nepovedl, výsledek můžeš poslat zprávou.' : 'Pepík chystá obrázek…'}</p>}</div>
      <div className="ways">
        <button onClick={instagram} disabled={!card}><InstagramIcon />Instagram</button>
        <button onClick={facebook} disabled={!card && !broken}><FacebookIcon />Facebook</button>
        <button onClick={() => void message()}><ShareIcon />{phone ? 'Zpráva' : 'Kopírovat text'}</button>
        {!phone && <button onClick={save} disabled={!card}><SaveIcon />Stáhnout obrázek</button>}
      </div>
      <p className="note" role="status">{said || (direct ? 'V nabídce telefonu pak vyber Instagram nebo Facebook.' : '')}</p>
    </dialog>
  )
}
