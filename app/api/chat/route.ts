
export const runtime = 'nodejs'
export const maxDuration = 60

const HELIPOD_URL = 'https://ai.helipod.io/v1/chat/completions'
const MAX_BODY_BYTES = 128 * 1024
const MAX_MESSAGES = 9
const MAX_MESSAGE_LENGTH = 4000
const WINDOW_MS = 60_000
const MAX_REQUESTS = 12
let windowEndsAt = 0
let requests = 0

type Message = { role: 'user' | 'assistant'; content: string }

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== 'object') return false
  const message = value as Record<string, unknown>
  return (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' && message.content.trim().length > 0 &&
    message.content.length <= MAX_MESSAGE_LENGTH
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status })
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

  const now = Date.now()
  if (now >= windowEndsAt) {
    windowEndsAt = now + WINDOW_MS
    requests = 0
  }
  if (requests >= MAX_REQUESTS) return error('Terlalu banyak pesan. Coba lagi dalam satu menit.', 429)
  requests += 1

  try {
    const upstream = await fetch(HELIPOD_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(45_000)]),
      body: JSON.stringify({
        model: process.env.HELIPOD_MODEL?.trim() || 'hy3',
        max_tokens: 1500,
        messages: [
          { role: 'system', content: 'Kamu adalah Raytech Chat. Jawab sesuai bahasa pengguna. Gunakan bahasa yang natural dan katakan jika kamu tidak yakin.' },
          ...messages.map(({ role, content }) => ({ role, content })),
        ],
      }),
    })
    if (upstream.status === 429) return error('Layanan AI sedang sibuk. Coba lagi sebentar.', 429)
    if (!upstream.ok) return error('Layanan AI belum bisa menjawab. Coba lagi sebentar.', 502)
    const data = await upstream.json()
    const answer = data?.choices?.[0]?.message?.content
    if (typeof answer !== 'string' || !answer.trim()) {
      return error('Layanan AI tidak mengirim jawaban. Coba kirim ulang.', 502)
    }
    return Response.json({ answer: answer.trim() }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (cause) {
    if (cause instanceof Error && cause.name === 'TimeoutError') {
      return error('Jawaban terlalu lama. Coba kirim ulang.', 504)
    }
    return error('Layanan AI tidak bisa dihubungi. Coba lagi sebentar.', 502)
  }
}
