import type { ReactNode } from 'react'
import type { Scope } from '../../shared/types.ts'

// Plné tvary jako piktogramy na rozcestnících.
const I = ({ children, size = 26 }: { children: ReactNode; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{children}</svg>
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'square' } as const

export const PathIcon = () => <I><path d="M11 2h2v2.500h6.500L22 7l-2.500 2.500H13V12h-2v-1H4.500L2 8.500 4.500 6H11z" /><path d="M11 13h2v9h-2z" /></I>
export const StickIcon = () => <I><path d="M8.200 22V7.200a4.700 4.700 0 0 1 9.400 0V9h-2.700V7.200a2 2 0 0 0-4 0V22z" /><path d="M6.600 10.200h5.900v3.600H6.600zM6.600 15.200h5.900v3.600H6.600z" /></I>
export const BoardIcon = () => <I><path d="M8.700 5h6.600v17H8.700zM1.500 11h6v11h-6zM16.500 14h6v8h-6zM12 0l1.100 1.900 2.100.4-1.500 1.500.2 1L12 4.300z" /></I>
export const ShopIcon = () => <I><path d="M3 3h18l1.500 6a3 3 0 0 1-5.200 1.800 3.400 3.400 0 0 1-5.300 0 3.400 3.400 0 0 1-5.300 0A3 3 0 0 1 1.500 9z" /><path d="M3.500 13.300h17V22H14v-5.500h-4V22H3.500z" /></I>
/** Pepíkův klobouk a knír. */
export const HeadIcon = () => <I><path d="M7.500 7.300 8.600 2.500h6.800l1.100 4.800 5 1.200v2h-19v-2z" /><path d="M5.200 12h13.600c.3 5.800-2.600 10-6.800 10s-7.100-4.200-6.800-10zm6.800 4.700c-1.200-1.300-3.300-1.200-4.700.8 1.700 1 3.700.9 4.700-.1 1 1 3 1.100 4.700.1-1.400-2-3.500-2.100-4.700-.8z" fillRule="evenodd" /></I>
export const SoundIcon = ({ on }: { on: boolean }) => <I><path d="M9.500 3.500 20 1.500v14.700a3.300 2.700 0 1 1-2.500-2.500V7L12 8v10.800a3.300 2.700 0 1 1-2.500-2.500z" opacity={on ? 1 : 0.45} />{!on && <path d="m2.500 3.500 19 18" {...line} />}</I>
export const HelpIcon = () => <I><path d="M7.500 8.200C7.500 5.200 9.300 3 12.200 3s4.800 1.800 4.800 4.400c0 3.700-3.600 4-3.600 7.100h-3c0-4 3.300-4.800 3.300-6.900 0-1.100-.6-1.800-1.600-1.800s-1.700.9-1.700 2.400zM10.200 17h3.400v3.500h-3.400z" /></I>
export const CloseIcon = () => <I><path d="m6 6 12 12M18 6 6 18" {...line} /></I>
export const BackIcon = () => <I><path d="M22 10v4H11v5L2 12l9-7v5z" /></I>
export const CheckIcon = () => <I><path d="m5 12.500 4.500 4.500L19 7" {...line} strokeWidth="3.600" /></I>
export const CrossIcon = () => <I><path d="m7 7 10 10M17 7 7 17" {...line} strokeWidth="3.600" /></I>
export const ShareIcon = () => <I><path d="M2 4h20v16H2zm2.500 2.500 7.500 6 7.500-6z" fillRule="evenodd" /></I>
export const InstagramIcon = () => <I><path d="M7.500 2.500h9a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5z" {...line} strokeWidth="2.200" /><circle cx="12" cy="12" r="4.300" {...line} strokeWidth="2.200" /><circle cx="17.200" cy="6.800" r="1.400" /></I>
export const FacebookIcon = () => <I><path fillRule="evenodd" d="M12 1.500a10.500 10.500 0 0 0-1.700 20.860V15H7.700v-3h2.600V9.700c0-2.600 1.550-4.050 3.930-4.050 1.140 0 2.330.2 2.330.2V8.400h-1.310c-1.290 0-1.700.8-1.700 1.620V12h2.900l-.46 3h-2.440v7.360A10.500 10.500 0 0 0 12 1.500z" /></I>
export const SaveIcon = () => <I><path d="M12 3v11.500M7.500 10.500 12 15l4.500-4.500M4 20h16" {...line} strokeWidth="2.200" /></I>
/** Sdílení, jak ho kreslí iPhone. */
export const SendIcon = () => <I><path d="M12 15V2.800M7.500 7 12 2.500 16.500 7M8 10.500H5v11h14v-11h-3" {...line} strokeWidth="2.200" /></I>
export const AddIcon = () => <I><path d="M3.500 3.500h17v17h-17zM12 7.500v9M7.500 12h9" {...line} strokeWidth="2.200" /></I>
export const DotsIcon = () => <I><path d="M10 3h4v4h-4zM10 10h4v4h-4zM10 17h4v4h-4z" /></I>
export const BulbIcon = () => <I size={22}><path d="M12 1.500a7 7 0 0 0-4 12.800V17h8v-2.700a7 7 0 0 0-4-12.800zM8.500 18.500h7V20l-1.500 2h-4l-1.500-2z" /></I>
export const FlameIcon = () => <I size={20}><path d="M12.500 1c.8 4 5.900 6.200 5.900 12.200A6.600 6.600 0 0 1 12 20a6.600 6.600 0 0 1-6.400-6.800c0-2.700 1.300-4.500 2.500-5.700.2 1.700.9 2.700 1.900 3.100C9.700 6.900 10.400 3.300 12.500 1zM3 21h18v2H3z" /></I>
/** Vláček na větu, kam se dnes jede. */
export const TrainIcon = () => <I size={24}><path fillRule="evenodd" d="M7 2h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm0 3v5h10V5zm1 7.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zm8 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM6.500 19h3L8 22H5zm8 0h3l1.500 3h-3z" /></I>
/** Groš: mince s vyraženým P. */
export const Coin = ({ size = 22 }: { size?: number }) => <svg className="coin" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1d2438" /><circle cx="12" cy="12" r="9.300" fill="#f4b90a" /><path d="M12 2.700a9.300 9.300 0 0 0-6.600 15.900L18.600 5.400A9.300 9.300 0 0 0 12 2.700z" fill="#ffd964" /><path d="M8.700 6.500h4a3.500 3.500 0 0 1 0 7h-1.400v4H8.700zm2.600 2.300v2.400h1.200a1.200 1.200 0 0 0 0-2.400z" fill="#1d2438" fillRule="evenodd" /></svg>

const COLOR: Record<Scope, string> = { svet: '#1c5fa8', cesko: '#cf2a27', kraj: '#23804a', obec: '#f4b90a', mapa: '#8a5a2b' }
/** Turistická značka: barevný pás mezi dvěma bílými. Poslední má trojúhelník, jaký vede na vrchol. */
export const Mark = ({ scope, size = 26 }: { scope: Scope; size?: number }) => (
  <svg className="trail" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M0 0h24v24H0z" fill="#1d2438" /><path d="M1.800 1.800h20.400v20.400H1.800z" fill="#fff" />
    {scope === 'mapa' ? <path d="M12 5.500 19.500 18.500h-15z" fill={COLOR.mapa} /> : <path d="M1.800 8.400h20.400v7.200H1.800z" fill={COLOR[scope]} />}
  </svg>
)
export const SCOPE_NAME: Record<Scope, string> = { svet: 'Ze světa', cesko: 'Z Česka', kraj: 'Z kraje', obec: 'Přímo odsud', mapa: 'Hůl do mapy' }
