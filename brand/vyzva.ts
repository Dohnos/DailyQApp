import './vyzva.css'

const SNOW = '<svg class="snih" viewBox="0 0 400 34" preserveAspectRatio="none"><path d="M6 22C2 8 22 4 40 9 58-1 92 1 108 9c22-9 52-8 70 0 20-9 54-9 72-1 18-9 50-8 66 1 20-8 48-7 60 0 16-4 24 6 18 15-3 8-14 9-19 2-6 8-20 9-27 1-10 9-28 6-34-2-14 9-36 6-46 0-10 10-30 12-38 2-14 6-34 6-44-1-10 9-28 9-36 1-14 8-38 7-48-1-8 9-24 11-32 2-14 8-34 7-42-1-8 6-20 4-22-5Z" fill="#fff" stroke="#1d2438" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
/** Šipka vychází z cedule a špičkou se dotýká kraje tlačítka v polovině jeho výšky. Druhá je její zrcadlový obraz. */
const ARROW = (side: string) => `<svg class="sipka ${side}" viewBox="0 0 84 84"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 6C14 34 26 54 66 54M48 34 70 54 48 74" stroke="#1d2438" stroke-width="17"/><path d="M22 6C14 34 26 54 66 54M48 34 70 54 48 74" stroke="#fff" stroke-width="9"/></g></svg>`
const STAR = (x: number, y: number, r: number, c: string) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0-10C1.500-3 3-1.500 10 0 3 1.500 1.500 3 0 10-1.500 3-3 1.500-10 0-3-1.500-1.500-3 0-10Z" fill="${c}" stroke="#1d2438" stroke-width="${2.6 / r}" stroke-linejoin="round"/>`
const STARS = `<svg class="hvezdy" viewBox="0 0 480 160">${STAR(14, 132, 1.3, '#f4b90a')}${STAR(466, 14, 1.5, '#f4b90a')}${STAR(446, 128, 0.9, '#fff')}</svg>`

/** Cedule „Hraj s námi!“ pro příběhy i konec videa. S hlavou počítá s plátnem .head, šipky míří na tlačítko, na které se v Instagramu položí nálepka s odkazem. */
export const callToPlay = (web: string, { snow = false, head = false, arrow = false, title = 'Hraj s námi!' } = {}) =>
  `<div class="vyzva${head ? ' shlavou' : ''}${arrow ? ' tlacitko' : ''}">${arrow ? '' : STARS}<div class="deska">${snow ? SNOW : ''}${head ? '<canvas class="head"></canvas>' : ''}<b>${title}</b></div><div class="stuha">${web}</div>${arrow ? ARROW('vlevo') + ARROW('vpravo') : ''}</div>`
