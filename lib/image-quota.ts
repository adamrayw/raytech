import { createHmac, randomUUID } from 'node:crypto'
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

type Job = { id: string; upstream: string; state: 'processing' | 'succeeded' | 'failed'; result: string | null; created: number }

export function openImageQuota(path: string) {
  const db = new DatabaseSync(path)
  try {
    db.exec(`PRAGMA busy_timeout = 3000;
      CREATE TABLE IF NOT EXISTS image_quota (identity TEXT PRIMARY KEY, used INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS image_jobs (
        id TEXT PRIMARY KEY, identity TEXT NOT NULL, upstream TEXT NOT NULL,
        state TEXT NOT NULL DEFAULT 'processing', result TEXT, next_check INTEGER NOT NULL DEFAULT 0,
        created INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS image_jobs_owner ON image_jobs(identity, state);`)
    const count = db.prepare('SELECT used FROM image_quota WHERE identity = ?')
    const take = db.prepare(`INSERT INTO image_quota (identity, used) VALUES (?, 1)
      ON CONFLICT(identity) DO UPDATE SET used = used + 1 WHERE used < ? RETURNING used`)
    const giveBack = db.prepare('UPDATE image_quota SET used = MAX(used - 1, 0) WHERE identity = ? RETURNING used')
    const job = db.prepare('SELECT id, upstream, state, result, created FROM image_jobs WHERE identity = ? AND id = ?')
    const finish = db.prepare(`UPDATE image_jobs SET state = ?, result = ?
      WHERE identity = ? AND id = ? AND state = 'processing' RETURNING id`)
    const remaining = (id: string) => Math.max(0, IMAGE_LIMIT - Number(count.get(id)?.used ?? 0))
    const expiry = 7 * 24 * 60 * 60 * 1000
    return {
      track: (owner: string, upstream: string) => {
        const id = randomUUID()
        db.prepare("DELETE FROM image_jobs WHERE state != 'processing' AND created < ?").run(Date.now() - expiry)
        db.prepare('INSERT INTO image_jobs (id, identity, upstream, created) VALUES (?, ?, ?, ?)').run(id, owner, upstream, Date.now())
        return id
      },
      job: (owner: string, id: string) => job.get(owner, id) as Job | undefined,
      pendingJobs: (owner: string) => db.prepare("SELECT id, upstream, state, result, created FROM image_jobs WHERE identity = ? AND state = 'processing' LIMIT 2").all(owner) as Job[],
      claimCheck: (owner: string, id: string) => {
        const now = Date.now()
        return Boolean(db.prepare("UPDATE image_jobs SET next_check = ? WHERE identity = ? AND id = ? AND state = 'processing' AND next_check <= ?").run(now + 12_000, owner, id, now).changes)
      },
      finish: (owner: string, id: string, state: 'succeeded' | 'failed', result: string) => {
        db.exec('BEGIN IMMEDIATE')
        try {
          if (finish.get(state, result, owner, id) && state === 'failed') giveBack.get(owner)
          db.exec('COMMIT')
        } catch (error) {
          db.exec('ROLLBACK')
          throw error
        }
      },
      remaining,
      release: (id: string) => Math.max(0, IMAGE_LIMIT - Number(giveBack.get(id)?.used ?? 0)),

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
