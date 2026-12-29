import { expect, it } from 'vitest'
import { compose, RATE } from '../src/lib/tune.ts'

it('hudba je bez chyb, nepřebuzená a nikde neutichne', async () => {
  const { left, right } = await compose()
  expect(left.length / RATE).toBeGreaterThan(90)
  const loud: number[] = []
  let peak = 0
  for (let s = 0; s + RATE * 2 <= left.length; s += RATE * 2) {
    let sum = 0
    for (let i = s; i < s + RATE * 2; i++) { peak = Math.max(peak, Math.abs(left[i]!), Math.abs(right[i]!)); sum += left[i]! ** 2 }
    loud.push(Math.sqrt(sum / (RATE * 2)))
  }
  expect(peak).toBeLessThanOrEqual(0.851)
  expect(Math.min(...loud)).toBeGreaterThan(0.03)
  expect(Math.max(...loud) / Math.min(...loud)).toBeLessThan(4)
}, 20000)
