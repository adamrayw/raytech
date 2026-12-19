# Raytech Chat

`/chat` memakai route server `POST /api/chat`. Route itu memanggil Helipod langsung, tanpa meneruskan pesan ke backend Raytech Signal atau membawa konteks saham.

Atur variabel berikut di `.env.local` pada root `raytech` untuk pengembangan, atau di environment server untuk hosting:

- `HELIPOD_API_KEY`: kunci Helipod server-side. Gunakan kunci khusus Raytech Chat jika tersedia supaya kuotanya terpisah dari Signal.
- `HELIPOD_MODEL`: opsional. Default `hy3`, sama dengan default chat Raytech Signal.
- `CHAT_LIMIT_DB`: opsional. Path absolut SQLite untuk batas laju chat. Jika kosong, route memakai `IMAGE_QUOTA_DB`.


Jangan commit nilai variabel tersebut dan jangan beri prefix `NEXT_PUBLIC_`. Jalankan `npm run dev`, lalu buka `/chat`. Tanpa API key yang dikonfigurasi, route tidak mengirim request ke Helipod.

Jawaban dikirim sebagai SSE (`text/event-stream`) dan tampil sambil ditulis. Percakapan disimpan di `sessionStorage` tab yang sama, jadi bertahan saat refresh dan hilang saat tab ditutup. Konteks yang dikirim ke Helipod hanya 9 pesan terakhir, dan batas itu ditampilkan di catatan bawah. Ada tombol hentikan saat jawaban berjalan, salin per jawaban, dan ulangi untuk jawaban terakhir.

Batasnya 10 permintaan per menit per IPv4 atau subnet IPv6 `/64`, memakai header `X-Raytech-Client-IP` yang sama seperti fitur gambar. Identitas disimpan sebagai HMAC di SQLite (`CHAT_LIMIT_DB`, atau `IMAGE_QUOTA_DB` bila kosong), bukan IP mentah. Jika SQLite tidak bisa dibuka, batas jatuh ke memori per proses. Ini bukan pengenal pengguna dan tidak membatasi biaya total, jadi tetap atur batas kuota dan biaya di Helipod.

## Image Generation

`/chat` memiliki mode **Image Generation**. `GET /api/image` membaca sisa jatah. `POST /api/image` menerima `{ "prompt": "..." }` dan mengirim satu permintaan async ke [`seedream-image-v5.0-flash`](https://docs.helipod.io/docs/ai-gateway/images), tanpa retry POST otomatis. Jika Helipod membalas `202`, Raytech menyimpan metadata job di SQLite dan tab mengecek `GET /api/image?job=...` sampai ada hasil. ID job bertahan saat refresh di tab yang sama, dan aksesnya tetap dibatasi pada IP yang membuat job. Gambar ditampilkan dari URL sementara Helipod; file gambar dan prompt tidak disimpan di VPS. SQLite hanya menyimpan ID job, status, dan URL hasil atau pesan error. Entri selesai yang berumur lebih dari tujuh hari dibersihkan saat job baru dibuat.

Batasnya dua gambar berhasil per IPv4 atau subnet IPv6 `/64`, tanpa reset berkala. Pengguna dengan jaringan/IP keluar yang sama bisa berbagi jatah. Ini bukan pengenal perangkat dan tidak mencegah pergantian jaringan atau VPN. SQLite mereservasi slot secara atomik sebelum memanggil upstream dan mengembalikannya jika API tidak bisa mengirim hasil. Jika proses container mati di tengah request atau SQLite gagal menulis saat pengembalian, reservasi bisa tertinggal dan perlu dikoreksi manual. Kuota lama tidak dibedakan antara gagal dan berhasil, sehingga tidak bisa dipulihkan otomatis. Simpan database dan secret yang sama pada setiap deploy.

### VPS Docker (satu host)

1. Pakai Node.js 22.13+ dan siapkan direktori data persisten di host, misalnya `/opt/raytech/landing-data`. Beri akses tulis hanya kepada UID/GID proses container dan administrator. Untuk image yang menjalankan Next sebagai `1001:1001`, contohnya `sudo install -d -m 0700 -o 1001 -g 1001 /opt/raytech/landing-data`.
2. Tambahkan env ke `/opt/raytech/landing/.env` yang sudah diteruskan `deploy-raytech`. `IMAGE_QUOTA_SECRET` harus rahasia, minimal 32 karakter; buat dengan `openssl rand -hex 32` dan jangan dirotasi tanpa rencana untuk kuota lama. Opsional: `HELIPOD_IMAGE_API_KEY` memakai key khusus dan memisahkan biaya gambar dari chat. Jika kosong, route memakai `HELIPOD_API_KEY`.

   ```dotenv
   IMAGE_QUOTA_DB=/data/image-quota.sqlite
   IMAGE_QUOTA_SECRET=
   IMAGE_TRUST_PROXY=1
   ```

3. Tetap bind container ke `127.0.0.1` dan tambahkan ke bagian `docker run` di `deploy-raytech`, sebelum nama image:

   ```bash
   --mount type=bind,src=/opt/raytech/landing-data,dst=/data \
   ```

4. Pada blok Nginx yang meneruskan request ke Next, pastikan proxy **menimpa** header identitas dengan alamat klien, tidak meneruskan header dari pengunjung:

   ```nginx
   proxy_set_header X-Raytech-Client-IP $remote_addr;
   ```

   Jika ada CDN/proxy di depan Nginx, konfigurasikan real-IP hanya dari jaringan proxy yang tepercaya sebelum memakai `$remote_addr`. Jika tidak, pengguna CDN bisa berbagi satu jatah atau terbagi berdasarkan IP edge. Jangan buka akses langsung ke origin Next; route hanya mengandalkan header tersebut saat `IMAGE_TRUST_PROXY=1`. Jika identitas atau database tidak tersedia, pembuatan gambar dinonaktifkan. Sesudah validasi konfigurasi Nginx (`sudo nginx -t`), reload Nginx dan jalankan `deploy-raytech`.

SQLite ini untuk satu host dengan disk lokal. Jika akan menjalankan beberapa host, pindahkan kuota ke penyimpanan atomik bersama. Atur juga batas biaya/rate di sisi gateway atau reverse proxy sebelum membuka akses luas; kuota dua per IP bukan batas total pengeluaran.

Untuk `npm run dev`, `IMAGE_TRUST_PROXY` boleh kosong dan semua request memakai satu jatah lokal. Tetap isi secret, key, dan path absolut SQLite yang bisa ditulis, di luar source tree.

Untuk mengecek deploy tanpa mengurangi jatah, buka tab Image Generation atau jalankan `curl -fsS https://raytech.cloud/api/image`. Hasil normal berbentuk `{"limit":2,"remaining":2}` untuk IP yang belum pernah memakai fitur ini. Tes logika lokal: `node --experimental-strip-types --test tests/image-quota.test.mjs`.
