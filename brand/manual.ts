import pkg from '../package.json'
import { drawBadge, setPortraitSource } from '../src/scene/badge.ts'
import { snapshot } from '../src/scene/PepikStage.ts'
import type { Season } from '../src/scene/kit.ts'
import { SKY, World } from '../src/scene/World.ts'

const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as [number, number, number]; return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number]; return ((x + 0.05) / (y + 0.05)).toFixed(1).replace('.', ',') }
const INK = '#1d2438'
const COLORS: [string, string, string, string][] = [
  ['Modrá', '#1c5fa8', '#ffffff', 'Otázka ze světa'], ['Červená', '#cf2a27', '#ffffff', 'Otázka z Česka, hlavní tlačítko'], ['Zelená', '#23804a', '#ffffff', 'Otázka z kraje, správná odpověď'], ['Žlutá', '#f4b90a', INK, 'Otázka z obce, výzvy'], ['Hnědá', '#8a5a2b', '#ffffff', 'Mapa a dřevo'],
  ['Inkoust', INK, '#ffffff', 'Text a obrysy'], ['Bílá', '#ffffff', INK, 'Tabule a karty'], ['Obloha', '#cfe6f0', INK, 'Pozadí krajiny'], ['Louka', '#79bb4c', INK, 'Zem v létě'], ['Logo červená', '#b51f1d', '#ffffff', 'Jen slovo Český v logu'],
]
document.getElementById('barvy')!.innerHTML = COLORS.map(([n, c, t, use], i) => `<div class="${i > 4 ? 'low' : ''}" style="background:${c};color:${t}"><b>${n}</b>${c.toUpperCase()}<br>RGB ${[1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)).join(' ')}<br>${use}<br>Kontrast ${contrast(c, t)}</div>`).join('')
document.getElementById('znacky')!.innerHTML = COLORS.slice(0, 5).map(([, c], i) => `<svg width="58" height="58" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="${INK}"/><path d="M1.8 1.8h20.4v20.4H1.8z" fill="#fff"/><path d="${i === 4 ? 'M12 5.5 19.5 18.5h-15z' : 'M1.8 8.4h20.4v7.2H1.8z'}" fill="${c}"/></svg>`).join('')
const box = document.getElementById('obdobi')!
for (const [s, name] of [['jaro', 'Jaro'], ['leto', 'Léto'], ['podzim', 'Podzim'], ['zima', 'Zima']] as [Season, string][]) {
  const f = document.createElement('figure'), c = document.createElement('canvas'), t = document.createElement('figcaption')
  c.width = c.height = 760; c.getContext('2d')!.drawImage(snapshot({}, s, 'cely', 760)!, 0, 0); t.textContent = name; f.style.background = SKY[s][1]; f.append(c, t); box.append(f)
}
const world = new World(document.createElement('canvas'), 'leto', { id: 'brand', name: 'Česko', landmark: 'syr' })
world.sleep(true); setPortraitSource((l, bare) => world.portrait(l, bare))
for (const tier of ['bronz', 'stribro', 'zlato'] as const) { const c = document.createElement('canvas'); drawBadge(c, 'Loštice', 'syr', tier); document.querySelector('.badges3')!.append(c) }
document.getElementById('verze')!.textContent = `Verze ${pkg.version}`
await document.fonts.ready
Object.assign(window, { ready: true, spill: () => [...document.querySelectorAll('section')].map((s, i) => [i + 1, s.scrollHeight - s.clientHeight, Math.round(Math.max(...[...s.children].map((c) => c.getBoundingClientRect().bottom)) - s.getBoundingClientRect().top)]) })
