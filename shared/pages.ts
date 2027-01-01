import { normalize } from './scoring.ts'

/** Adresy obrazovek z menu. Hra podle nich mění odkaz v prohlížeči, server z nich skládá titulky a mapu webu. */
export const ORIGIN = 'https://ceskypepik.cz'
export type PageId = 'hul' | 'zebricek' | 'obchod' | 'profil'
export interface PageMeta { path: string; title: string; description: string; h1: string }
export const PAGES: Record<PageId, PageMeta> = {
  hul: { path: '/hul', title: 'Moje hůl a štítky z obcí | Český Pepík', h1: 'Hůl se štítky', description: 'Za každou projitou obec přibude na hůl turistický štítek, bronzový, stříbrný nebo zlatý. Prohlédni si sbírku a mapu míst, kudy jsi s Pepíkem šel.' },
  zebricek: { path: '/zebricek', title: 'Žebříček hráčů a krajů | Český Pepík', h1: 'Žebříček', description: 'Kdo má dnes nejvíc bodů a který kraj vede? Žebříček hráčů a krajů denního kvízu Český Pepík za den, týden, měsíc i celou cestu.' },
  obchod: { path: '/obchod', title: 'Krám s výbavou pro Pepíka | Český Pepík', h1: 'Krám', description: 'Klobouky, košile, batohy, hole a parťáci na cestu. Výbava pro Pepíka se kupuje za groše, které získáš jen hraním. Skutečné peníze nepotřebuješ.' },
  profil: { path: '/profil', title: 'Profil hráče a účet zdarma | Český Pepík', h1: 'Profil hráče', description: 'Založ si účet jen s přezdívkou a heslem, hraj za svůj kraj a měj své štítky, groše a mapu cest na všech zařízeních. Zdarma a bez e-mailu.' },
}
export const pathOf = (screen: string, who: string | null = null) =>
  screen === 'profil' && who ? `/profil/${encodeURIComponent(who)}` : Object.hasOwn(PAGES, screen) ? PAGES[screen as PageId].path : '/'
export function fromPath(path: string): { screen: PageId | 'domu'; who: string | null } {
  const [, first = '', nick] = path.split('/')
  if (!Object.hasOwn(PAGES, first)) return { screen: 'domu', who: null }
  let who: string | null = null
  if (first === 'profil' && nick) try { who = decodeURIComponent(nick) } catch { /* nesmyslná adresa otevře vlastní profil */ }
  return { screen: first as PageId, who }
}
/** „Loučná pod Klínovcem“ → „loucna-pod-klinovcem“ */
export const slugify = (s: string) => normalize(s).replaceAll(' ', '-')
