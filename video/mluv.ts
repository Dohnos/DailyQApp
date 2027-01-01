// Namluví věty. Spouští ho vyrob.ts, vždy několik najednou, aby výběr z více pokusů netrval dlouho.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

export interface Order { cache: string; model: string; voice: number; speed: number; jobs: { text: string; file: string }[] }
interface Sherpa { OfflineTts: new (c: object) => { sampleRate: number; generate(r: object): { samples: Float32Array } } }

const { cache, model, voice, speed, jobs } = JSON.parse(readFileSync(0, 'utf8')) as Order
const f = (n: string) => join(cache, model, n)
const { OfflineTts } = createRequire(join(cache, 'package.json'))('sherpa-onnx-node') as Sherpa
const tts = new OfflineTts({ model: { supertonic: { durationPredictor: f('duration_predictor.int8.onnx'), textEncoder: f('text_encoder.int8.onnx'), vectorEstimator: f('vector_estimator.int8.onnx'), vocoder: f('vocoder.int8.onnx'), ttsJson: f('tts.json'), unicodeIndexer: f('unicode_indexer.bin'), voiceStyle: f('voice.bin') }, numThreads: 1, provider: 'cpu' } })
const rate = tts.sampleRate
for (const { text, file } of jobs) {
  const { samples } = tts.generate({ text, sid: voice, speed, generationConfig: { sid: voice, speed, numSteps: 14, extra: { lang: 'cs' } } })
  let a = samples.findIndex((x) => Math.abs(x) > 0.006), b = samples.findLastIndex((x) => Math.abs(x) > 0.006)
  if (a < 0) throw new Error(`Hlas větu nevyslovil: ${text}`)
  a = Math.max(0, a - rate * 0.05); b = Math.min(samples.length, b + rate * 0.08)
  const cut = samples.slice(a, b), k = 0.1 / Math.sqrt(cut.reduce((s, x) => s + x * x, 0) / cut.length)
  writeFileSync(file, Buffer.from(cut.map((x) => x * k).buffer))
}
console.log(rate)
