import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { openImageQuota, quotaKey, quotaNetwork } from '../lib/image-quota.ts'

test('normalizes IPv4, mapped IPv4, and IPv6 networks', () => {
  assert.equal(quotaNetwork('::ffff:192.0.2.9'), '192.0.2.9')
  assert.equal(quotaNetwork('2001:0db8:1:02:abcd::1'), quotaNetwork('2001:db8:1:2::53'))
  assert.notEqual(quotaNetwork('2001:db8:1:2::1'), quotaNetwork('2001:db8:1:3::1'))
  assert.equal(quotaNetwork('192.0.2.9, 192.0.2.10'), null)
  assert.equal(quotaNetwork('fe80::1%eth0'), null)
})

test('shares two attempts across connections and keeps them after reopen', () => {
  const directory = mkdtempSync(join(tmpdir(), 'raytech-image-'))
  const file = join(directory, 'quota.sqlite')
  const a = quotaKey('192.0.2.9', 'test-secret')
  const b = quotaKey('192.0.2.10', 'test-secret')
  try {
    const first = openImageQuota(file)
    const second = openImageQuota(file)
    try {
      assert.equal(first.remaining(a), 2)
      assert.equal(first.reserve(a), 1)
      assert.equal(second.reserve(a), 0)
      assert.equal(first.reserve(a), null)
    } finally {
      second.close()
      first.close()
    }
    const reopened = openImageQuota(file)
    try {
      assert.equal(reopened.remaining(a), 0)
      assert.equal(reopened.remaining(b), 2)
      assert.equal(reopened.release(a), 1)
      assert.equal(reopened.reserve(a), 0)
      assert.equal(reopened.release(a), 1)
      assert.equal(reopened.release(a), 2)
      assert.equal(reopened.release(a), 2)

      assert.equal(reopened.reserve(a), 1)
      assert.equal(reopened.reserve(a), 0)
      const success = reopened.track(a, 'req_success')
      const failure = reopened.track(a, 'req_failure')
      assert.equal(reopened.job(b, success), undefined)
      assert.equal(reopened.claimCheck(b, success), false)
      assert.equal(reopened.claimCheck(a, success), true)
      assert.equal(reopened.claimCheck(a, success), false)
      assert.equal(reopened.pendingJobs(a).length, 2)
      reopened.finish(a, success, 'succeeded', 'https://example.test/image.png')
      reopened.finish(a, failure, 'failed', 'Refused')
      reopened.finish(a, failure, 'failed', 'Duplicate poll')
      assert.equal(reopened.remaining(a), 1)
      assert.equal(reopened.pendingJobs(a).length, 0)
      assert.equal(reopened.job(a, failure).result, 'Refused')
    } finally {
      reopened.close()
    }
  } finally {
    rmSync(directory, { recursive: true })
  }
})
