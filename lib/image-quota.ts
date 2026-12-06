import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import { DatabaseSync } from 'node:sqlite'

export const IMAGE_LIMIT = 2

export function quotaNetwork(ip: string): string | null {
  if (isIP(ip) === 4) return ip
  if (isIP(ip) !== 6 || ip.includes('%')) return null
  const canonical = new URL(`http://[${ip}]/`).hostname.slice(1, -1)
  if (canonical.startsWith('::ffff:')) {
    const [high, low] = canonical.slice(7).split(':').map((part) => parseInt(part, 16))
    if (Number.isFinite(high) && Number.isFinite(low)) return `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`
  }
  const [before, after] = canonical.split('::')
  const left = before ? before.split(':') : []
  const right = after ? after.split(':') : []
  const groups = after === undefined ? left : [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right]
  return `${groups.slice(0, 4).join(':')}::/64`
}

export function quotaKey(network: string, secret: string) {
  return createHmac('sha256', secret).update(network).digest('hex')
}

export function openImageQuota(path: string) {
  const db = new DatabaseSync(path)
  try {
    db.exec('PRAGMA busy_timeout = 3000; CREATE TABLE IF NOT EXISTS image_quota (identity TEXT PRIMARY KEY, used INTEGER NOT NULL)')
    const count = db.prepare('SELECT used FROM image_quota WHERE identity = ?')
    const take = db.prepare(`INSERT INTO image_quota (identity, used) VALUES (?, 1)
      ON CONFLICT(identity) DO UPDATE SET used = used + 1 WHERE used < ? RETURNING used`)
    const giveBack = db.prepare('UPDATE image_quota SET used = MAX(used - 1, 0) WHERE identity = ? RETURNING used')
    return {
      release: (id: string) => Math.max(0, IMAGE_LIMIT - Number(giveBack.get(id)?.used ?? 0)),
      remaining: (id: string) => Math.max(0, IMAGE_LIMIT - Number(count.get(id)?.used ?? 0)),
      reserve: (id: string) => {
        const row = take.get(id, IMAGE_LIMIT)
        return row ? IMAGE_LIMIT - Number(row.used) : null
      },
      close: () => db.close(),
    }
  } catch (error) {
    db.close()
    throw error
  }
}
