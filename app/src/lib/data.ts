import { decryptArchive, b64ToBytes, type EncryptedArchive } from './crypto'
import type { Post } from './types'

/**
 * Fetch the password-encrypted archive and decrypt it in the browser.
 * Throws on network failure and on wrong password (GCM auth failure).
 */
export async function loadPosts(password: string): Promise<Post[]> {
  const res = await fetch('./data/posts.enc.json')
  if (!res.ok) {
    throw new Error(`Failed to load encrypted archive: ${res.status}`)
  }
  const a = (await res.json()) as {
    v: 1
    kdf: { name: string; iterations: number; salt: string }
    iv: string
    ct: string
  }
  const archive: EncryptedArchive = {
    v: 1,
    kdf: {
      name: 'PBKDF2-SHA256',
      iterations: a.kdf.iterations,
      salt: b64ToBytes(a.kdf.salt),
    },
    iv: b64ToBytes(a.iv),
    ct: b64ToBytes(a.ct),
  }
  const json = await decryptArchive(archive, password)
  return JSON.parse(json) as Post[]
}