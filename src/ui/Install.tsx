import { useState, useSyncExternalStore, type ReactNode } from 'react'
import icon from '../../brand/logo/znacka.svg'
import { inApp, install, phone, promptReady, watchPrompt, type Phone } from '../lib/install.ts'
import { AddIcon, DotsIcon, SendIcon } from './icons.tsx'

const STEPS: Record<Phone, [ReactNode, string, string][]> = {
  ios: [
    [<SendIcon />, 'Klepni na Sdílet', 'Může být pod třemi tečkami.'],
    [<AddIcon />, 'Vyber Přidat na plochu', 'V nabídce je kousek níž.'],
    [<img src={icon} alt="" />, 'Potvrď Přidat', 'Pepík bude mezi aplikacemi.'],
  ],
  android: [
    [<DotsIcon />, 'Klepni na tři tečky', 'V Chromu jsou vpravo nahoře.'],
    [<AddIcon />, 'Vyber Přidat na plochu', 'Nebo Nainstalovat aplikaci.'],
    [<img src={icon} alt="" />, 'Potvrď', 'Pepík bude mezi aplikacemi.'],
  ],
}

/** Postup, jak si dát hru na plochu telefonu. Telefon se pozná sám. */
export function Install() {
  const [done, setDone] = useState(false), ready = useSyncExternalStore(watchPrompt, promptReady)
  if (done) return <p className="install warn" role="status"><b>Hotovo!</b> Pepíka najdeš na ploše telefonu.</p>
  if (inApp) return <p className="install warn"><b>Nejdřív otevři hru v {phone === 'ios' ? 'Safari' : 'Chromu'}.</b> Klepni nahoře na tři tečky a vyber otevření v prohlížeči. Odsud ji na plochu přidat nejde.</p>
  return (
    <div className="install">
      {ready
        ? <button className="go big" onClick={() => void install().then(setDone)}>Přidat na plochu</button>
        : <ol className="rules">{STEPS[phone ?? 'ios'].map(([pic, name, hint]) => <li key={name}><i>{pic}</i><p><b>{name}</b>{hint}</p></li>)}</ol>}
      {phone === 'ios' && <p className="note">Pak hraj vždycky z plochy. Postup ze Safari se tam přenese jen s účtem.</p>}
    </div>
  )
}

/** Telefon s Pepíkem mezi aplikacemi, obrázek do průvodce. */
export const PhonePicture = () => (
  <div className="phone" aria-hidden="true">
    <div className="grid">{Array.from({ length: 6 }, (_, i) => i === 1 ? <b key={i}><img src={icon} alt="" /><small>Český Pepík</small></b> : <i key={i} />)}</div>
  </div>
)
