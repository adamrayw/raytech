import { createHash, createHmac } from 'node:crypto'
import { isAbsolute } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export const CHAT_LIMIT = 10
export const CHAT_WINDOW_MS = 60_000

const memory = new Map<string, { start: number; count: number }>()

export function chatIdentity(network: string) {
  const secret = process.env.IMAGE_QUOTA_SECRET?.trim()
  if (secret && secret.length >= 32) {
    return createHmac('sha256', secret).update(`chat:${network}`).digest('hex')
  }
  return createHash('sha256').update(`chat:${network}`).digest('hex')
}

export function chatLimitPath() {
  const file = (process.env.CHAT_LIMIT_DB || process.env.IMAGE_QUOTA_DB)?.trim()
  return file && isAbsolute(file) ? file : null
}

export function allowInMemory(identity: string, limit = CHAT_LIMIT, now = Date.now()) {
  const bucket = memory.get(identity)
  if (!bucket || now - bucket.start >= CHAT_WINDOW_MS) {
    if (memory.size >= 4096) {
      for (const [key, value] of memory) {
        if (now - value.start >= CHAT_WINDOW_MS) memory.delete(key)
      }
    }
    memory.set(identity, { start: now, count: 1 })
    return true
  }
  if (bucket.count >= limit) return false
  bucket.count += 1
  return true
}

export function openChatLimit(path: string) {
  const db = new DatabaseSync(path)
  try {
    db.exec(`PRAGMA busy_timeout = 3000;
      CREATE TABLE IF NOT EXISTS chat_limit (
        identity TEXT PRIMARY KEY,
        window_start INTEGER NOT NULL,
        count INTEGER NOT NULL
      );`)
    const read = db.prepare('SELECT window_start, count FROM chat_limit WHERE identity = ?')
    const reset = db.prepare(`INSERT INTO chat_limit (identity, window_start, count) VALUES (?, ?, 1)
      ON CONFLICT(identity) DO UPDATE SET window_start = excluded.window_start, count = 1`)
    const bump = db.prepare('UPDATE chat_limit SET count = count + 1 WHERE identity = ? AND count < ?')
    const prune = db.prepare('DELETE FROM chat_limit WHERE window_start < ?')
    return {
      allow: (identity: string, limit = CHAT_LIMIT, now = Date.now()) => {
        db.exec('BEGIN IMMEDIATE')
        try {
          const row = read.get(identity) as { window_start: number; count: number } | undefined
          let allowed: boolean
          if (!row || now - row.window_start >= CHAT_WINDOW_MS) {
            reset.run(identity, now)
            allowed = true
          } else {
            allowed = Boolean(bump.run(identity, limit).changes)
          }
          prune.run(now - 2 * CHAT_WINDOW_MS)
          db.exec('COMMIT')
          return allowed
        } catch (error) {
          db.exec('ROLLBACK')
          throw error
        }
      },
      close: () => db.close(),
    }
  } catch (error) {
    db.close()
    throw error
  }
}
