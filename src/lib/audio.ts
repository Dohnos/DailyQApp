import { settings } from './storage.ts'

let ctx: AudioContext | null = null
export const audio = () => (ctx ??= new AudioContext())
function tone(freq: number, at: number, len: number, type: OscillatorType = 'triangle', vol = 0.16, to?: number) {
  const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + at
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len)
  o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + len + 0.02)
}
const SOUNDS = {
  tap: () => tone(520, 0, 0.07, 'triangle', 0.08),
  good: () => { tone(523, 0, 0.16); tone(659, 0.09, 0.16); tone(784, 0.18, 0.3) },
  near: () => { tone(494, 0, 0.16); tone(587, 0.1, 0.26) },
  bad: () => { tone(262, 0, 0.2, 'sine', 0.2); tone(208, 0.14, 0.34, 'sine', 0.2) },
  plant: () => tone(190, 0, 0.18, 'square', 0.12, 62),
  coin: () => { tone(988, 0, 0.09, 'triangle', 0.1); tone(1319, 0.07, 0.28, 'triangle', 0.12) },
  badge: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.34)),
}
export function play(name: keyof typeof SOUNDS) {
  if (!settings.sound.get()) return
  try { void audio().resume(); SOUNDS[name]() } catch { /* bez zvuku se hrát dá */ }
}
