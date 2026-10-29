import type { Metadata } from 'next'
import { LegalShell } from '@/components/legal-shell'

export const metadata: Metadata = {
  title: 'Kebijakan Privasi (Privacy Policy) | Raytech',
  description:
    'Kebijakan privasi resmi Raytech mengenai perlindungan data pribadi, informasi akun, dan pengelolaan transaksi.',
  alternates: {
    canonical: '/privacy',
  },
}

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Kebijakan Privasi"
      subtitle="Transparansi mengenai pengumpulan, pemrosesan, dan perlindungan data pengguna di platform Raytech Cloud Services."
      lastUpdated="29 Oktober 2026"
      badgeText="KEBIJAKAN PRIVASI"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          1. Pendahuluan
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Selamat datang di <strong>Raytech</strong> (
          <a href="https://raytech.cloud" className="text-cyan-300 no-underline hover:underline">
            raytech.cloud
          </a>
          ). Kami sangat menghargai privasi Anda dan berkomitmen penuh untuk mengelola data akun serta data teknis Anda secara bertanggung jawab, transparan, dan aman sesuai perundang-undangan privasi data yang berlaku di Indonesia.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          2. Data yang Dikumpulkan
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-white/70 text-xs">
          <li>
            <strong>Informasi Akun:</strong> Nama, alamat email, dan identitas autentikasi saat masuk melalui Google OAuth. Kami tidak pernah meminta atau menyimpan kata sandi akun Google Anda.
          </li>
          <li>
            <strong>Data Konfigurasi Layanan:</strong> Nama proyek, target URL monitor publik, metrik latensi, dan log status operasional.
          </li>
          <li>
            <strong>Data Transaksi:</strong> Nomor referensi faktur (merchantOrderId/external_id), status pembayaran, jumlah tagihan, dan metode pembayaran dari payment gateway. Kami <strong>tidak pernah</strong> menyimpan nomor kartu debit/kredit di server kami.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          3. Mitra Pihak Ketiga Tepercaya
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-white/70 text-xs">
          <li>
            <strong>Google LLC:</strong> Autentikasi akun pengguna secara aman (OAuth 2.0).
          </li>
          <li>
            <strong>Resend, Inc.:</strong> Pengiriman email transaksional dan konfirmasi faktur.
          </li>
          <li>
            <strong>PT Duitku Cyber Global (Duitku):</strong> Pemrosesan transaksi pembayaran resmi berizin Bank Indonesia.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          4. Keamanan &amp; Hak Pengguna
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Data Anda dilindungi dengan enkripsi transit TLS modern, keamanan database terkontrol, dan pembatasan akses ketat. Anda memiliki hak untuk meminta pembaruan data atau penghapusan permanen akun Anda kapan saja dengan menghubungi <code>support@raytech.cloud</code>.
        </p>
      </section>
    </LegalShell>
  )
}
