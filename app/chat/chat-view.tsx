'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUp, Plus, Square } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import ChatReply from './chat-reply'
import ImageView from './image-view'
import styles from './chat-view.module.css'

type Message = { role: 'user' | 'assistant'; content: string }
type SendKind = 'send' | 'retry'

const starters = [
  { label: 'Rapikan tulisan', prompt: 'Tolong rapikan tulisan berikut: ' },
  { label: 'Cari ide', prompt: 'Bantu saya mencari ide untuk ' },
  { label: 'Pelajari topik', prompt: 'Jelaskan secara sederhana tentang ' },
]

const CHAT_STORAGE = 'raytech_chat_messages'
const MAX_CONTEXT = 9
const MAX_MESSAGE_LENGTH = 4000
const MAX_SAVED = 40

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== 'object') return false
  const message = value as Record<string, unknown>
  return (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' && message.content.trim().length > 0
}

function readStoredMessages(): Message[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isMessage).slice(-MAX_SAVED) : []
  } catch {
    return []
  }
}

export default function ChatView() {
  const [showImage, setShowImage] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [stream, setStream] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<number | null>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const transcript = useRef<HTMLElement>(null)
  const abort = useRef<AbortController | null>(null)
  const partial = useRef('')
  const frame = useRef(0)
  const copyTimer = useRef(0)
  const hasChat = messages.length > 0
  const canSend = !pending && Boolean(draft.trim())

  useEffect(() => {
    function readMode() {
      setShowImage(window.location.hash === '#image-generation-panel')
    }
    readMode()
    window.addEventListener('hashchange', readMode)
    return () => window.removeEventListener('hashchange', readMode)
  }, [])

  useEffect(() => {
    const restored = readStoredMessages()
    if (restored.length) setMessages(restored)
  }, [])

  useEffect(() => {
    if (!messages.length) return
    try {
      sessionStorage.setItem(CHAT_STORAGE, JSON.stringify(messages.slice(-MAX_SAVED)))
    } catch {
      // The conversation still works when the tab cannot store it.
    }
  }, [messages])

  useEffect(() => () => {
    window.clearTimeout(copyTimer.current)
    if (frame.current) cancelAnimationFrame(frame.current)
  }, [])

  function selectMode(image: boolean) {
    const url = new URL(window.location.href)
    url.hash = image ? 'image-generation-panel' : ''
    window.history.replaceState(window.history.state, '', url)
    setShowImage(image)
  }

  useLayoutEffect(() => {
    const field = composer.current
    if (!field) return
    field.style.height = 'auto'
    field.style.height = `${field.scrollHeight}px`
  }, [draft, showImage])

  const scrollToLatest = useCallback(() => {
    const panel = transcript.current
    if (panel) panel.scrollTop = panel.scrollHeight
  }, [])

  useLayoutEffect(() => {
    scrollToLatest()
  }, [messages.length, pending, stream, scrollToLatest, showImage])

  function lastPrompt(history: Message[]) {
    const last = history.at(-1)
    return last?.role === 'user' ? last.content : ''
  }

  function fallback(history: Message[], kind: SendKind) {
    if (kind === 'retry') {
      setMessages(history)
      return
    }
    const content = lastPrompt(history)
    setMessages(history.slice(0, -1))
    setDraft(content)
  }

  function applyDelta(delta: string) {
    partial.current += delta
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      setStream(partial.current)
    })
  }

  function finish(answer: string, history: Message[]) {
    partial.current = ''
    setStream(null)
    setMessages([...history, { role: 'assistant', content: answer }])
  }

  function handleEvent(event: string) {
    for (const line of event.split('\n')) {
      if (!line.startsWith('data:')) continue
      const payload = line.slice(5).trim()
      if (!payload || payload === '[DONE]') continue
      let chunk: { choices?: { delta?: { content?: unknown } }[]; error?: unknown }
      try {
        chunk = JSON.parse(payload) as typeof chunk
      } catch {
        continue
      }
      if (chunk.error) throw new Error('Upstream stream error')
      const delta = chunk.choices?.[0]?.delta?.content
      if (typeof delta === 'string' && delta) applyDelta(delta)
    }
  }

  async function readAnswer(body: ReadableStream<Uint8Array>) {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n')
        let end: number
        while ((end = buffer.indexOf('\n\n')) !== -1) {
          handleEvent(buffer.slice(0, end))
          buffer = buffer.slice(end + 2)
        }
      }
      buffer += decoder.decode().replace(/\r\n/g, '\n')
      if (buffer.trim()) handleEvent(buffer)
    } catch (cause) {
      await reader.cancel().catch(() => undefined)
      throw cause
    } finally {
      reader.releaseLock()
    }
  }

  async function request(history: Message[], kind: SendKind = 'send') {
    if (pending) return
    setPending(true)
    setStream('')
    setError('')
    setCopied(null)
    partial.current = ''
    const controller = new AbortController()
    abort.current = controller
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({
          messages: history.slice(-MAX_CONTEXT).map((message) => ({
            ...message, content: message.content.slice(0, MAX_MESSAGE_LENGTH),
          })),
        }),
        signal: controller.signal,
      })
      if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('text/event-stream')) {
        const data = await response.json().catch(() => null) as { error?: unknown } | null
        setError(typeof data?.error === 'string' ? data.error : 'Pesan belum terkirim. Coba lagi.')
        fallback(history, kind)
        return
      }
      await readAnswer(response.body)
      const answer = partial.current.trim()
      if (!answer) {
        setError('Layanan AI tidak mengirim jawaban. Coba kirim ulang.')
        fallback(history, kind)
        return
      }
      finish(answer, history)
    } catch {
      if (controller.signal.aborted) {
        const answer = partial.current.trim()
        if (answer) finish(answer, history)
        else fallback(history, kind)
        return
      }
      const answer = partial.current.trim()
      if (answer) {
        finish(answer, history)
        setError('Koneksi terputus. Jawaban mungkin belum lengkap.')
      } else {
        setError('Koneksi terputus. Coba kirim ulang pesanmu.')
        fallback(history, kind)
      }
    } finally {
      if (frame.current) {
        cancelAnimationFrame(frame.current)
        frame.current = 0
      }
      abort.current = null
      partial.current = ''
      setStream(null)
      setPending(false)
    }
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSend) return
    const content = draft.trim()
    const next: Message[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setDraft('')
    composer.current?.focus()
    void request(next, 'send')
  }

  function regenerate() {
    if (pending || messages.at(-1)?.role !== 'assistant') return
    const history = messages.slice(0, -1)
    if (history.at(-1)?.role !== 'user') return
    setMessages(history)
    setError('')
    void request(history, 'retry')
  }

  function stop() {
    abort.current?.abort()
  }

  async function copy(index: number, content: string) {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(index)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(null), 1800)
    } catch {
      setError('Jawaban belum bisa disalin.')
    }
  }

  function reset() {
    setMessages([])
    setDraft('')
    setError('')
    setCopied(null)
    try {
      sessionStorage.removeItem(CHAT_STORAGE)
    } catch {
      // Nothing to clear when the tab cannot store history.
    }
    composer.current?.focus()
  }

  return (
    <div className={`${styles.shell} ${hasChat ? styles.hasChat : ''}`}>
      <div className={styles.aurora} aria-hidden="true" hidden={showImage}><span /><span /></div>
      <header className={styles.header}>
        <div className={styles.nav}>
          <Link href="/#labs" className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Raytech Labs</Link>
          <nav className={styles.modes} aria-label="Alat Raytech Labs">
            <button type="button" aria-pressed={!showImage} aria-controls="text-chat-panel" onClick={() => selectMode(false)}>Chat</button>
            <button type="button" aria-pressed={showImage} aria-controls="image-generation-panel" onClick={() => selectMode(true)}>Buat Gambar</button>
          </nav>
          {showImage ? <span className={styles.beta}>Beta</span> : (
            <button type="button" className={styles.newChat} onClick={reset} disabled={pending || (!hasChat && !draft && !error)}>
              <Plus size={14} aria-hidden="true" /> Chat baru
            </button>
          )}
        </div>
      </header>

      <main id="text-chat-panel" ref={transcript} className={styles.scroller} hidden={showImage}>
        {hasChat && <h1 className="sr-only">Raytech Chat</h1>}
        {!hasChat && (
          <div className={`${styles.container} ${styles.empty}`}>
            <div>
              <h1>Raytech Chat</h1>
              <p>Mau bahas apa? Mulai dari pertanyaanmu sendiri atau pilih salah satu contoh.</p>
              <div className={styles.chips}>
                {starters.map(({ label, prompt }) => (
                  <button key={label} type="button" disabled={Boolean(draft.trim()) && !starters.some((item) => item.prompt === draft)} className={styles.chip} onClick={() => {
                    setDraft(prompt)
                    composer.current?.focus()
                  }}>
                    {label}<ArrowRight size={13} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        <div role="log" aria-label="Percakapan" className={`${styles.container} ${styles.messages}`}>
          {messages.map((message, index) => (
            <article key={index} className={`${styles.message} ${message.role === 'user' ? styles.user : styles.bot}`}>
              <h2 className="sr-only">{message.role === 'user' ? 'Kamu' : 'Raytech Chat'}</h2>
              {message.role === 'assistant' && <span className={styles.mark} aria-hidden="true">R</span>}
              {message.role === 'assistant' ? (
                <div className={styles.answer}>
                  <ChatReply content={message.content} />
                  <div className={styles.answerActions}>
                    <button type="button" className={styles.action} onClick={() => void copy(index, message.content)}>
                      {copied === index ? 'Tersalin' : 'Salin'}
                    </button>
                    {!pending && index === messages.length - 1 && (
                      <button type="button" className={styles.action} onClick={regenerate}>Ulangi</button>
                    )}
                  </div>
                </div>
              ) : <p>{message.content}</p>}
            </article>
          ))}
          {pending && (
            <article className={`${styles.message} ${styles.bot}`}>
              <h2 className="sr-only">Raytech Chat</h2>
              <span className={styles.mark} aria-hidden="true">R</span>
              <div className={styles.answer}>
                {stream ? <ChatReply content={stream} streaming /> : (
                  <div role="status" className={styles.typing}>
                    <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
                    Menyiapkan jawaban…
                  </div>
                )}
              </div>
            </article>
          )}
          <span className="sr-only" role="status">{copied === null ? '' : 'Jawaban disalin.'}</span>
        </div>
      </main>

      <ImageView active={showImage} />

      <footer className={styles.footer} hidden={showImage}>
        <form className={styles.container} onSubmit={send}>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <div className={styles.composer}>
            <label htmlFor="chat-message" className="sr-only">Pesan</label>
            <textarea id="chat-message" ref={composer} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              if (canSend) event.currentTarget.form?.requestSubmit()
            }} readOnly={pending} rows={1} maxLength={MAX_MESSAGE_LENGTH} required placeholder="Tulis pesanmu…" />
            {pending ? (
              <button type="button" className={styles.send} onClick={stop} aria-label="Hentikan jawaban">
                <Square size={13} fill="currentColor" aria-hidden="true" />
              </button>
            ) : (
              <button type="submit" className={styles.send} disabled={!canSend} aria-label="Kirim pesan">
                <ArrowUp size={16} strokeWidth={2.4} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className={styles.note}>
            Riwayat tersimpan di tab ini. Jangan masukkan data sensitif.
            {messages.length > MAX_CONTEXT && ' Konteks jawaban memakai 9 pesan terakhir.'}
          </p>
        </form>
      </footer>
    </div>
  )
}
