import { audio } from './audio.ts'
import { compose, RATE } from './tune.ts'

/** Skladba se jednou spočítá do paměti a pak se jen přehrává dokola. */
async function render(): Promise<AudioBuffer> {
  const { left, right } = await compose(() => new Promise((ok) => setTimeout(ok)))
  const b = new AudioBuffer({ numberOfChannels: 2, length: left.length, sampleRate: RATE })
  b.copyToChannel(left, 0); b.copyToChannel(right, 1)
  return b
}

let buffer: Promise<AudioBuffer> | null = null
let gain: GainNode | null = null, source: AudioBufferSourceNode | null = null
let wanted = false, level = 1
const VOLUME = 0.3
const fade = (to: number, sec: number) => { if (gain) { const t = gain.context.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(to, t, sec / 3) } }

export const music = {
  /** Volat až po ťuknutí hráče, jinak prohlížeč zvuk nepustí. */
  async start() {
    wanted = true
    try {
      const ctx = audio(); void ctx.resume()
      const b = await (buffer ??= render())
      if (!wanted) return
      if (!source) { gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); source = ctx.createBufferSource(); source.buffer = b; source.loop = true; source.connect(gain); source.start() }
      fade(VOLUME * level, 1.6)
    } catch { buffer = null }
  },
  stop() { wanted = false; fade(0, 0.4); const s = source; source = null; if (s) setTimeout(() => s.stop(), 900) },
  /** U otázek hraje tišeji, aby se dalo přemýšlet. */
  quiet(on: boolean) { level = on ? 0.55 : 1; if (wanted) fade(VOLUME * level, 1) },
  get playing() { return wanted },
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (wanted) fade(document.hidden ? 0 : VOLUME * level, 0.5) })
