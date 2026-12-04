import { describe, expect, it } from 'vitest'
import { webcrypto, randomBytes, pbkdf2Sync, createCipheriv } from 'crypto'
import { decryptArchive } from './crypto'

const PASSWORD = 'correct horse battery staple'
const ITERATIONS = 100_000 // low for test speed; production uses 310k

function toB64(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}

function fromB64(b64: string): Uint8Array {
  const s = atob(b64)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

// Mirror of tools/encrypt-data.mjs so tests verify real interop.
function encryptFixture(plaintext: string, password: string) {
  const salt = new Uint8Array(randomBytes(16))
  const iv = new Uint8Array(randomBytes(12))
  const key = new Uint8Array(pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha-256'))
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  // WebCrypto expects ciphertext||authTag; Node keeps the tag separate.
  const ct = new Uint8Array([
    ...new Uint8Array(cipher.update(plaintext, 'utf8')),
    ...new Uint8Array(cipher.final()),
    ...new Uint8Array(cipher.getAuthTag()),
  ])
  return {
    v: 1 as const,
    kdf: { name: 'PBKDF2-SHA256' as const, iterations: ITERATIONS, salt },
    iv,
    ct,
    saltB64: toB64(salt),
    ivB64: toB64(iv),
    ctB64: toB64(ct),
  }
}

const decrypt = (fx: ReturnType<typeof encryptFixture>, password: string) =>
  decryptArchive(
    { v: fx.v, kdf: fx.kdf, iv: fx.iv, ct: fx.ct },
    password,
    webcrypto as unknown as Crypto,
  )

describe('decryptArchive', () => {
  it('round-trips plaintext with the right password', async () => {
    const original = JSON.stringify([{ id: 'a', text: 'hello 世界' }])
    const fx = encryptFixture(original, PASSWORD)
    const out = await decrypt(fx, PASSWORD)
    expect(out).toBe(original)
  })

  it('rejects a wrong password', async () => {
    const fx = encryptFixture('secret data', PASSWORD)
    await expect(decrypt(fx, 'wrong password')).rejects.toThrow()
  })

  it('rejects tampered ciphertext', async () => {
    const fx = encryptFixture('secret data', PASSWORD)
    const bytes = new Uint8Array(fx.ct)
    bytes[0] ^= 0xff
    await expect(
      decrypt({ ...fx, ct: bytes }, PASSWORD),
    ).rejects.toThrow()
  })

  it('base64 round-trip matches the on-disk encoding', () => {
    expect(fromB64(toB64(new Uint8Array([1, 2, 250])))).toEqual(
      new Uint8Array([1, 2, 250]),
    )
  })
})