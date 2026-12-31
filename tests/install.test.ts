import { describe, expect, it } from 'vitest'
import { insideApp, phoneOf } from '../src/lib/install.ts'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15'

describe('hra na ploše', () => {
  it('pozná telefon', () => { expect([phoneOf(IPHONE, 5), phoneOf(ANDROID, 5), phoneOf(MAC, 5), phoneOf(MAC, 0), phoneOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10)]).toEqual(['ios', 'android', 'ios', null, null]) })
  it('pozná prohlížeč uvnitř Instagramu', () => { expect([insideApp(`${IPHONE} Instagram 410.0.0`), insideApp(IPHONE), insideApp(ANDROID)]).toEqual([true, false, false]) })
})
