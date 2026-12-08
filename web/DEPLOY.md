# Deploy ke Hostinger (Node.js)

Website ini adalah satu aplikasi Next.js (React + Tailwind CSS) dengan dashboard
admin di `/kelola` dan database MySQL bawaan Hostinger. Butuh paket **Business**
atau **Cloud** (yang punya menu *Node.js Web Apps*).

## 1. Buat aplikasi Node.js

hPanel → **Websites → Add website → Node.js Web App**, lalu pilih salah satu:

| Cara | Pengaturan build |
| --- | --- |
| **GitHub** (disarankan, deploy otomatis setiap push) | Repository `yudventure/uwaistrip`, Root directory `./web`, Build command `npm run build`, Entry file `server.js`, Node 20 atau 22 |
| **Dari akar repo** | Root directory `./`, Build command `npm run build`, Entry file `server.js` (membangun `web/` versi standalone) |
| **Unggah arsip** | Di komputer: `cd web && npm ci && npm run build:standalone && npm run package:archive`, lalu unggah `web/dist/app.zip`. Build command `npm run build` (tidak membangun ulang), Entry file `server.js` |

## 2. Database

hPanel → **Databases → MySQL Databases**: buat database dan penggunanya (beri
semua hak akses). Isi variabel `DB_NAME`, `DB_USER`, `DB_PASSWORD` di
environment aplikasi. `DB_HOST` tetap **127.0.0.1** (bukan `srvNNNN.hstgr.io`).

Tabel dibuat otomatis saat aplikasi pertama kali tersambung. Tidak perlu impor
apa pun. `database/skema.sql` hanya cadangan untuk phpMyAdmin.

## 3. Environment variables

Aplikasi → **Environment variables**. Salin dari `.env.example`. Nilai `-`
artinya belum diisi: aplikasi tetap menyala, fitur yang bergantung padanya saja
yang menunggu.

| Variabel | Wajib? | Isi |
| --- | --- | --- |
| `DB_HOST`, `DB_PORT` | ya | `127.0.0.1`, `3306` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | ya, untuk menyimpan pesanan | dari menu MySQL Databases |
| `PENYIAPAN_KUNCI` | ya, sekali | kata acak untuk membuat akun pertama di `/kelola`. Boleh dikosongkan (`-`) lagi setelah akun dibuat |
| `SESSION_SECRET` | tidak | 64 karakter acak. `-` = dibuat otomatis |
| `SITE_URL` | disarankan | `https://domainanda.com`, tanpa `/` di akhir |
| `WA_NOMOR` | disarankan | `62812…`. Bisa juga diisi di `/kelola → Website` |
| `SMTP_HOST`, `SMTP_PORT` | — | `smtp.hostinger.com`, `465` |
| `SMTP_USER`, `SMTP_PASS`, `EMAIL_DARI`, `EMAIL_ADMIN` | tidak | email Hostinger untuk notifikasi pesanan baru |

Setelah mengubah variabel, **restart** aplikasi.

## 4. Setelah tayang

1. Buka `https://domainanda.com/api/health` → harus `{"ok":true,"database":"ok"}`.
   `"tidak-diisi"` = variabel DB masih `-`; `"galat"` = buka `/kelola → Pengaturan`
   untuk penjelasan.
2. Buka `/kelola`, pilih **Siapkan akun pertama**, masukkan `PENYIAPAN_KUNCI`.
3. Di dashboard: **Produk open trip → Isi data contoh** untuk mulai dari trip contoh,
   ubah harga/itinerary/jadwal, lalu isi **Website** (nomor WA, rekening, FAQ).
4. Matikan **Mode pratinjau** di `/kelola → Website` bila nomor WA, rekening, dan
   foto asli sudah siap. Selama mode ini menyala situs tidak diindeks Google.

## Data di luar database

Akun tim dan pengaturan situs disimpan di `~/.uwais-data` (di luar folder
aplikasi, jadi tidak hilang saat redeploy). Atur lokasi lain dengan `UWAIS_DATA_DIR`.
