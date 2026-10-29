import type { Metadata } from 'next'
import { LegalShell } from '@/components/legal-shell'

export const metadata: Metadata = {
  title: 'Kebijakan Pengembalian Dana (Refund Policy) | Raytech',
  description:
    'Kebijakan pengembalian dana, pembatalan, dan transparansi tagihan langganan Raytech.',
  alternates: {
    canonical: '/refund',
  },
}

export default function RefundPage() {
  return (
    <LegalShell
      title="Kebijakan Pengembalian Dana &amp; Pembatalan"
      subtitle="Transparansi mengenai skema pembayaran mandiri, penanganan kendala transaksi, dan aturan pengembalian dana pada Raytech."
      lastUpdated="29 Oktober 2026"
      badgeText="KEBIJAKAN REFUND"
    >
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          1. Prinsip Pembelian Mandiri Tanpa Tagihan Berulang
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Seluruh produk berbayar seperti <strong>Raytech Monitor Pro (Rp49.000 / 30 Hari)</strong> menggunakan skema <strong>pembelian tiket akses mandiri (30-day access pass)</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-white/70 text-xs">
          <li>
            <strong>Tidak ada pemotongan saldo atau kartu otomatis</strong> saat masa aktif 30 hari Anda berakhir.
          </li>
          <li>
            Pengguna tidak perlu khawatir terhadap tagihan tersembunyi atau lupa membatalkan langganan.
          </li>
          <li>
            Pembaruan hanya terjadi apabila Anda secara sadar menyelesaikan pembayaran faktur baru melalui payment gateway resmi Duitku.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          2. Pembatalan &amp; Transisi Akun
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Karena sistem kami tidak memberlakukan tagihan berulang otomatis, Anda tidak perlu mengajukan pembatalan untuk menghentikan pemotongan dana di masa depan. Hak akses Pro Anda tetap aktif penuh sampai akhir masa 30 hari yang telah dibayar, dan setelahnya beralih ke kuota Free secara otomatis tanpa penalti. Seluruh konfigurasi Anda tetap disimpan dengan aman.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          3. Pengembalian Dana (Refund) &amp; Transaksi Ganda
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Pada umumnya, pembelian paket Pro yang telah terverifikasi dan aktif bersifat final karena alokasi sumber daya pemantauan server langsung disediakan.
        </p>
        <p className="text-white/70 leading-relaxed m-0">
          Namun, kami berkomitmen untuk memproses refund penuh pada kondisi-kondisi sah berikut:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-white/70 text-xs">
          <li>
            <strong>Pembayaran Ganda (Duplicate Payment):</strong> Jika terjadi pemotongan saldo ganda untuk satu nomor transaksi akibat anomali teknis gateway atau bank.
          </li>
          <li>
            <strong>Kegagalan Aktivasi Sistemik:</strong> Jika dana Anda telah terpotong namun sistem gagal mengaktifkan hak akses Pro dalam waktu 24 jam setelah bukti pembayaran disampaikan.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2 m-0">
          4. Prosedur Pengajuan Refund
        </h2>
        <p className="text-white/70 leading-relaxed m-0">
          Untuk mengajukan permohonan pengembalian dana, kirimkan email resmi ke:
        </p>
        <div className="p-4 rounded border border-white/10 bg-white/[0.03] text-xs font-mono space-y-1">
          <p className="m-0 text-cyan-300 font-semibold">Email: support@raytech.cloud</p>
          <p className="m-0 text-white/60">Subjek: [PERMOHONAN REFUND] - Nomor Invoice / Email Akun</p>
          <p className="m-0 text-white/60">Lampirkan: Bukti transfer/screenshot mutasi dan detail kendala.</p>
        </div>
      </section>
    </LegalShell>
  )
}
