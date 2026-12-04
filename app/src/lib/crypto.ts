export interface EncryptedArchive {
  v: 1
  kdf: { name: 'PBKDF2-SHA256'; iterations: number; salt: Uint8Array }
  iv: Uint8Array
  ct: Uint8Array
}

const encoder = new TextEncoder()

function bytesToB64(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}

export function b64ToBytes(b64: string): Uint8Array {
  const s = atob(b64)
  const bytes = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i)
  return bytes
}

/**
 * Decrypt a password-encrypted archive (PBKDF2-SHA256 -> AES-256-GCM).
 * Rejects on wrong password or tampered data (GCM auth tag failure).
 */
export async function decryptArchive(
  archive: EncryptedArchive,
  password: string,
  cryptoImpl: Crypto = globalThis.crypto,
): Promise<string> {
  const baseKey = await cryptoImpl.subtle.importKey(
    'raw',
    encoder.encode(password) as BufferSource,
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  const key = await cryptoImpl.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: archive.kdf.salt as BufferSource,
      iterations: archive.kdf.iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
  const plain = await cryptoImpl.subtle.decrypt(
    { name: 'AES-GCM', iv: archive.iv as BufferSource },
    key,
    archive.ct as BufferSource,
  )
  return new TextDecoder().decode(plain)
}

export { bytesToB64 }