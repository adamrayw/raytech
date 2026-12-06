import { isAbsolute } from 'node:path'
import { IMAGE_LIMIT, openImageQuota, quotaKey, quotaNetwork } from '@/lib/image-quota'

export const runtime = 'nodejs'
export const maxDuration = 120

const ENDPOINT = 'https://ai.helipod.io/v1/images/generations'
const MODEL = 'seedream-image-v5.0-flash'
const MAX_PROMPT = 2000
const JOB_DEADLINE_MS = 12 * 60_000

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

function config(request: Request) {
  const apiKey = process.env.HELIPOD_IMAGE_API_KEY?.trim() || process.env.HELIPOD_API_KEY?.trim()
  const file = process.env.IMAGE_QUOTA_DB?.trim()
  const secret = process.env.IMAGE_QUOTA_SECRET?.trim()
  const ip = process.env.IMAGE_TRUST_PROXY === '1' ? request.headers.get('x-raytech-client-ip')?.trim() :
    process.env.NODE_ENV === 'development' ? '127.0.0.1' : undefined
  const network = ip && quotaNetwork(ip)
  if (!apiKey || !file || !isAbsolute(file) || !secret || secret.length < 32 || !network) return null
  return { apiKey, file, id: quotaKey(network, secret) }
}

function withQuota<T>(file: string, run: (quota: ReturnType<typeof openImageQuota>) => T): T {
  const quota = openImageQuota(file)
  try { return run(quota) } finally { quota.close() }
}

function unavailable() {
  return reply({ error: 'Pembuatan gambar belum tersedia. Coba lagi nanti.' }, 503)
}

type Settings = NonNullable<ReturnType<typeof config>>
type Job = NonNullable<ReturnType<ReturnType<typeof openImageQuota>['job']>>

const genericFailure = 'Gambar belum berhasil dibuat.'
const knownErrors: Record<string, string> = {
  insufficient_balance: 'Pembuatan gambar sedang tidak tersedia karena saldo layanan habis. Coba lagi nanti.',
  invalid_api_key: 'Pembuatan gambar belum tersedia. Coba lagi nanti.',
  content_policy_violation: 'Deskripsi ini tidak bisa diproses. Coba ubah isinya.',
  content_filter: 'Deskripsi ini tidak bisa diproses. Coba ubah isinya.',
  rate_limit_exceeded: 'Terlalu banyak permintaan gambar. Coba lagi sebentar.',
  upstream_timeout: 'Pembuatan gambar melebihi batas waktu. Coba lagi nanti.',
  invalid_size: 'Ukuran gambar tidak didukung oleh model.',
  unsupported_model: 'Model gambar belum tersedia. Coba lagi nanti.',
}

function providerError(status: number, code: unknown) {
  const known = typeof code === 'string' && Object.hasOwn(knownErrors, code)
  console.warn('[image] Helipod rejected request', { status, code: known ? code : 'unclassified' })
  if (known) return knownErrors[code as string]
  if (status === 402) return knownErrors.insufficient_balance
  if (status === 401 || status === 403) return knownErrors.invalid_api_key
  if (status === 429) return knownErrors.rate_limit_exceeded
  if (status === 422) return knownErrors.content_filter
  return 'Gambar belum bisa dibuat. Coba lagi nanti.'
}

function imageUrl(value: unknown) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

async function checkJob(settings: Settings, job: Job) {
  const { file, id, apiKey } = settings
  if (!withQuota(file, (quota) => quota.claimCheck(id, job.id))) return
  const expireJob = () => {
    if (Date.now() - job.created < JOB_DEADLINE_MS) return false
    withQuota(file, (quota) => quota.finish(id, job.id, 'failed', 'Pembuatan gambar melebihi batas waktu.'))
    return true
  }
  let response: Response
  try {
    response = await fetch(`${ENDPOINT}/${encodeURIComponent(job.upstream)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8_000),
      cache: 'no-store',
      redirect: 'error',
    })
  } catch {
    return !expireJob()
  }
  const data = await response.json().catch(() => null)
  if (response.status === 410 || data?.status === 'failed') {
    const error = response.status === 410 ? 'Tautan job sudah kedaluwarsa.' : providerError(response.status, data?.error?.code)
    withQuota(file, (quota) => quota.finish(id, job.id, 'failed', error))
    return
  }
  if (response.ok && data?.status === 'succeeded') {
    const url = imageUrl(data?.data?.[0]?.url)
    if (url) withQuota(file, (quota) => quota.finish(id, job.id, 'succeeded', url))
    else withQuota(file, (quota) => quota.finish(id, job.id, 'failed', genericFailure))
    return
  }
  if (expireJob()) return
  return !response.ok || data?.status !== 'processing'
}

export async function GET(request: Request) {
  const settings = config(request)
  if (!settings) return unavailable()
  const { file, id } = settings
  const jobId = new URL(request.url).searchParams.get('job')
  const count = () => ({ limit: IMAGE_LIMIT, remaining: withQuota(file, (quota) => quota.remaining(id)) })
  try {
    if (!jobId) {
      const pending = withQuota(file, (quota) => quota.pendingJobs(id))
      await Promise.all(pending.map((job) => checkJob(settings, job)))
      return reply(count())
    }
    const lookup = () => withQuota(file, (quota) => quota.job(id, jobId))
    let job = lookup()
    if (!job) return reply({ error: 'Job gambar tidak ditemukan.', ...count() }, 404)
    let statusDelayed: boolean | undefined
    if (job.state === 'processing') {
      statusDelayed = await checkJob(settings, job)
      job = lookup() ?? job
    }
    if (job.state === 'failed') {
      const message = job.result && !/helipod|seedream/i.test(job.result) ? job.result : genericFailure
      return reply({ error: `${message} Jatah dikembalikan.`, ...count() }, 502)
    }
    if (job.state === 'succeeded') return reply({ imageUrl: job.result, ...count() })
    return reply({ jobId, statusDelayed, ...count() }, 202)
  } catch {
    return unavailable()
  }
}

async function readPrompt(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > 16_384) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    const body = JSON.parse(text + decoder.decode())
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : ''
    return prompt && prompt.length <= MAX_PROMPT ? prompt : null
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site' || request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return reply({ error: 'Permintaan tidak valid.' }, 400)
  }
  const settings = config(request)
  if (!settings) return unavailable()
  const prompt = await readPrompt(request)
  if (!prompt) return reply({ error: 'Isi deskripsi gambar (maksimal 2.000 karakter).' }, 400)

  let remaining: number | null
  try {
    remaining = withQuota(settings.file, (quota) => quota.reserve(settings.id))
  } catch {
    return unavailable()
  }
  if (remaining === null) return reply({ error: 'Jatah membuat gambar untuk IP ini sudah habis.', limit: IMAGE_LIMIT, remaining: 0 }, 429)
  const count = { limit: IMAGE_LIMIT, remaining }

  const failed = (message: string) => {
    try {
      const remaining = withQuota(settings.file, (quota) => quota.release(settings.id))
      return reply({ error: message, limit: IMAGE_LIMIT, remaining }, 502)
    } catch {
      console.error('[image] Failed to release quota reservation')
      return reply({ error: 'Gambar gagal dibuat dan jatah belum bisa dikembalikan. Coba cek lagi nanti.' }, 503)
    }
  }

  try {
    const upstream = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${settings.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt, async: true }),
      signal: AbortSignal.timeout(25_000),
      cache: 'no-store',
      redirect: 'error',
    })
    if (!upstream.ok) {
      const data = await upstream.json().catch(() => null)
      return failed(`${providerError(upstream.status, data?.error?.code)} Jatah dikembalikan.`)
    }
    const data = await upstream.json()
    if (upstream.status === 202 || data?.status === 'processing') {
      if (typeof data?.id !== 'string' || !/^req_[a-zA-Z0-9_-]{1,120}$/.test(data.id)) throw new Error('Invalid Helipod job ID')
      const jobId = withQuota(settings.file, (quota) => quota.track(settings.id, data.id))
      return reply({ jobId, ...count }, 202)
    }
    if (data?.status === 'failed') return failed(`${providerError(upstream.status, data?.error?.code)} Jatah dikembalikan.`)
    const url = imageUrl(data?.data?.[0]?.url)
    if (!url) throw new Error('Missing image URL')
    return reply({ imageUrl: url, ...count })
  } catch {
    return failed('Gambar belum berhasil dibuat. Jatah tidak berkurang.')
  }
}
