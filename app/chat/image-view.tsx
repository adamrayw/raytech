'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import styles from './chat-view.module.css'

type Quota = { limit: number; remaining: number }

export default function ImageView({ active }: { active: boolean }) {
  const [quota, setQuota] = useState<Quota | null>(null)
  const [check, setCheck] = useState(0)
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ url: string; prompt: string } | null>(null)
  const running = useRef(false)

  useEffect(() => {
    if (!active || running.current) return
    const controller = new AbortController()
    setQuota(null)
    setError('')
    void (async () => {
      try {
        const response = await fetch('/api/image', { signal: controller.signal, cache: 'no-store' })
        const data = await response.json()
        if (controller.signal.aborted || running.current) return
        if (!response.ok) throw new Error(data.error)
        setQuota({ limit: data.limit, remaining: data.remaining })
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error && cause.message ? cause.message : 'Jatah gambar belum bisa diperiksa.')
      }
    })()
    return () => controller.abort()
  }, [active, check])

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = draft.trim()
    if (running.current || !quota?.remaining || !prompt) return
    running.current = true
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      const data = await response.json()
      if (typeof data.remaining === 'number') setQuota({ limit: data.limit, remaining: data.remaining })
      if (!response.ok || typeof data.imageUrl !== 'string') {
        setError(data.error || 'Gambar belum berhasil dibuat.')
        return
      }
      setResult({ url: data.imageUrl, prompt })
    } catch {
      setQuota(null)
      setError('Koneksi terputus. Cek sisa kesempatan sebelum mencoba lagi.')
    } finally {
      running.current = false
      setPending(false)
    }
  }

  return (
    <main id="image-generation-panel" className={styles.scroller} hidden={!active}>
      <div className={`${styles.container} ${styles.imagePanel}`}>
        <h1>Buat gambar dari teks</h1>
        <p>Pakai Seedream 5.0 Flash. Ceritakan gambar yang ingin kamu buat.</p>
        <div className={styles.imageQuota} role="status">
          {quota ? <>Sisa <strong>{quota.remaining} dari {quota.limit}</strong> kesempatan</> : error ? 'Jatah belum bisa diperiksa.' : 'Memeriksa sisa kesempatan…'}
        </div>
        <form className={styles.imageForm} onSubmit={generate} aria-busy={pending}>
          <label htmlFor="image-prompt">Deskripsi gambar</label>
          <textarea id="image-prompt" value={draft} onChange={(event) => setDraft(event.target.value)} rows={4} maxLength={2000} required readOnly={pending} placeholder="Contoh: Warung kopi kecil saat hujan, ilustrasi cat air dengan warna hangat." />
          <button type="submit" className={styles.imageAction} disabled={pending || !quota?.remaining || !draft.trim()}>{pending ? 'Membuat gambar…' : 'Buat gambar'}</button>
        </form>
        {pending && <p role="status">Gambar sedang diproses. Ini bisa memakan waktu hingga dua menit.</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        {!quota && error && <button type="button" className={styles.imageRetry} onClick={() => setCheck((value) => value + 1)}>Cek jatah lagi</button>}
        {quota?.remaining === 0 && <p>Jatah untuk IP ini sudah habis. Kamu masih bisa pakai chat teks.</p>}
        <p className={styles.note}>Dua percobaan per IP. Setiap permintaan yang diteruskan ke Helipod memakai satu kesempatan.</p>
        {result && <figure className={styles.imageResult}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Helipod returns a temporary URL; load it directly, not through Next's optimizer. */}
          <img key={result.url} src={result.url} alt={`Gambar hasil AI: ${result.prompt}`} width={2048} height={2048} referrerPolicy="no-referrer" />
          <figcaption><a href={result.url} target="_blank" rel="noreferrer">Buka gambar asli</a> · Simpan sebelum tautannya kedaluwarsa.</figcaption>
        </figure>}
      </div>
    </main>
  )
}
