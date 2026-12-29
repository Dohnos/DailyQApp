import type { ReactNode } from 'react'
import type { Scope } from '../../shared/types.ts'

const I = ({ children, size = 24 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
export const SoundIcon = ({ on }: { on: boolean }) => <I><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />{on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}</I>
export const HelpIcon = () => <I><circle cx="12" cy="12" r="9.5" /><path d="M9.3 9.3a2.8 2.8 0 1 1 4 2.6c-.9.4-1.3 1-1.3 1.9M12 17.2v.1" /></I>
export const MapIcon = () => <I><path d="m3 6 6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5zM9 3.5V18m6-12v14.5" /></I>
export const StickIcon = () => <I><path d="M9 21.5V7a3.6 3.6 0 1 1 7.2 0" /><path d="M7 10.5h4v3.4H7zM7 15.6h4V19H7z" fill="currentColor" stroke="none" /></I>
export const CloseIcon = () => <I><path d="m6 6 12 12M18 6 6 18" /></I>
export const CheckIcon = () => <I size={26}><path d="m5 12.5 4.5 4.5L19 7" strokeWidth="3.2" /></I>
export const CrossIcon = () => <I size={26}><path d="m7 7 10 10M17 7 7 17" strokeWidth="3.2" /></I>
export const ShareIcon = () => <I><path d="M12 15V3.5M7.8 7.2 12 3l4.2 4.2M6 11.5H4.5v9h15v-9H18" /></I>
export const BulbIcon = () => <I size={22}><path d="M9.2 17.5h5.6M10 20.8h4M12 3a6 6 0 0 0-3.4 10.9c.5.4.8 1 .8 1.6v.2h5.2v-.2c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z" /></I>

export function ScopeIcon({ scope, size = 24 }: { scope: Scope; size?: number }) {
  switch (scope) {
    case 'svet': return <I size={size}><circle cx="12" cy="12" r="9" /><path d="M3.2 12h17.6M12 3c3 3 3.6 6 3.6 9s-.6 6-3.6 9c-3-3-3.6-6-3.6-9S9 6 12 3z" /></I>
    case 'cesko': return <I size={size}><path d="M5 21V3.5M5 4.5h15v10H5" /><path d="M5 4.5 12.5 9.5 5 14.5z" fill="currentColor" /></I>
    case 'kraj': return <I size={size}><path d="m2.5 19 6-10 4 6 2.4-3.4L21.5 19z" /><circle cx="17" cy="6.5" r="2" fill="currentColor" /></I>
    case 'obec': return <I size={size}><path d="M3.5 20.5V11L9 6.5l5.5 4.5v9.5zM14.5 20.5h6V13l-3-2.5-3 2.5M7.3 20.5v-5h3.4v5" /></I>
    case 'mapa': return <I size={size}><path d="M12 21.5s7-6.3 7-11.7a7 7 0 1 0-14 0c0 5.4 7 11.7 7 11.7z" /><circle cx="12" cy="9.7" r="2.5" fill="currentColor" /></I>
  }
}
export const SCOPE_NAME: Record<Scope, string> = { svet: 'Ze světa', cesko: 'Z Česka', kraj: 'Z kraje', obec: 'Přímo odsud', mapa: 'Hůl do mapy' }
