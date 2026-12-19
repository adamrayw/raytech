import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { allowInMemory, openChatLimit } from '../lib/chat-limit.ts'

test('limits each identity per fixed window and resets after it', () => {
  const directory = mkdtempSync(join(tmpdir(), 'raytech-chat-'))
  const file = join(directory, 'limit.sqlite')
  const start = 1_000_000
  try {
    const first = openChatLimit(file)
    const second = openChatLimit(file)
    try {
      assert.equal(first.allow('a', 2, start), true)
      assert.equal(first.allow('a', 2, start + 5), true)
      assert.equal(second.allow('a', 2, start + 6), false)
      assert.equal(second.allow('b', 2, start + 6), true)
      assert.equal(first.allow('a', 2, start + 60_000), true)
      assert.equal(first.allow('a', 2, start + 60_001), true)
      assert.equal(second.allow('a', 2, start + 60_002), false)
    } finally {
      second.close()
      first.close()
    }
  } finally {
    rmSync(directory, { recursive: true })
  }
})

test('keeps a per-process window when no database is configured', () => {
  const identity = `test-${process.pid}-${Date.now()}`
  const start = 2_000_000
  assert.equal(allowInMemory(identity, 1, start), true)
  assert.equal(allowInMemory(identity, 1, start + 1), false)
  assert.equal(allowInMemory(identity, 1, start + 60_000), true)
})
