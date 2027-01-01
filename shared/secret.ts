// Běží stejně v prohlížeči i v Cloudflare Workeru.
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('')
export const randomHex = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)))
export const sha256 = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
/** Workers dovolují nejvýš 100 000 kol PBKDF2. */
export async function hashPassword(password: string, salt: string) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100_000 }, key, 256))
}
export function sameHash(a: string, b: string) {
  let d = a.length ^ b.length
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

// Bez I, L, O a U, aby se kód dal bez chyby opsat z papíru.
const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
/** Záchranný kód k zapomenutému heslu: 80 náhodných bitů ve tvaru XXXX-XXXX-XXXX-XXXX. */
export const newRescueCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => LETTERS[b & 31]).join('').replace(/.{4}(?=.)/g, '$&-')
/** Odpustí malá písmena, mezery, pomlčky i záměnu O za 0 a I, L za 1. Vrací null, když to kód být nemůže. */
export function rescueKey(code: unknown): string | null {
  if (typeof code !== 'string' || code.length > 60) return null
  const k = code.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  return k.length === 16 && [...k].every((c) => LETTERS.includes(c)) ? k : null
}
export const hashRescue = (owner: string, key: string) => sha256(`zachrana:${owner}:${key}`)
