/**
 * „Kudy dál, Pepíku“ – vlastní poutnická melodie složená pro tuhle hru.
 * Kytara a basa jsou Karplusova–Strongova struna, k tomu hvízdání, tahací harmonika a kroky.
 * Vše se počítá čistě v poli čísel. Konec se přelévá do začátku, takže smyčka nemá šev.
 */
const BPM = 104
export const RATE = 24000
const BEAT = Math.round((60 / BPM) * RATE)
const A = ['G', 'G', 'C', 'G', 'G', 'Em', 'D', 'D', 'G', 'G', 'C', 'G', 'C', 'D', 'G', 'G']
const B = ['C', 'C', 'G', 'G', 'Am', 'D', 'G', 'G', 'C', 'C', 'G', 'Em', 'Am', 'D', 'G', 'D']
/** Basa, kvinta v base a trsátkované tóny (MIDI). */
const CHORD: Record<string, [number, number, number[]]> = {
  G: [43, 50, [59, 62, 67]], C: [48, 43, [60, 64, 67]], D: [50, 45, [57, 62, 66]], Em: [40, 47, [59, 64, 67]], Am: [45, 52, [60, 64, 69]],
}
/** Melodie: [takt, doba, délka v dobách, tón]. */
type Note = [number, number, number, number]
const line = (bars: string[]): Note[] => bars.flatMap((bar, i) => { let t = 0; return bar.split(' ').flatMap((x): Note[] => { const [n, d] = x.split(':'), len = +d!; const at = t; t += len; return n === '-' ? [] : [[i, at, len, +n!]] }) })
const TUNE_A = line([
  '74:1.5 71:.5 74:1 79:1', '78:.5 76:.5 74:2 -:1', '76:1.5 72:.5 76:1 79:1', '74:3 -:1',
  '74:1.5 71:.5 74:1 79:1', '83:1 79:1 76:2', '78:1 76:1 74:1 73:1', '74:3 -:1',
  '74:1.5 71:.5 74:1 79:1', '78:.5 76:.5 74:2 71:1', '72:1 76:1 79:1.5 76:.5', '74:2 71:1 74:1',
  '76:1 79:1 84:1.5 83:.5', '81:1 78:1 74:1 78:1', '79:3 -:1', '-:4',
])
const TUNE_B = line([
  '79:2 76:1 79:1', '84:3 83:1', '83:1.5 81:.5 79:2', '74:3 -:1', '76:1 72:1 76:1 81:1', '79:1 78:1 76:1 78:1', '79:2 83:2', '79:3 -:1',
  '79:2 76:1 79:1', '84:2 88:2', '86:1.5 83:.5 79:2', '83:2 79:1 76:1', '76:1 81:1 84:1 81:1', '78:1 81:1 86:1 81:1', '79:3 -:1', '-:4',
])
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)


function pluck(midi: number, sec: number, bright: number, seed: number) {
  const n = Math.round(sec * RATE), out = new Float32Array(n), period = RATE / hz(midi), size = Math.floor(period - 0.5), frac = period - 0.5 - size
  const ring = new Float32Array(size + 1); let h = seed * 7919 + midi, soft = 0, last = 0
  for (let i = 0; i <= size; i++) { h = (Math.imul(h, 1103515245) + 12345) & 0x7fffffff; soft += (h / 0x3fffffff - 1 - soft) * bright; ring[i] = soft }
  for (let i = 0, k = 0; i < n; i++) {
    const a = ring[k]!, k1 = k === size ? 0 : k + 1, v = a + (ring[k1]! - a) * (1 - frac)
    out[i] = v * Math.min(1, (n - i) / 1200)
    ring[k] = (v + last) * 0.4981; last = v; k = k1
  }
  return out
}

/** `rest` se volá mezi takty, aby výpočet nezasekl hru. */
export async function compose(rest: () => Promise<unknown> = async () => {}) {
  const form = [...A, ...B, ...A], n = form.length * 4 * BEAT
  const L = new Float32Array(n), R = new Float32Array(n), send = new Float32Array(n)
  type Bus = [left: number, right: number, room: number]
  const bus = (vol: number, pan: number, room: number): Bus => [vol * Math.cos(((pan + 1) * Math.PI) / 4) * 1.41, vol * Math.sin(((pan + 1) * Math.PI) / 4) * 1.41, vol * room]
  const guitar = bus(0.62, -0.28, 0.3), bass = bus(0.85, 0.05, 0.06), whistle = bus(0.13, 0.2, 0.75), reed = bus(0.034, 0.38, 0.6), step = bus(0.3, 0, 0.15)
  const put = (b: Bus, i: number, v: number) => { if (i >= n) i -= n; L[i]! += v * b[0]; R[i]! += v * b[1]; send[i]! += v * b[2] }
  const cache = new Map<string, Float32Array>()
  const string = (b: Bus, midi: number, at: number, sec: number, vol: number, bright: number) => {
    const key = `${midi}|${sec}|${bright}|${Math.floor(at / 977) % 3}`
    let w = cache.get(key); if (!w) cache.set(key, (w = pluck(midi, sec, bright, 1 + (Math.floor(at / 977) % 3))))
    const from = Math.round(at)
    for (let i = 0; i < w.length; i++) put(b, from + i, w[i]! * vol)
  }
  let seed = 42
  const noise = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1 }
  const thud = new Float32Array(2600); { let l = 0; for (let i = 0; i < thud.length; i++) { l += (noise() - l) * 0.18; thud[i] = l * Math.exp(-i / 520) * 2.4 } }
  const wave = Float32Array.from({ length: 1025 }, (_, i) => { let v = 0; for (let k = 1; k <= 7; k++) v += Math.sin((i / 1024) * 2 * Math.PI * k) / (k ** 1.35); return v })

  for (const [bar, name] of form.entries()) {
    const t = bar * 4 * BEAT, [lo, fifth, tones] = CHORD[name]!
    string(bass, lo, t, 1.6, 0.9, 0.3); string(bass, fifth, t + 2 * BEAT, 1.4, 0.7, 0.3)
    // prsty chodí střídavě, lehce zhoupnuté
    ;[0, 1, 2, 1, 0, 1, 2, 1].forEach((k, i) => string(guitar, tones[k]!, t + (Math.floor(i / 2) + (i % 2 ? 0.56 : 0)) * BEAT + 140 * (i % 3), 1.5, i % 4 === 0 ? 0.62 : 0.42, 0.55))
    if (bar % 16 === 15) [62, 64, 66].forEach((m, i) => string(guitar, m, t + (2.5 + i * 0.5) * BEAT, 1.2, 0.6, 0.6))
    for (const b of [0, 2]) for (let i = 0; i < thud.length; i++) put(step, t + b * BEAT + i, thud[i]! * (b ? 0.6 : 0.85))
    // harmonika ve střední sloce
    if (bar >= 16 && bar < 32) for (const m of tones) for (const cents of [-6, 5]) {
      const inc = (hz(m) * 2 ** (cents / 1200) * 1024) / RATE; let p = cents * 40 + 300
      for (let i = 0, end = 4 * BEAT; i < end; i++) { p += inc; if (p >= 1024) p -= 1024; const k = p | 0; put(reed, t + i, (wave[k]! + (wave[k + 1]! - wave[k]!) * (p - k)) * Math.min(1, i / 8000, (end - i) / 6000)) }
    }
    await rest()
  }
  const sing = async (tune: Note[], from: number, vol: number) => {
    for (const [bar, beat, len, m] of tune) {
      const t = Math.round(((from + bar) * 4 + beat) * BEAT) + 280, dur = Math.round(len * BEAT * 0.93), f = hz(m); let ph = 0, air = 0
      for (let i = 0; i < dur; i++) {
        const s = i / RATE, vib = Math.sin(s * 33.3) * Math.min(1, s / 0.5) * (len > 1 ? 0.009 : 0.003), glide = 1 - 0.028 * Math.exp(-s / 0.022)
        ph += (f * glide * (1 + vib) * 2 * Math.PI) / RATE; air += (noise() - air) * 0.5
        put(whistle, t + i, (Math.sin(ph) + 0.06 * Math.sin(2 * ph) + air * 0.045) * vol * Math.min(1, i / 1100, (dur - i) / 2000))
      }
      if (from === 16) string(guitar, m - 12, t, 1.3, 0.34, 0.7)
    }
    await rest()
  }
  // první půlka je jen kytara a kroky, pak se přidá hvízdání
  await sing(TUNE_A.filter(([b]) => b >= 8), 0, 1); await sing(TUNE_B, 16, 0.92); await sing(TUNE_A, 32, 1)

  // malý dřevěný prostor: čtyři zpoždění se zpětnou vazbou na každou stranu
  for (const [out, sizes] of [[L, [887, 1031, 1187, 1361]], [R, [911, 1069, 1153, 1327]]] as const) {
    const lines = sizes.map((x) => new Float32Array(x)), at = [0, 0, 0, 0], low = [0, 0, 0, 0], warm = RATE * 2
    for (let i = -warm; i < n; i++) {
      const x = send[i < 0 ? n + i : i]!; let sum = 0
      for (let k = 0; k < 4; k++) { const d = lines[k]!, j = at[k]!, y = d[j]!; low[k] = y * 0.7 + low[k]! * 0.3; d[j] = x + low[k]! * 0.8; at[k] = j + 1 === d.length ? 0 : j + 1; sum += y }
      if (i >= 0) out[i]! += sum * 0.2
      if (i % 200_000 === 0) await rest()
    }
  }
  let peak = 0
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]!), Math.abs(R[i]!))
  for (let i = 0; i < n; i++) { L[i]! *= 0.85 / peak; R[i]! *= 0.85 / peak }
  return { left: L, right: R }
}
