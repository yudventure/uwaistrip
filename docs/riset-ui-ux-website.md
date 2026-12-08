# Riset UI/UX Website Uwais Raja Ampat Trip

Dokumen ini merangkum riset tentang website yang efektif untuk menjual **open trip** dan **private trip** Raja Ampat, lalu menerjemahkannya menjadi struktur website, rancangan halaman, dan alur pemesanan untuk Uwais. Semua angka diberi sumber di bagian akhir.

## Ringkasan: tujuh keputusan utama

1. **Mobile-first dan cepat.** Lebih dari 60% pencarian travel dan akomodasi di Indonesia dilakukan lewat ponsel, dan sekitar 53% pengunjung ponsel pergi bila halaman butuh lebih dari 3 detik untuk tampil. Desain dimulai dari layar 375 px, foto dikompres, tombol pesan selalu terlihat.
2. **Dua jalur yang jelas sejak beranda.** Open Trip = *pilih tanggal* (jadwal tetap, sisa kursi). Private Trip = *rancang perjalanan* (formulir singkat → penawaran). Jangan campur keduanya dalam satu alur.
3. **Halaman detail trip yang lengkap.** Riset Baymard menemukan hingga 83% situs tur tidak selalu menampilkan info detail, padahal peserta uji hampir tidak pernah mengeluh "terlalu banyak informasi". Wajib ada: durasi dan jam, meeting point + peta, itinerary per hari, termasuk/tidak termasuk, syarat peserta, kebijakan pembayaran dan pembatalan.
4. **Harga dan ketersediaan terlihat lebih awal.** Harga per orang tampil di kartu daftar, dan setiap tanggal keberangkatan langsung menunjukkan sisa kursi dan harganya — bukan disembunyikan di kalender.
5. **WhatsApp sebagai kanal konversi fase 1**, lewat tombol yang mengisi pesan otomatis (nama trip, tanggal, jumlah orang). Pembayaran DP online menyusul di fase 2.
6. **Bukti yang bisa diperiksa.** Rating dan ulasan Google/TripAdvisor yang ditautkan ke sumbernya, legalitas usaha, standar keselamatan, dan foto asli — testimoni buatan sendiri dianggap bias oleh calon pembeli.
7. **Konten panduan untuk SEO.** Halaman "kapan waktu terbaik", "cara ke Raja Ampat", dan "rincian biaya" menarik pencari yang belum memutuskan, lalu mengarahkan mereka ke jadwal.

## 1. Siapa yang dilayani

| | Open Trip | Private Trip |
| --- | --- | --- |
| Siapa | Solo traveler, berdua dengan teman, pekerja muda dan mahasiswa | Keluarga (termasuk anak dan lansia), pasangan/bulan madu, rombongan kantor/komunitas, wisatawan mancanegara |
| Motivasi | Biaya lebih ringan karena berbagi kapal; tanggal pasti; teman perjalanan baru | Waktu dan rute bebas; privasi dan kenyamanan; minat khusus (diving, fotografi, birdwatching) |
| Kekhawatiran | Trip batal karena kuota kurang; biaya tersembunyi; cocok tidak dengan rombongan | Harga per orang; kualitas homestay/resort/kapal; keamanan untuk anak/lansia |
| Yang harus terlihat di website | Jadwal + sisa kursi + status "pasti berangkat", harga lengkap, kebijakan bila kuota tidak terpenuhi | Paket contoh, tabel harga per jumlah peserta, pilihan akomodasi, formulir rancang trip |
| Tombol utama | Pilih tanggal → Pesan via WhatsApp / Bayar DP | Rancang private trip → Minta penawaran |

Tamu mancanegara membutuhkan versi bahasa Inggris, kisaran harga dalam USD, dan cara bayar internasional (kartu kredit, transfer internasional).

## 2. Temuan riset UX

**Dari riset Baymard tentang situs pemesanan tur & pengalaman** (lebih dari 311 sesi uji pengguna, 1.200+ masalah kegunaan, 280+ pedoman):

- Pengguna sangat teliti karena harga tur bisa ratusan dolar, dan biasanya membandingkan **5 pilihan atau lebih**. Pengalaman pemesanan yang buruk membuat mereka pindah ke operator lain.
- **Info dasar sering hilang**, dan tanpa itu pengguna tidak mau mulai memesan: durasi dan jam mulai, titik keberangkatan/meeting point, batasan (usia, kondisi fisik), deskripsi lengkap, kebijakan pembatalan. Hingga **83%** situs tidak selalu menyediakan info tur yang detail.
- **Harga di halaman daftar.** Tanpa harga, pengguna membuka setiap halaman detail satu per satu hanya untuk melihat harganya.
- **Peta.** Pengguna mengharapkan peta rute dan peta titik keberangkatan; **57%** situs tidak selalu memasang peta di halaman detail, dan tanpa peta pengguna mencarinya di Google atau pergi.
- **Ulasan pihak ketiga.** Testimoni yang dikurasi sendiri dianggap bias. Tautkan rating agregat (Google, TripAdvisor) ke ulasan aslinya; **85%** situs tidak melakukannya.
- **Filter khusus industri.** Sediakan 5–10 filter yang relevan (durasi, aktivitas, cocok untuk keluarga, tingkat kesulitan, makan termasuk); **40%** situs tidak menyediakannya.
- **Pemilih tanggal harus menampilkan ketersediaan dan harga per tanggal.** Dalam pengujian, pengguna mengeklik banyak tanggal hanya untuk mencari yang tersedia.
- **Contoh itinerary** mendapat reaksi positif. Foto, video, dan peta membantu pengguna membayangkan pengalaman.

**Perilaku mobile, kecepatan, dan tombol** (dikutip WeTravel dari beberapa studi):

- ±53% pengunjung ponsel pergi bila halaman memuat lebih dari 3 detik.
- Pengunjung 5× lebih mungkin pergi bila situs tidak nyaman di ponsel.
- Tombol aksi di bawah lipatan layar lebih jarang diklik — taruh CTA utama di layar pertama dan buat menempel saat scroll.
- Langkah pemesanan yang lebih sedikit membuat pemesanan lebih mungkin selesai.

**WhatsApp di pasar Indonesia:**

- Lebih dari 60% pencarian travel dan akomodasi di Indonesia dilakukan lewat smartphone (Think with Google).
- Operator selam iDive Komodo melaporkan 85% calon tamu yang menghubungi lewat WhatsApp akhirnya memesan (angka laporan sendiri, bukan studi independen).
- Pola yang umum di operator Indonesia: open trip dijual sebagai jadwal tetap, private trip ditangani sebagai permintaan/penawaran lewat chat.

**Pola tampilan kuota di industri trip laut** (PADI Travel, Bluewater Dive Travel): setiap tanggal keberangkatan ditampilkan bersama harga dan sisa kursi ("Only 3 spots left", "22/26 spots available"), dan "Sold out" untuk yang penuh. Ini pola yang tepat untuk open trip Uwais — dengan syarat angkanya jujur.

**Konteks pasar Raja Ampat:** penyedia open trip umumnya menawarkan 4 hari 3 malam hingga 5 hari 4 malam dengan meeting point di Sorong (bandara), jadwal tetap per bulan, dan harga mulai sekitar Rp 8,5 juta per orang untuk paket speedboat (data 2025 salah satu penyedia; cek ulang untuk 2027). Musim terbaik yang paling sering dirujuk adalah **Oktober–April** (laut lebih tenang), dengan peluang manta tertinggi sekitar **Desember–Maret/April**; pertengahan Juni–September cenderung berombak.

## 3. Pola yang layak ditiru

| Pola | Contoh di industri | Terapkan di Uwais |
| --- | --- | --- |
| Ringkasan fakta trip di bagian atas | Operator tur petualangan internasional | Baris fakta: durasi, meeting point, ukuran rombongan, tingkat aktivitas, musim |
| Kotak pemesanan menempel di samping, bilah bawah di ponsel | Platform aktivitas wisata (marketplace tur) | Komponen BookingPanel + bilah `uw-mbar` |
| Daftar keberangkatan + sisa kursi | Situs liveaboard dan dive travel | Komponen DepartureDates |
| Itinerary per hari dengan foto | Operator tur petualangan | Komponen Itinerary, hari pertama selalu terbuka |
| Rating agregat dengan tautan ke sumber | Rekomendasi Baymard | Strip "4,9 di Google (xx ulasan)" yang membuka Google |
| Chat sebagai kanal penutupan | Operator Indonesia | Tombol "Pesan via WhatsApp" dengan pesan terisi |

## 4. Arsitektur informasi (sitemap)

```
Beranda
├── Open Trip ............ daftar + filter + jadwal per bulan
│   └── [Nama trip] ....... detail, tanggal, itinerary, pesan
├── Private Trip ......... paket contoh, harga per jumlah orang
│   ├── [Nama paket]
│   └── Rancang Trip ...... formulir 4 langkah → penawaran
├── Destinasi & Panduan
│   ├── Wayag · Piaynemo · Arborek · Misool · …
│   ├── Waktu terbaik ke Raja Ampat
│   ├── Cara ke Raja Ampat (via Sorong)
│   ├── Rincian biaya & PIN Raja Ampat
│   └── Apa yang dibawa · Aturan konservasi
├── Galeri & Ulasan
├── Tentang Kami ......... cerita, tim & pemandu, legalitas, keselamatan, kapal & homestay
├── FAQ
├── Cara Pesan & Pembayaran
└── Kebijakan ............ pembayaran, pembatalan & reschedule, privasi
(EN) English version untuk tamu mancanegara
```

Menu utama: **Open Trip · Private Trip · Destinasi · Galeri · Tentang Kami · FAQ** + tombol WhatsApp di kanan. Footer: kontak, jam layanan admin, legalitas, tautan kebijakan, media sosial.

## 5. Rancangan halaman kunci

### Beranda — urutan section

1. **Hero**: foto/video asli Raja Ampat (Bingkai U atau layar penuh dengan overlay `navy-900`), judul Cinzel, satu kalimat janji brand, dua tombol jalur: **Lihat jadwal open trip** dan **Rancang private trip**.
2. **Strip kepercayaan**: rating Google bertautan, jumlah tamu (hanya bila datanya nyata), izin usaha, asuransi.
3. **Open trip terdekat**: 3–6 TripCard dengan tanggal dan sisa kursi + tautan "Lihat semua jadwal".
4. **Open vs Private**: perbandingan dua kolom (harga, fleksibilitas, cocok untuk siapa).
5. **Paket private trip populer**.
6. **Kenapa Uwais**: 3–4 alasan konkret (operator lokal, harga transparan, standar keselamatan, kebijakan pasti berangkat).
7. **Kapan sebaiknya berangkat**: grafik bulan (laut tenang, musim manta).
8. **Ulasan** dari Google/TripAdvisor, ditautkan ke sumbernya.
9. **Galeri** foto asli / feed Instagram.
10. **FAQ singkat** (5 pertanyaan paling sering).
11. **Ajakan penutup** + tombol WhatsApp.

### Daftar Open Trip

- Default urut **tanggal terdekat**, dikelompokkan per bulan.
- Filter: bulan, durasi, kisaran harga, aktivitas (snorkeling, diving, trekking), hanya yang masih ada kursi.
- Kartu menampilkan foto, durasi, meeting point, tanggal terdekat + sisa kursi, harga per orang, satu tombol.

### Detail Open Trip — halaman terpenting

**Layar pertama:** galeri (1 foto besar + 4 kecil), nama trip, rating bertautan, badge, baris fakta kunci (durasi, meeting point, ukuran rombongan, tingkat aktivitas), harga, dan tombol utama.

**Isi halaman (urut):**

1. Sorotan trip (4–6 poin)
2. Jadwal keberangkatan + sisa kursi (DepartureDates)
3. Itinerary per hari (Itinerary)
4. Termasuk / tidak termasuk (dua kolom, ikon centang/silang)
5. Peta rute dan meeting point
6. Kapal, homestay/resort, dan makan
7. Yang perlu dibawa; syarat peserta (usia, kesehatan, bisa berenang atau tidak)
8. Pembayaran, pembatalan, reschedule, dan apa yang terjadi bila kuota tidak terpenuhi atau cuaca buruk
9. Ulasan
10. FAQ trip ini
11. Trip lain yang mirip

**Desktop:** BookingPanel menempel di kolom kanan. **Ponsel:** bilah bawah berisi harga + tombol, membuka panel sebagai bottom sheet.

### Private Trip

- 3–4 **paket contoh** sebagai titik awal, plus pilihan "Rancang sendiri".
- **Tabel harga per orang menurut jumlah peserta** (misalnya 2, 4, 6, 8+ orang) agar calon tamu langsung tahu kisarannya.
- **Formulir Rancang Trip 4 langkah** dengan indikator progres:
  1. Tanggal (atau "fleksibel") dan durasi
  2. Jumlah dewasa dan anak
  3. Minat (snorkeling, diving, birdwatching, fotografi, bulan madu) dan akomodasi (homestay, resort, liveaboard)
  4. Kontak (nama, nomor WhatsApp, email)
- Hasil: ringkasan + **perkiraan kisaran harga**, lalu tombol yang mengirim ringkasan itu ke WhatsApp admin. Tampilkan janji waktu balas yang sanggup dipenuhi admin.

### Halaman panduan & destinasi

Artikel yang menjawab pertanyaan sebelum memesan, masing-masing diakhiri kartu trip yang relevan. Ini sumber utama trafik organik.

## 6. Alur pemesanan

**Fase 1 — WhatsApp terstruktur (bisa diluncurkan cepat):**

1. Pengunjung memilih trip → tanggal → jumlah peserta.
2. Tombol **Pesan via WhatsApp** membuka chat dengan pesan terisi, contoh:
   *"Halo Uwais, saya mau ikut Open Trip Wayag & Piaynemo tanggal 12–15 Mar 2027 untuk 2 orang. Nama saya …"*
3. Admin mengonfirmasi kursi dan mengirim tagihan DP.
4. Setelah DP: e-voucher (PDF berdesain brand) dikirim via WhatsApp dan email.
5. Pengingat pelunasan H-30 dan info persiapan H-7.

**Fase 2 — pembayaran online:**

pilih tanggal → jumlah peserta → data pemesan (tanpa perlu membuat akun) → data peserta (boleh diisi nanti) → bayar DP lewat payment gateway (virtual account, QRIS, e-wallet, kartu) → e-voucher otomatis → pengingat pelunasan otomatis. Kuota di website berkurang otomatis setelah DP masuk. Tombol WhatsApp tetap ada sebagai bantuan.

## 7. Prinsip UI

- **Mobile-first**: tombol penting di jangkauan jempol, target sentuh ≥ 44 px, bilah pesan menempel di bawah.
- **Harga jujur**: per orang, apa yang termasuk, besar DP, dan biaya di luar paket — di dekat harga, bukan di halaman lain.
- **Ketersediaan jujur**: sisa kursi nyata; tidak ada hitung mundur palsu.
- **Satu tombol utama per layar.**
- **Foto asli berukuran besar**; Bingkai U untuk 1–2 gambar per halaman.
- **Aksesibilitas**: kontras AA (sudah dijamin oleh token warna brand), teks alt pada foto, fokus keyboard terlihat.
- **Performa**: gambar WebP dengan lazy-load, video hero ringan dengan poster, target LCP < 2,5 detik di 4G.
- **Dua bahasa**: Indonesia (utama) dan Inggris; harga IDR, dengan kisaran USD di versi Inggris.

## 8. SEO dan pengukuran

- Kata kunci inti: *open trip raja ampat*, *open trip raja ampat 2027*, *paket wisata raja ampat*, *private trip raja ampat*, *harga trip raja ampat*, *raja ampat tour package*.
- Satu halaman per paket, satu halaman jadwal per bulan, dan artikel panduan.
- Data terstruktur schema.org: `TouristTrip` + `Offer` per paket, `FAQPage`, `LocalBusiness`, `AggregateRating` (hanya dari ulasan asli).
- Profil Google Business aktif dan dihubungkan ke website.
- Analitik: GA4 dengan event klik WhatsApp, pilih tanggal, kirim formulir rancang trip, dan mulai pembayaran; Meta Pixel untuk iklan.

## 9. Rekomendasi teknologi

- **Fase 1:** website statis berbasis Astro (atau Next.js) memakai token dan komponen brand yang sudah dibuat; data trip dan jadwal di file/CMS ringan; formulir private trip ke WhatsApp + email; hosting di Vercel, Netlify, Cloudflare Pages, atau Hostinger.
- **Fase 2:** basis data jadwal dan kuota dengan panel admin (misalnya CMS headless atau Supabase), payment gateway lokal (Midtrans atau Xendit) untuk DP, e-voucher dan pengingat otomatis.
- Alternatif tanpa kode (WordPress + plugin tur) lebih cepat dipasang tetapi lebih berat dan sulit disesuaikan dengan identitas brand.

## 10. Konten yang perlu disiapkan pemilik

- [ ] Foto dan video asli: destinasi, bawah laut, rombongan, tim/pemandu, kapal, homestay (minimal ±30 foto berkualitas)
- [ ] Daftar paket: itinerary per hari, harga, termasuk/tidak termasuk, kuota minimum–maksimum
- [ ] Jadwal open trip 12 bulan ke depan
- [ ] Kebijakan: DP, pelunasan, pembatalan, reschedule, kuota tidak terpenuhi, cuaca buruk
- [ ] Legalitas dan keselamatan: NIB/izin usaha, asuransi, standar keselamatan kapal, sertifikasi pemandu (bila ada)
- [ ] Profil Google Business dan/atau TripAdvisor untuk ulasan
- [ ] Nomor WhatsApp Business, email, nama domain
- [ ] Cerita brand: makna nama "Uwais", siapa pendirinya, kenapa Raja Ampat

## Langkah berikutnya

1. Tinjau dan setujui brand identity (warna, font, monogram, logo horizontal).
2. Kumpulkan konten pada daftar di atas.
3. Desain beranda dan halaman detail open trip (desktop + ponsel).
4. Bangun website fase 1, lalu uji dengan 3–5 calon tamu sebelum diluncurkan.

## Sumber

- Baymard Institute — [Tours & Experiences: research launch](https://baymard.com/blog/tours-and-experiences-launch)
- Baymard Institute — [Travel site UX best practices](https://baymard.com/blog/travel-site-ux-best-practices)
- Baymard Institute — [Date picker design examples](https://baymard.com/ecommerce-design-examples/date-picker)
- WeTravel Academy — [UX tips to increase travel website conversion](https://academy.wetravel.com/ux-tips-travel-websites-conversion-rate)
- Think with Google — [Indonesia's new path to purchase: mobile](https://thinkwithgoogle.com/intl/en-apac/consumer-insights/consumer-trends/indonesias-new-path-to-purchase-mobile-is-road-most-travelled)
- WhatsApp Business — [Kisah iDive Komodo](https://www.whatsapp.com/stories/business/Indonesia/idive-komodo)
- SleekFlow — [Studi kasus Paipai Travel (open trip & private trip)](https://sleekflow.io/id-id/customer-stories/paipaitravel-customer-stories)
- PADI Travel — [Daftar liveaboard](https://travel.padi.com/widget/s/all?aid=20932) · Bluewater Dive Travel — [Odyssey liveaboard](https://www.bluewaterdivetravel.com/liveaboard/odyssey)
- Indonesia Juara — [Open Trip Raja Ampat](https://indonesiajuara.asia/en/open-trip-raja-ampat) · Komodo Luxury — [Open Trip Raja Ampat](https://www.komodoluxury.com/id/paket-wisata/paket-wisata-raja-ampat/open-trip-raja-ampat/)
- Musim Raja Ampat — [Responsible Travel](https://www.responsibletravel.com/holidays/raja-ampat/travel-guide/best-time-to-visit-raja-ampat) · [Bluewater: Raja Ampat dive season](https://www.bluewaterdivetravel.com/article/raja-ampat-dive-season-explained) · [Rough Guides](https://www.roughguides.com/indonesia/raja-ampat)
