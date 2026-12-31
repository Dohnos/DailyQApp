// Hra na ploše telefonu: ikona Pepíka a celá obrazovka bez lišty prohlížeče.
export type Phone = 'ios' | 'android'
interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

/** iPad se hlásí jako Mac, prozradí ho dotyková obrazovka. */
export const phoneOf = (ua: string, touch = 0): Phone | null => /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1) ? 'ios' : /Android/.test(ua) ? 'android' : null
/** Prohlížeč uvnitř Instagramu nebo Facebooku hru na plochu přidat neumí. */
export const insideApp = (ua: string) => /Instagram|FBAN|FBAV|FB_IAB/.test(ua)

const web = typeof window !== 'undefined'
export const phone = web ? phoneOf(navigator.userAgent, navigator.maxTouchPoints) : null
export const inApp = web && insideApp(navigator.userAgent)
const installed = web && (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)
/** Návod má smysl jen na telefonu a jen dokud hra na ploše není. */
export const offerInstall = phone !== null && !installed

// Android nabídku pošle sám krátce po načtení, schová se pro tlačítko
let waiting: InstallPrompt | null = null
const watchers = new Set<() => void>(), tell = () => watchers.forEach((f) => f())
if (web) {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); waiting = e as InstallPrompt; tell() })
  addEventListener('appinstalled', () => { waiting = null; tell() })
}
export const watchPrompt = (f: () => void) => { watchers.add(f); return () => { watchers.delete(f) } }
export const promptReady = () => waiting !== null
/** Vrací, jestli hráč přidání potvrdil. Nabídka jde použít jen jednou. */
export async function install() {
  const p = waiting
  if (!p) return false
  waiting = null
  await p.prompt()
  const ok = (await p.userChoice).outcome === 'accepted'
  tell()
  return ok
}
