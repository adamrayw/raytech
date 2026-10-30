import type { Metadata } from 'next'
import { LegalShell } from '@/components/legal-shell'

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan Layanan (Terms of Service) | Raytech',
  description:
    'Ketentuan penggunaan platform dan layanan infrastruktur Raytech, batasan layanan, ketentuan transaksi, dan aturan penggunaan wajar.',
  alternates: {
    canonical: '/terms',
  },
}

export default function TermsPage() {
  return (
    <LegalShell
      title="Syarat & Ketentuan Layanan"
      subtitle="Perjanjian penggunaan platform Raytech dan layanan terkait antara pengguna dan pengelola layanan. Harap membaca ketentuan ini secara saksama sebelum menggunakan layanan kami."
      lastUpdated="29 Oktober 2026"
      badgeText="SYARAT & KETENTUAN"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          1. Penerimaan Ketentuan
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Dengan mengakses situs web <strong>Raytech</strong> (
          <a href="https://raytech.cloud" className="text-cyan-300 no-underline hover:underline">
            raytech.cloud
          </a>
          ) serta seluruh sub-layanan terkait (termasuk <strong>Raytech Signal</strong> di{' '}
          <a href="https://stock.raytech.cloud" className="text-cyan-300 no-underline hover:underline">
            stock.raytech.cloud
          </a>{' '}
          dan <strong>Raytech Monitor</strong> di{' '}
          <a href="https://monitor.raytech.cloud" className="text-cyan-300 no-underline hover:underline">
            monitor.raytech.cloud
          </a>
          ), Anda menyetujui untuk terikat dengan Syarat &amp; Ketentuan ini. Jika Anda tidak menyetujui ketentuan ini, Anda tidak diperkenankan menggunakan platform kami.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          2. Sifat Layanan &amp; Ruang Lingkup Operasional
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Raytech menaungi ekosistem solusi cloud dan analitik cerdas yang mencakup platform analitik intelijen pasar saham (<strong>Raytech Signal</strong>) serta platform pemantauan keandalan infrastruktur dan ketersediaan waktu nyata (<strong>Raytech Monitor</strong>: HTTP/HTTPS uptime checking, validasi SSL/TLS, sinyal heartbeat cron, dan status pages publik).
        </p>
        <p className="text-white/70 leading-relaxed m-0">
          Layanan disediakan secara profesional atas dasar <strong>&quot;upaya terbaik&quot; (best-effort)</strong> dengan infrastruktur server berkecepatan tinggi yang dirancang untuk ketersediaan tinggi tanpa henti.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          3. Penggunaan Wajar &amp; Larangan
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Pengguna wajib menggunakan layanan sesuai hukum yang berlaku di Republik Indonesia. Pengguna dilarang keras melakukan upaya pemindaian port tanpa izin, serangan Denial of Service (DoS/DDoS), percobaan penetrasi infrastruktur privat internal, maupun menyebarkan konten yang melanggar hukum.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          4. Ketentuan Pembelian &amp; Paket Berbayar
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Layanan berbayar seperti <strong>Raytech Monitor Pro (Rp49.000 / 30 Hari)</strong> diproses melalui gateway pembayaran resmi terdaftar (<strong>Duitku</strong>) yang mendukung Virtual Account, E-Wallet, dan QRIS.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-white/70 text-xs">
          <li>
            Seluruh transaksi adalah tiket akses mandiri 30 hari tanpa tagihan kartu berulang otomatis (no recurring charge).
          </li>
          <li>
            Perpanjangan paket dilakukan secara mandiri oleh pengguna dan sisa masa aktif akan terakumulasi (+30 hari) secara penuh.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          5. Hukum yang Berlaku
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Syarat dan Ketentuan ini tunduk pada hukum negara Republik Indonesia. Segala pertanyaan atau koordinasi administratif dapat dikomunikasikan melalui email <code>support@raytech.cloud</code> atau kontak resmi di bagian Bantuan &amp; Kontak.
        </p>
      </section>
    </LegalShell>
  )
}
