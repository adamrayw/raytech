'use client'


import { useEffect, useRef, useState, type FormEvent } from 'react'
import chatStyles from './chat-view.module.css'
import styles from './image-view.module.css'

type Quota = { limit: number; remaining: number }
const MAX_PROMPT = 500
const JOB_STORAGE = 'raytech_image_job'

function rememberJob(job: string | null) {
  try {
    if (job) sessionStorage.setItem(JOB_STORAGE, job)
    else sessionStorage.removeItem(JOB_STORAGE)
  } catch {
    // The current tab can still poll if browser storage is disabled.
  }
}
const ideas = ['Warung kopi saat hujan', 'Logo toko roti', 'Sawah Bali pagi hari', 'Kucing astronot']


export default function ImageView({ active }: { active: boolean }) {
  const [quota, setQuota] = useState<Quota | null>(null)
  const [check, setCheck] = useState(0)
  const [draft, setDraft] = useState('')

  const [previewFailed, setPreviewFailed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const pending = submitting || Boolean(jobId)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ url: string; prompt: string } | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState<{ url: string; message: string } | null>(null)
  const running = useRef(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const jobPrompt = useRef('')
  const preview = useRef<HTMLDivElement>(null)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [showTip, setShowTip] = useState(false)
  const [slow, setSlow] = useState(false)
  const [statusDelayed, setStatusDelayed] = useState(false)

  useEffect(() => {
    setSlow(false)
    if (!pending) return
    const timer = setTimeout(() => setSlow(true), 25_000)
    return () => clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (!active || !preview.current) return
    const observer = new IntersectionObserver(([entry]) => setPreviewVisible(entry.intersectionRatio >= 0.35), { threshold: 0.35 })
    observer.observe(preview.current)
    return () => { observer.disconnect(); setPreviewVisible(false) }
  }, [active])

  useEffect(() => {
    setShowTip(false)
    if (!active || !previewVisible || pending || result || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setShowTip(true), 3_600)
    return () => clearTimeout(timer)
  }, [active, previewVisible, pending, result])

  useEffect(() => {
    if (!active || running.current) return
    try {
      const savedJob = sessionStorage.getItem(JOB_STORAGE)
      if (savedJob) {
        setJobId(savedJob)
        return
      }
    } catch {
      // No job can be restored without session storage.
    }
    const controller = new AbortController()
    setQuota(null)
    setError('')
    void (async () => {
      try {
        const response = await fetch('/api/image', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]), cache: 'no-store' })
        const data = await response.json()
        if (controller.signal.aborted || running.current) return
        if (!response.ok || typeof data?.remaining !== 'number') {
          setError(data?.error || 'Jatah gambar belum bisa diperiksa.')
          return
        }
        setQuota({ limit: data.limit, remaining: data.remaining })
      } catch {
        if (!controller.signal.aborted) setError('Jatah gambar belum bisa diperiksa.')
      }
    })()
    return () => controller.abort()
  }, [active, check])

  useEffect(() => {
    if (!jobId) return
    const url = `/api/image?job=${encodeURIComponent(jobId)}`
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function poll() {
      try {
        const response = await fetch(url, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]), cache: 'no-store' })
        const data = await response.json()
        if (controller.signal.aborted) return
        if (typeof data?.remaining === 'number') setQuota({ limit: data.limit, remaining: data.remaining })
        if (response.status === 202) {
          if (typeof data.statusDelayed === 'boolean') setStatusDelayed(data.statusDelayed)
          setError('')
          timer = setTimeout(poll, 4_000)
          return
        }
        if (response.status !== 404 && typeof data?.remaining !== 'number') throw new Error('Status unavailable')
        if (response.ok && typeof data.imageUrl === 'string') {
          setPreviewFailed(false)
          setResult({ url: data.imageUrl, prompt: jobPrompt.current })
          setError('')
        } else {
          setError(data.error || 'Gambar belum berhasil dibuat.')
        }
        setStatusDelayed(false)
        rememberJob(null)
        setJobId(null)
      } catch {
        if (controller.signal.aborted) return
        setStatusDelayed(true)
        timer = setTimeout(poll, 8_000)
      }
    }
    timer = setTimeout(poll, 1_000)
    return () => { clearTimeout(timer); controller.abort() }
  }, [jobId])

  async function download(imageUrl: string) {
    if (downloading) return
    setDownloading(true)
    setDownloadError(null)
    const fallback = 'Gambar belum bisa diunduh. Coba lagi.'
    try {
      const response = await fetch('/api/image/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
        signal: AbortSignal.timeout(30_000),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setDownloadError({ url: imageUrl, message: data?.error || fallback })
        return
      }
      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = response.headers.get('Content-Disposition')?.match(/filename="(raytech-gambar\.[a-z]+)"/)?.[1] ?? 'raytech-gambar'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1_000)
    } catch {
      setDownloadError({ url: imageUrl, message: fallback })
    } finally {
      setDownloading(false)
    }
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = draft.trim()
    if (running.current || jobId || !quota?.remaining || !prompt) return
    running.current = true
    setSubmitting(true)
    setStatusDelayed(false)
    jobPrompt.current = prompt
    setError('')
    try {
      const response = await fetch('/api/image', {
        method: 'POST',
        signal: AbortSignal.timeout(35_000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      const data = await response.json()
      if (typeof data.remaining === 'number') setQuota({ limit: data.limit, remaining: data.remaining })
      if (response.status === 202 && typeof data.jobId === 'string') {
        rememberJob(data.jobId)
        setJobId(data.jobId)
        return
      }
      if (!response.ok || typeof data.imageUrl !== 'string') {
        if (typeof data.remaining !== 'number') setQuota(null)
        setError(data.error || 'Gambar belum berhasil dibuat.')
        return
      }
      setPreviewFailed(false)
      setResult({ url: data.imageUrl, prompt })
    } catch {
      setQuota(null)
      setError('Koneksi terputus. Cek sisa kesempatan sebelum mencoba lagi.')
    } finally {
      running.current = false
      setSubmitting(false)
    }
  }

  return (
    <main id="image-generation-panel" className={chatStyles.scroller} hidden={!active}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <h1>Tulis idenya, <span>jadi gambar.</span></h1>
          <p>Ceritakan gambar yang kamu mau, AI akan menggambarkannya untukmu.</p>
        </div>

        <form className={styles.form} onSubmit={generate}>
          <div className={styles.composer}>
            <label htmlFor="image-prompt" className="sr-only">Deskripsi gambar</label>
            <textarea id="image-prompt" ref={field} value={draft} onChange={(event) => setDraft(event.target.value)} rows={3} maxLength={MAX_PROMPT} required readOnly={pending} aria-describedby="image-count" placeholder="Contoh: warung kopi kecil saat hujan, lampu kuning hangat, suasana sore" />
            <div className={styles.controls}>
              <div className={styles.meta}>
                <span className={styles.quota} role="status">
                  {quota && <span className={styles.meter} aria-hidden="true">
                    {Array.from({ length: quota.limit }, (_, index) => <span key={index} data-filled={index < quota.remaining} />)}
                  </span>}
                  {quota ? <span><strong>{quota.remaining}/{quota.limit}</strong> gratis</span> : error ? 'Jatah belum bisa diperiksa' : 'Memeriksa jatah…'}
                </span>
                <span aria-hidden="true">·</span>
                <span id="image-count"><span className="sr-only">Jumlah karakter: </span>{draft.length}/{MAX_PROMPT}</span>
              </div>
              <button type="submit" className={styles.generate} disabled={pending || !quota?.remaining || !draft.trim()}>
                <span>{pending ? 'Sedang dibuat…' : quota?.remaining === 0 ? 'Jatah habis' : 'Buat gambar'}</span>
              </button>
            </div>
          </div>
          <div className={styles.ideas} aria-label="Contoh deskripsi">{ideas.map((idea) => (
            <button key={idea} type="button" disabled={pending} onClick={() => { setDraft(idea); field.current?.focus() }}>{idea}</button>
          ))}</div>
          {error && <p role="alert" className={`${chatStyles.error} ${styles.feedback}`}>{error}</p>}
          {!quota && error && !pending && <button type="button" className={styles.secondary} onClick={() => setCheck((value) => value + 1)}>Cek jatah lagi</button>}
        </form>

        <section className={styles.results} aria-label="Hasil gambar">
          <figure className={styles.preview}>
            <div ref={preview} className={styles.canvas} data-motion={active && previewVisible} data-state={pending ? 'busy' : result && !previewFailed ? 'done' : 'idle'}>
              {pending ? <>
                <span className={styles.glow} aria-hidden="true" />
                <span className={styles.coolGlow} aria-hidden="true" />
                <span className={styles.shine} aria-hidden="true" />
                <div role="status" className={styles.previewMessage}>
                  <strong>Raytech AI lagi bikinin gambar…</strong>
                  <span className={styles.progress} aria-hidden="true"><span /></span>
                  {statusDelayed ? <p>Status belum bisa dicek. Kami akan coba cek lagi.</p> : slow && <p>Masih diproses. Nggak perlu tekan Buat gambar lagi.</p>}
                </div>
              </> : result && !previewFailed ? (
                // Display the temporary URL directly without Next image caching.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={result.url} src={result.url} alt={result.prompt ? `Gambar hasil AI: ${result.prompt}` : 'Gambar hasil AI'} width={2048} height={2048} referrerPolicy="no-referrer" onError={() => setPreviewFailed(true)} />
              ) : <>
                <span className={styles.dots} aria-hidden="true" />
                <span className={styles.glow} aria-hidden="true" />
                <div className={styles.previewMessage}>
                  <span className={styles.brand} aria-hidden="true"><span className={chatStyles.mark}>R</span></span>
                  <strong>{previewFailed ? 'Pratinjau tidak bisa dimuat' : 'Gambarmu akan muncul di sini'}</strong>
                  <p key={showTip ? 'tip' : 'example'} className={styles.tip}>{previewFailed ? 'Coba unduh gambarnya.' : !previewVisible || showTip ? 'Tips: sebutkan objek, suasana, warna, dan sudut pandang.' : 'Coba: “kucing astronot di bulan, gaya kartun”.'}</p>
                </div>
              </>}
            </div>
            {result && !pending && <figcaption className={styles.resultActions}>
              <button type="button" className={`${styles.generate} ${styles.download}`} disabled={downloading} onClick={() => void download(result.url)}>
                <span>{downloading ? 'Mengunduh…' : 'Unduh'}</span>
              </button>

              {Boolean(quota?.remaining) && <button type="button" className={styles.secondary} onClick={() => { setResult(null); setPreviewFailed(false); setDownloadError(null); field.current?.focus() }}>Buat lagi</button>}
              {downloadError?.url === result.url && <p role="alert" className={`${chatStyles.error} ${styles.downloadError}`}>{downloadError.message}</p>}
            </figcaption>}
          </figure>
        </section>
        <p className={styles.note}>Maksimal dua gambar per IP. Gambar yang gagal dibuat tidak mengurangi jatah.</p>
      </div>
    </main>
  )
}
