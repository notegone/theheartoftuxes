#!/usr/bin/env node
/**
 * Encrypt the plaintext comments archive into the password-locked bundle
 * the static app loads at runtime (PBKDF2-SHA256 -> AES-256-GCM).
 *
 * Usage:
 *   HOTUXES_PASSWORD=*** node tools/encrypt-data.mjs
 *   node tools/encrypt-data.mjs --password <pw> [input.json] [output.enc.json]
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname as dirpath } from 'node:path'
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)

let password = process.env.HOTUXES_PASSWORD ?? ''
const rest = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--password') password = args[++i]
  else rest.push(args[i])
}
if (!password) {
  console.error('No password. Set HOTUXES_PASSWORD or pass --password <pw>.')
  process.exit(1)
}

const input = rest[0] ?? resolve(repoRoot, 'data/posts.json')
const output =
  rest[1] ?? resolve(repoRoot, 'app/public/data/posts.enc.json')

const ITERATIONS = 310_000 // OWASP 2024 recommendation for PBKDF2-SHA256

const plaintext = readFileSync(input)
const salt = randomBytes(16)
const iv = randomBytes(12)
const key = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha-256')
const cipher = createCipheriv('aes-256-gcm', key, iv)
const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final(), cipher.getAuthTag()])

mkdirSync(dirpath(output), { recursive: true })
writeFileSync(
  output,
  JSON.stringify({
    v: 1,
    kdf: { name: 'PBKDF2-SHA256', iterations: ITERATIONS, salt: salt.toString('base64') },
    iv: iv.toString('base64'),
    ct: encrypted.toString('base64'),
  }),
)
console.log(`encrypted ${plaintext.length} bytes -> ${output}`)