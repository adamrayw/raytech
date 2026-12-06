export const runtime = 'nodejs'

const MAX_URL_BODY = 8_192
const MAX_IMAGE_BYTES = 20 * 1024 * 1024
const extensions = new Map([
  ['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp'], ['image/avif', 'avif'], ['image/gif', 'gif'],
])

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function readImageUrl(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_URL_BODY) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    const body = JSON.parse(text + decoder.decode())
    if (typeof body?.imageUrl !== 'string') return null
    const url = new URL(body.imageUrl)
    if (url.origin !== 'https://ai.helipod.io' || url.username || url.password || url.hash ||
      !/^\/v1\/images\/files\/[a-zA-Z0-9_.-]+$/.test(url.pathname)) return null
    return url
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site' || request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return error('Permintaan unduh tidak valid.', 400)
  }
  const url = await readImageUrl(request)
  if (!url) return error('Tautan unduh tidak valid.', 400)

  try {
    const upstream = await fetch(url, {
      cache: 'no-store', redirect: 'error',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
    })
    if (upstream.status === 404 || upstream.status === 410) {
      await upstream.body?.cancel()
      return error('Tautan gambar sudah tidak tersedia.', 410)
    }
    const type = upstream.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? ''
    const ext = extensions.get(type)
    if (!upstream.ok || !upstream.body || !ext || Number(upstream.headers.get('content-length')) > MAX_IMAGE_BYTES) {
      await upstream.body?.cancel()
      return error('Gambar belum bisa diunduh. Coba lagi.', 502)
    }
    let transferred = 0
    const body = upstream.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        transferred += chunk.byteLength
        if (transferred > MAX_IMAGE_BYTES) controller.error(new Error('Image exceeds download limit'))
        else controller.enqueue(chunk)
      },
    }))
    return new Response(body, { headers: {
      'Cache-Control': 'no-store',
      'Content-Type': type,
      'Content-Disposition': `attachment; filename="raytech-gambar.${ext}"`,
      'X-Content-Type-Options': 'nosniff',
    } })
  } catch {
    return error('Gambar belum bisa diunduh. Coba lagi.', 502)
  }
}
