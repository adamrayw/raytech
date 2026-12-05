# Raytech Chat

`/chat` memakai route server `POST /api/chat`. Route itu memanggil Helipod langsung, tanpa meneruskan pesan ke backend Raytech Signal atau membawa konteks saham.

Atur variabel berikut di `.env.local` pada root `raytech` untuk pengembangan, atau di environment server untuk hosting:

- `HELIPOD_API_KEY`: kunci Helipod server-side. Gunakan kunci khusus Raytech Chat jika tersedia supaya kuotanya terpisah dari Signal.
- `HELIPOD_MODEL`: opsional. Default `hy3`, sama dengan default chat Raytech Signal.


Jangan commit nilai variabel tersebut dan jangan beri prefix `NEXT_PUBLIC_`. Jalankan `npm run dev`, lalu buka `/chat`. Tanpa API key yang dikonfigurasi, route tidak mengirim request ke Helipod.

Percakapan hanya ada di memori tab dan hilang saat halaman dimuat ulang. Pesan terbaru dikirim ke Helipod untuk membentuk konteks jawaban. Siapa pun yang bisa membuka `/chat` dapat mengirim pesan. Batas permintaan dibagi bersama per proses, bukan per pengguna atau lintas instance. Untuk deployment publik, atur batas kuota di Helipod dan pertimbangkan pembatasan laju terpusat.
