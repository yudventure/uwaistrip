# Uwais Raja Ampat Trip

Repositori untuk brand identity dan website Uwais Raja Ampat Trip, operator **open trip** dan **private trip** di Raja Ampat.

## Isi

| Folder | Isi |
| --- | --- |
| `brand/` | Brand identity dan design system: buku panduan brand (`brand/README.md`), token warna/tipografi/jarak (`tokens.json`, `tokens.css`), font, logo dan turunannya, grafis, serta komponen website (`components/`). |
| `deliverables/` | Paket untuk klien: `Uwais-Brand-Identity.zip` (logo, warna, font, grafis, mockup) dan PDF pedoman identitas brand. Sumber slide di `brand/presentasi/`. |
| `docs/` | Riset UI/UX website: `riset-ui-ux-website.md` (sumber) dan `riset-ui-ux-website.html` (versi halaman). |
| `web/` | Website (Next.js + React + Tailwind CSS) dan dashboard admin `/kelola` untuk open trip dan private trip, dengan database MySQL. Panduan deploy Hostinger: `web/DEPLOY.md`. |

## Website

```bash
cd web
npm install
cp .env.example .env   # isi DB_* bila ada MySQL lokal; tanpa itu situs memakai data contoh
npm run dev            # http://localhost:3000, admin di /kelola
```

- **Situs publik:** beranda, daftar dan detail open trip (jadwal + sisa kursi + pemesanan), formulir private trip empat langkah, panduan, cara pesan, tentang, FAQ. Semua tombol pesan berlanjut ke WhatsApp dengan kode pesanan.
- **Dashboard `/kelola`** (pola Bakoeria, khusus trip): ringkasan, jadwal & manifest per keberangkatan, pesanan open trip, papan private trip (permintaan → penawaran → DP → lunas), tamu, produk trip & itinerary, paket & tarif private, keuangan (pembayaran, refund, pengeluaran per jadwal, piutang), laporan, pengaturan website, serta pengguna dengan peran Developer, Pemilik, Admin, Keuangan, dan Pemandu.
- **Deploy:** lihat [`web/DEPLOY.md`](web/DEPLOY.md).

## Brand dalam satu layar

- **Warna utama:** Biru Uwais `#053264`, Laut Dalam `#061F3D`, Emas Cendrawasih `#AC8858`, Emas Pasir `#D4BC91`, Gading `#F7F3EA`, Biru Laguna `#2E5A75`.
- **Huruf:** Cinzel (judul, gema tulisan UWAIS di logo) dan Plus Jakarta Sans (teks).
- **Logo:** logo utama (ilustrasi), logo horizontal untuk header website, wordmark, dan monogram untuk favicon/foto profil — semua di `brand/assets/Logo/`.
- **Tagline:** *Raja Ampat Seutuhnya.* — kalimat pendukung: *Dari puncak karst hingga dasar laut, bersama Uwais.*

## Mengubah token atau komponen

`tokens.json` dan `tokens.css` dibuat dari satu sumber:

```bash
node brand/scripts/build-tokens.mjs
```

```bash
node brand/scripts/build-components.mjs
```

Pratinjau komponen (`brand/components/*/preview.html`) memuat logo lewat alamat aset design system (`/_blob/...`, daftar di `brand/assets/blob-ids.json`); berkas aslinya ada di `brand/assets/`.
