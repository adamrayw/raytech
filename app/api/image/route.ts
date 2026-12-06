import { isAbsolute } from 'node:path'
import { IMAGE_LIMIT, openImageQuota, quotaKey, quotaNetwork } from '@/lib/image-quota'

export const runtime = 'nodejs'
export const maxDuration = 120

const ENDPOINT = 'https://ai.helipod.io/v1/images/generations'
const MODEL = 'seedream-image-v5.0-flash'
const MAX_PROMPT = 2000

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

export function GET(request: Request) {
  const settings = config(request)
  if (!settings) return unavailable()
  try {
    return reply({ limit: IMAGE_LIMIT, remaining: withQuota(settings.file, (quota) => quota.remaining(settings.id)) })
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
      body: JSON.stringify({ model: MODEL, prompt }),
      signal: AbortSignal.timeout(105_000),
      cache: 'no-store',
      redirect: 'error',
    })
    if (!upstream.ok) {
      const data = await upstream.json().catch(() => null)
      const code = data?.error?.code
      const knownCodes = ['insufficient_balance', 'invalid_api_key', 'invalid_size', 'invalid_n', 'unsupported_model', 'unsupported_parameter', 'rate_limit_exceeded', 'upstream_timeout']
      console.warn('[image] Helipod rejected request', {
        status: upstream.status,
        code: knownCodes.includes(code) ? code : 'unclassified',
      })
      return failed('Helipod tidak bisa membuat gambar ini. Jatah tidak berkurang.')
    }
    const data = await upstream.json()
    const image = data?.data?.[0]
    if (typeof image?.url !== 'string') throw new Error('Missing image URL')
    const url = new URL(image.url)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid image URL')
    return reply({ imageUrl: url.href, ...count })
  } catch {
    return failed('Gambar belum berhasil dibuat. Jatah tidak berkurang.')
  }
}
