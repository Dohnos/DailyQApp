/** Všechny obrázky, které umí brand/vyrob.ts. Rozměr je v pixelech výsledku, kreslí se s hustotou 2. */
export interface Format { id: string; w: number; h: number; k: string }
const f = (id: string, w: number, h: number, k: string): Format => ({ id, w, h, k })

export const STATIC: Format[] = [
  f('profilovka', 1080, 1080, 'Profilová fotka pro všechny sítě, počítá s kruhovým ořezem'),
  f('facebook-titulka', 1640, 624, 'Titulní fotka stránky na Facebooku'),
  f('youtube-banner', 2560, 1440, 'Banner kanálu, důležité je uprostřed v pásu 1546 × 423'),
  f('x-hlavicka', 1500, 500, 'Hlavička profilu na X'),
  f('prispevek-1', 1080, 1350, 'Úvodní příspěvek: o co jde'),
  f('prispevek-2', 1080, 1350, 'Úvodní příspěvek: jak se hraje'),
  f('prispevek-3', 1080, 1350, 'Úvodní příspěvek: co se sbírá'),
  f('vyber-hra', 1080, 1920, 'Obálka výběru příběhů: Jak hrát'),
  f('vyber-obce', 1080, 1920, 'Obálka výběru příběhů: Obce'),
  f('vyber-stitky', 1080, 1920, 'Obálka výběru příběhů: Štítky'),
  f('vyber-zebricek', 1080, 1920, 'Obálka výběru příběhů: Žebříček'),
  f('banner-300x250', 600, 500, 'Reklamní banner 300 × 250'),
  f('banner-300x600', 600, 1200, 'Reklamní banner 300 × 600'),
  f('banner-728x90', 1456, 180, 'Reklamní banner 728 × 90'),
  f('banner-970x250', 1940, 500, 'Reklamní banner 970 × 250'),
]
/** Ikony a náhled odkazu, které patří přímo k webu. */
export const WEBSITE: Format[] = [
  f('og', 1200, 630, 'Náhled odkazu ve zprávách a na sítích'),
  f('pepik-u-cedule', 1600, 640, 'Obrázek bez textu na stránku o hře'),
  f('ikona-512', 512, 512, 'Ikona aplikace'),
  f('ikona-maska-512', 512, 512, 'Ikona pro Android, který si ji sám ořízne'),
]
/** Zimní příspěvky ke startu profilu. */
export const START: Format[] = [
  f('start-1', 1080, 1350, 'Start profilu: mapa celé cesty'),
  f('start-2', 1080, 1350, 'Start profilu: odkud jsi?'),
]
/** Denní sada pro jednu obec. */
export const DAILY: Format[] = [
  f('prispevek', 1080, 1350, 'Příspěvek s otázkou A/B'),
  f('story-rano', 1080, 1920, 'Ranní příběh s místem na nálepku ankety'),
  f('story-vecer', 1080, 1920, 'Večerní příběh s odpovědí a obrysem zítřejší obce'),
]
