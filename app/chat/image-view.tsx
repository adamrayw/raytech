'use client'

import { Image as ImageIcon } from 'lucide-react'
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
  const running = useRef(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const jobPrompt = useRef('')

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
        const response = await fetch('/api/image', { signal: controller.signal, cache: 'no-store' })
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
        const response = await fetch(url, { signal: controller.signal, cache: 'no-store' })
        const data = await response.json()
        if (controller.signal.aborted) return
        if (typeof data?.remaining === 'number') setQuota({ limit: data.limit, remaining: data.remaining })
        if (response.status === 202) {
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
        rememberJob(null)
        setJobId(null)
      } catch {
        if (controller.signal.aborted) return
        setError('Status gambar belum bisa diperiksa. Raytech akan mengecek lagi tanpa mengirim ulang permintaan.')
        timer = setTimeout(poll, 8_000)
      }
    }
    timer = setTimeout(poll, 1_000)
    return () => { clearTimeout(timer); controller.abort() }
  }, [jobId])

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = draft.trim()
    if (running.current || jobId || !quota?.remaining || !prompt) return
    running.current = true
    setSubmitting(true)
    jobPrompt.current = prompt
    setError('')
    try {
      const response = await fetch('/api/image', {
        method: 'POST',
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
        <div className={styles.editor}>
          <div className={styles.intro}>
            <h1>Buat gambar dari teks</h1>
            <p>Ceritakan gambar yang kamu mau, AI akan menggambarkannya untukmu.</p>
          </div>

          <div className={styles.quota} role="status">
            <div><span>Kesempatan gratis</span><strong>{quota ? `${quota.remaining} dari ${quota.limit} tersisa` : error ? 'Jatah belum bisa diperiksa' : 'Memeriksa sisa kesempatan…'}</strong></div>
            {quota && <div className={styles.meter} aria-hidden="true">
              {Array.from({ length: quota.limit }, (_, index) => <span key={index} data-filled={index < quota.remaining} />)}
            </div>}
          </div>

          <form className={styles.form} onSubmit={generate}>
            <div className={styles.field}>
              <div className={styles.fieldHead}><label htmlFor="image-prompt">Mau gambar apa?</label><span id="image-count">{draft.length}/{MAX_PROMPT}</span></div>
              <textarea id="image-prompt" ref={field} value={draft} onChange={(event) => setDraft(event.target.value)} rows={4} maxLength={MAX_PROMPT} required readOnly={pending} aria-describedby="image-count" placeholder="Contoh: warung kopi kecil saat hujan, lampu kuning hangat, suasana sore" />
              <div className={styles.ideas}><span>Butuh ide?</span>{ideas.map((idea) => (
                <button key={idea} type="button" disabled={pending} onClick={() => { setDraft(idea); field.current?.focus() }}>{idea}</button>
              ))}</div>
            </div>


            <div className={styles.field}>
              {error && <p role="alert" className={chatStyles.error}>{error}</p>}
              {!quota && error && !pending && <button type="button" className={styles.secondary} onClick={() => setCheck((value) => value + 1)}>Cek jatah lagi</button>}
              <button type="submit" className={styles.generate} disabled={pending || !quota?.remaining || !draft.trim()}>
                {pending ? 'Sedang dibuat…' : quota?.remaining === 0 ? 'Kesempatan habis' : 'Buat gambar'}
              </button>
              <p className={styles.note}>Maksimal dua gambar per IP. Gambar yang gagal dibuat tidak mengurangi jatah.</p>
            </div>
          </form>
        </div>

        <section className={styles.results} aria-label="Hasil gambar">
          <figure className={styles.preview}>
            <div className={styles.canvas} data-state={pending ? 'busy' : result ? 'done' : 'idle'}>
              {pending ? <>
                <span className={styles.glow} aria-hidden="true" /><span className={styles.shine} aria-hidden="true" />
                <div role="status" className={styles.previewMessage}>
                  <strong>Raytech AI lagi bikinin gambar…</strong>
                  <span className={styles.progress} aria-hidden="true"><span /></span>
                </div>
              </> : result && !previewFailed ? (
                // Display the temporary URL directly without Next image caching.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={result.url} src={result.url} alt={result.prompt ? `Gambar hasil AI: ${result.prompt}` : 'Gambar hasil AI'} width={2048} height={2048} referrerPolicy="no-referrer" onError={() => setPreviewFailed(true)} />
              ) : <div className={styles.previewMessage}>
                <span className={styles.mark}><ImageIcon size={26} aria-hidden="true" /></span>
                <strong>{previewFailed ? 'Pratinjau tidak bisa dimuat' : 'Gambarmu akan muncul di sini'}</strong>
                <p>{previewFailed ? 'Coba buka tautan gambar asli.' : 'Tulis deskripsi, lalu tekan Buat gambar.'}</p>
              </div>}
            </div>
            {result && !pending && <figcaption className={styles.resultActions}>
              <a className={styles.secondary} href={result.url} target="_blank" rel="noreferrer">Buka gambar asli <span className="sr-only">(tab baru)</span></a>
              {Boolean(quota?.remaining) && <button type="button" className={styles.secondary} onClick={() => { setResult(null); setPreviewFailed(false); field.current?.focus() }}>Buat lagi</button>}
            </figcaption>}
          </figure>
          <aside className={styles.tips}>
            <h2>Tips biar hasilnya bagus</h2>
            <p>Sebutkan objeknya, suasana, warna, dan sudut pandang. Misalnya: “kucing oranye tidur di jendela, cahaya pagi, tampak dari samping”.</p>
          </aside>
        </section>
      </div>
    </main>
  )
}
