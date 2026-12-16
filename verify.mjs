import assert from 'node:assert/strict'
import { createHash, createPublicKey, verify } from 'node:crypto'
import { createReadStream, readFileSync } from 'node:fs'

const version = process.argv[2]
assert.match(version, /^\d{1,3}\.\d{1,3}\.\d{1,5}$/)
const key = createPublicKey({
  key: Buffer.from('MCowBQYDK2VwAyEAprtTZlYtWft3Rz4oCf2AOVeiGsQcNYJ8JIkTJoWjC/k=', 'base64'),
  format: 'der', type: 'spki'
})

for (const [platform, ext] of [['windows-x64','msi'], ['mac-arm64','pkg'], ['mac-arm64-dmg','dmg']]) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream('Scriber.' + ext)) hash.update(chunk)
  const payload = platform + ' ' + version + ' ' + hash.digest('hex')
  const manifest = readFileSync(platform + '.txt', 'utf8').trim()
  const signature = manifest.split(' ').at(-1)
  assert.equal(manifest, payload + ' ' + signature)
  assert(verify(null, Buffer.from(payload), key, Buffer.from(signature, 'base64')))
  console.log('Verified', payload)
}
