// Výběr a úprava Pepíkova hlasu. Model větu pokaždé řekne trochu jinak, proto se z několika pokusů bere nejživější.
type Wav = Float32Array

/** Výška hlasu v Hz po 20 ms, nula je ticho nebo neznělá hláska. */
export function pitch(x: Wav, rate: number) {
  // nižší vzorkování stačí a je mnohem rychlejší
  const by = Math.floor(rate / 7000), sr = rate / by, y = new Float32Array(Math.floor(x.length / by))
  for (let i = 0; i < y.length; i++) { let s = 0; for (let k = 0; k < by; k++) s += x[i * by + k]!; y[i] = s / by }
  const w = Math.floor(sr * 0.05), hop = Math.floor(sr * 0.02), lo = Math.floor(sr / 330), hi = Math.floor(sr / 75), out: number[] = []
  for (let a = 0; a + w + hi < y.length; a += hop) {
    let e = 0
    for (let i = a; i < a + w; i++) e += y[i]! ** 2
    let best = 0, lag = 0
    if (Math.sqrt(e / w) > 0.012) for (let k = lo; k <= hi; k++) {
      let c = 0, f = 0
      for (let i = a; i < a + w; i++) { c += y[i]! * y[i + k]!; f += y[i + k]! ** 2 }
      const r = c / Math.sqrt(e * f + 1e-9)
      // kratší perioda má přednost, jinak by vyšel tón o oktávu níž
      if (r > best * 1.04) { best = r; lag = k }
    }
    out.push(best > 0.6 ? sr / lag : 0)
  }
  return out
}
/** Jak moc se hlas při větě vlní, v půltónech. Jednotvárné čtení má málo, přehnané nebo rozbité hodně. */
export function melody(x: Wav, rate: number) {
  const p = pitch(x, rate).filter(Boolean).sort((a, b) => a - b)
  if (p.length < 8) return 0
  const mid = p[p.length >> 1]!, st = p.map((h) => 12 * Math.log2(h / mid)).filter((s) => Math.abs(s) < 11)
  return Math.sqrt(st.reduce((s, v) => s + v * v, 0) / st.length)
}
/** Nejživější pokus, který není nápadně delší ani kratší než ostatní. Ten bývá zadrhnutý nebo s polknutým slovem. */
export function liveliest(takes: Wav[], rate: number) {
  const len = takes.map((t) => t.length).sort((a, b) => a - b), mid = len[len.length >> 1]!
  const score = (t: Wav) => Math.min(4.6, melody(t, rate)) - 14 * Math.max(0, Math.abs(t.length / mid - 1) - 0.06)
  return takes.reduce((a, b) => (score(b) > score(a) ? b : a))
}
/** Kde v nahrávce končí jednotlivé části textu: odhad podle délky, posunutý do nejbližší odmlky. Vrací sekundy. */
export function seams(x: Wav, rate: number, parts: string[]) {
  const all = parts.reduce((s, p) => s + p.length + 2, 0), step = Math.floor(rate * 0.01), win = 6, sec = x.length / rate
  const loud = Array.from({ length: Math.floor(x.length / step) }, (_, i) => { let s = 0; for (let k = i * step; k < (i + 1) * step; k++) s += x[k]! ** 2; return Math.sqrt(s / step) })
  let chars = 0, last = 0
  return parts.slice(0, -1).map((p) => {
    chars += p.length + 2
    const guess = (chars / all) * sec
    let best = Infinity, at = guess
    for (let i = Math.floor(Math.max(last + 0.25, guess - 0.6) * 100); i < Math.min(sec - 0.2, guess + 0.6) * 100 && i + win < loud.length; i++) {
      const c = loud.slice(i, i + win).reduce((a, b) => a + b, 0) / win + 0.035 * Math.abs(i / 100 - guess)
      if (c < best) { best = c; at = (i + win) / 100 }
    }
    return (last = at)
  })
}
/** Zvuk hlasu pro ffmpeg: pryč dunění a huhňání, víc jasu, vyrovnaná hlasitost slov. */
export const VOICE_SOUND = 'highpass=f=85,equalizer=f=260:t=q:w=1:g=-2.5,equalizer=f=3200:t=q:w=0.9:g=3,highshelf=f=7000:g=4,acompressor=threshold=-22dB:ratio=2.6:attack=8:release=140:makeup=3dB,deesser=i=0.25,alimiter=limit=0.9:level=false'
