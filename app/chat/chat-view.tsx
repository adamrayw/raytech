'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUp, Plus } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import ChatReply from './chat-reply'
import ImageView from './image-view'
import styles from './chat-view.module.css'

type Message = { role: 'user' | 'assistant'; content: string }

const starters = [
  { label: 'Rapikan tulisan', prompt: 'Tolong rapikan tulisan berikut: ' },
  { label: 'Cari ide', prompt: 'Bantu saya mencari ide untuk ' },
  { label: 'Pelajari topik', prompt: 'Jelaskan secara sederhana tentang ' },
]

export default function ChatView() {
  const [showImage, setShowImage] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')

  useEffect(() => {
    function readMode() {
      setShowImage(window.location.hash === '#image-generation-panel')
    }
    readMode()
    window.addEventListener('hashchange', readMode)
    return () => window.removeEventListener('hashchange', readMode)
  }, [])

  function selectMode(image: boolean) {
    const url = new URL(window.location.href)
    url.hash = image ? 'image-generation-panel' : ''
    window.history.replaceState(window.history.state, '', url)
    setShowImage(image)
  }

  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const composer = useRef<HTMLTextAreaElement>(null)
  const transcript = useRef<HTMLElement>(null)
  const hasChat = messages.length > 0
  const canSend = !pending && Boolean(draft.trim())
  const visibleMessages: { role: Message['role']; content: string | null }[] = pending
    ? [...messages, { role: 'assistant', content: null }]
    : messages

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
  }, [messages.length, pending, scrollToLatest, showImage])


  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSend) return

    const content = draft.trim()
    const next: Message[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setDraft('')
    setError('')
    setPending(true)
    composer.current?.focus()
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-9).map((message) => ({
          ...message, content: message.content.slice(0, 4000),
        })) }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || typeof data?.answer !== 'string') {

        setError(typeof data?.error === 'string' ? data.error : 'Pesan belum terkirim. Coba lagi.')
        setMessages(messages)
        setDraft(content)
        return
      }
      setMessages([...next, { role: 'assistant', content: data.answer }])
    } catch {
      setError('Koneksi terputus. Coba kirim ulang pesanmu.')
      setMessages(messages)
      setDraft(content)
    } finally {
      setPending(false)
    }
  }

  function reset() {
    setMessages([])
    setDraft('')
    setError('')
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
          {visibleMessages.map((message, index) => (
            <article key={index} className={`${styles.message} ${message.role === 'user' ? styles.user : styles.bot}`}>
              <h2 className="sr-only">{message.role === 'user' ? 'Kamu' : 'Raytech Chat'}</h2>
              {message.role === 'assistant' && (
                <span className={styles.mark} aria-hidden="true">
                  R
                  {message.content === null && (
                    <svg className={styles.orbit} viewBox="0 0 34 34" fill="none">
                      <rect className={styles.orbitTrack} x="1" y="1" width="32" height="32" rx="11" />
                      <rect className={styles.orbitArc} x="1" y="1" width="32" height="32" rx="11" pathLength="100" />
                    </svg>
                  )}
                </span>
              )}
              {message.content === null ? (
                <div role="status" className={styles.typing}>
                  <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
                  Menyiapkan jawaban…
                </div>
              ) : message.role === 'assistant' ? (
                <ChatReply content={message.content} animate={index === messages.length - 1} onProgress={scrollToLatest} />
              ) : <p>{message.content}</p>}
            </article>
          ))}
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

            }} readOnly={pending} rows={1} maxLength={4000} required placeholder="Tulis pesanmu…" />
            <button type="submit" className={styles.send} disabled={!canSend} aria-label="Kirim pesan">
              {pending ? <span className={styles.spinner} aria-hidden="true" /> : <ArrowUp size={16} strokeWidth={2.4} aria-hidden="true" />}
            </button>
          </div>
          <p className={styles.note}>Riwayat hanya ada di tab ini. Jangan masukkan data sensitif.</p>
        </form>
      </footer>
    </div>
  )
}
