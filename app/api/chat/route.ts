import { allowInMemory, chatIdentity, chatLimitPath, openChatLimit } from '@/lib/chat-limit'
import { quotaNetwork } from '@/lib/image-quota'

export const runtime = 'nodejs'
export const maxDuration = 120

const HELIPOD_URL = 'https://ai.helipod.io/v1/chat/completions'
const MAX_BODY_BYTES = 128 * 1024
const MAX_MESSAGES = 9
const MAX_MESSAGE_LENGTH = 4000
const UPSTREAM_TIMEOUT_MS = 110_000

type Message = { role: 'user' | 'assistant'; content: string }

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== 'object') return false
  const message = value as Record<string, unknown>
  return (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' && message.content.trim().length > 0 &&
    message.content.length <= MAX_MESSAGE_LENGTH
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

function claim(request: Request) {
  const ip = process.env.IMAGE_TRUST_PROXY === '1' ? request.headers.get('x-raytech-client-ip')?.trim() :
    process.env.NODE_ENV === 'development' ? '127.0.0.1' : undefined
  const identity = chatIdentity((ip && quotaNetwork(ip)) || 'unknown')
  const file = chatLimitPath()
  if (file) {
    try {
      const limiter = openChatLimit(file)
      try {
        return limiter.allow(identity)
      } finally {
        limiter.close()
      }
    } catch (cause) {
      console.warn('[chat] Rate limit store unavailable, using memory', cause instanceof Error ? cause.name : 'unknown')
    }
  }
  return allowInMemory(identity)
}

export async function POST(request: Request) {
  const apiKey = process.env.HELIPOD_API_KEY?.trim()
  if (!apiKey) return error('Chat belum tersedia.', 503)

  const reader = request.body?.getReader()
  if (!reader) return error('Pesan belum diisi.', 400)

  let body = ''
  let bytes = 0
  const decoder = new TextDecoder()
  let messages: unknown
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel()
        return error('Percakapan terlalu panjang.', 413)
      }
      body += decoder.decode(value, { stream: true })
    }
    messages = JSON.parse(body + decoder.decode())?.messages
  } catch {
    return error('Pesan tidak bisa dibaca.', 400)
  }

  if (!Array.isArray(messages) || messages.length > MAX_MESSAGES ||
      !messages.every(isMessage) || messages.at(-1)?.role !== 'user') {
    return error('Periksa isi dan panjang pesan, lalu coba lagi.', 400)
  }

  if (!claim(request)) return error('Terlalu banyak pesan. Coba lagi dalam satu menit.', 429)

  try {
    const upstream = await fetch(HELIPOD_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)]),
      body: JSON.stringify({
        model: process.env.HELIPOD_MODEL?.trim() || 'hy3',
        max_tokens: 1500,
        stream: true,
        messages: [
          { role: 'system', content: 'Kamu adalah Raytech Chat. Jawab sesuai bahasa pengguna. Gunakan bahasa yang natural dan katakan jika kamu tidak yakin.' },
          ...messages.map(({ role, content }) => ({ role, content })),
        ],
      }),
    })
    if (upstream.status === 429) return error('Layanan AI sedang sibuk. Coba lagi sebentar.', 429)
    if (!upstream.ok || !upstream.body) {
      await upstream.body?.cancel()
      return error('Layanan AI belum bisa menjawab. Coba lagi sebentar.', 502)
    }
    return new Response(upstream.body, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store, no-transform',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch (cause) {
    if (cause instanceof Error && cause.name === 'TimeoutError') {
      return error('Jawaban terlalu lama. Coba kirim ulang.', 504)
    }
    return error('Layanan AI tidak bisa dihubungi. Coba lagi sebentar.', 502)
  }
}
