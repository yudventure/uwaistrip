/**
 * DATA CONTOH — harga, tanggal, kuota, dan itinerary di sini belum data asli Uwais.
 * Dipakai situs publik selama database belum berisi trip, dan bisa dimasukkan ke
 * database sekali klik dari dashboard (Trip → "Isi data contoh") untuk diedit.
 */
import type { Faq, Keberangkatan, PaketPrivate, TarifPrivate, Trip } from "@/lib/tipe";

const TERMASUK_DASAR = ["Kapal speedboat selama trip", "Makan 3x sehari", "Pemandu lokal", "Alat snorkeling dan pelampung", "Tiket kapal cepat Sorong–Waisai pp"];
const TIDAK_TERMASUK = ["Tiket pesawat ke/dari Sorong", "Kartu jasa lingkungan (PIN) Raja Ampat", "Pengeluaran pribadi dan tip"];

export const TRIP_CONTOH: Trip[] = [
  {
    id: "contoh-wayag",
    slug: "wayag-piaynemo-4h3m",
    nama: "Open Trip Wayag & Piaynemo",
    ringkas: "Dua puncak karst paling terkenal, laguna, dan snorkeling di perairan manta.",
    hari: 4,
    malam: 3,
    titikKumpul: "Sorong",
    kuota: 12,
    harga: 6950000,
    lencana: "Musim manta",
    foto: "/foto/piaynemo-laguna.jpg",
    fotoPosisi: "center 60%",
    sorotan: ["Puncak Wayag", "Piaynemo", "Telaga Bintang", "Pasir Timbul", "Snorkeling manta"],
    intro:
      "Rute klasik untuk kunjungan pertama ke Raja Ampat. Tiga malam di homestay tepi laut, dua pendakian singkat ke puncak karst untuk pemandangan gugusan pulau, dan waktu yang cukup untuk snorkeling.",
    itinerary: [
      { judul: "Sorong – Waisai – homestay", teks: "Jemput di Sorong, kapal cepat ke Waisai, lanjut ke homestay. Sore snorkeling di rumah karang dekat penginapan.", tag: ["Kapal cepat", "Snorkeling"] },
      { judul: "Wayag", teks: "Berangkat pagi ke utara. Mendaki puncak Wayag untuk melihat gugusan karst dari atas, lalu berenang di laguna.", tag: ["Pendakian ringan", "Laguna"] },
      { judul: "Piaynemo & Telaga Bintang", teks: "Naik tangga ke puncak Piaynemo, mampir ke Telaga Bintang, sore di Pasir Timbul saat air surut.", tag: ["Puncak karst", "Pasir Timbul"] },
      { judul: "Manta – Waisai – Sorong", teks: "Pagi mencari manta (peluang besar Des–Apr), kembali ke Waisai dan kapal cepat ke Sorong.", tag: ["Manta"] },
    ],
    termasuk: ["Kapal speedboat selama trip", "Homestay 3 malam (berbagi kamar)", "Makan 3x sehari", "Pemandu lokal", "Alat snorkeling dan pelampung", "Tiket kapal cepat Sorong–Waisai pp"],
    tidakTermasuk: TIDAK_TERMASUK,
    aktif: true,
    urutan: 1,
  },
  {
    id: "contoh-dampier",
    slug: "selat-dampier-arborek-3h2m",
    nama: "Open Trip Selat Dampier & Arborek",
    ringkas: "Trip singkat untuk pecinta snorkeling: kampung Arborek, Sawandarek, dan Pasir Timbul.",
    hari: 3,
    malam: 2,
    titikKumpul: "Sorong",
    kuota: 12,
    harga: 4950000,
    lencana: "",
    foto: "",
    fotoPosisi: "70% center",
    sorotan: ["Kampung Arborek", "Sawandarek", "Pasir Timbul", "Snorkeling terumbu"],
    intro:
      "Cocok untuk libur panjang akhir pekan. Fokus di Selat Dampier yang dekat dari Waisai, jadi lebih banyak waktu di air dan lebih sedikit di perjalanan.",
    itinerary: [
      { judul: "Sorong – Waisai – Friwen", teks: "Kapal cepat ke Waisai, makan siang, snorkeling di dinding karang Friwen.", tag: ["Snorkeling"] },
      { judul: "Arborek & Sawandarek", teks: "Mengunjungi kampung wisata Arborek, snorkeling di dermaga, lalu ke Sawandarek. Sore di Pasir Timbul.", tag: ["Kampung wisata", "Terumbu"] },
      { judul: "Waisai – Sorong", teks: "Pagi santai di homestay, kembali ke Waisai dan Sorong.", tag: [] },
    ],
    termasuk: ["Kapal speedboat selama trip", "Homestay 2 malam (berbagi kamar)", ...TERMASUK_DASAR.slice(1)],
    tidakTermasuk: TIDAK_TERMASUK,
    aktif: true,
    urutan: 2,
  },
  {
    id: "contoh-misool",
    slug: "misool-5h4m",
    nama: "Open Trip Misool",
    ringkas: "Raja Ampat bagian selatan: laguna sunyi, tebing karst, dan air sebening kaca.",
    hari: 5,
    malam: 4,
    titikKumpul: "Sorong",
    kuota: 10,
    harga: 9850000,
    lencana: "Kuota kecil",
    foto: "",
    fotoPosisi: "85% center",
    sorotan: ["Laguna Misool", "Tebing karst", "Snorkeling", "Matahari terbenam di laut"],
    intro: "Untuk yang ingin Raja Ampat yang lebih sepi. Perjalanan lebih jauh ke selatan, rombongan lebih kecil, dan waktu lebih lama di setiap titik.",
    itinerary: [
      { judul: "Sorong – Misool", teks: "Perjalanan laut ke Misool, tiba sore dan beristirahat.", tag: ["Perjalanan laut"] },
      { judul: "Laguna & tebing karst", teks: "Menyusuri laguna dan tebing karst Misool, snorkeling di dua titik.", tag: ["Laguna", "Snorkeling"] },
      { judul: "Pulau-pulau selatan", teks: "Menjelajah pulau-pulau kecil, berenang di laguna tersembunyi, menikmati matahari terbenam.", tag: ["Fotografi"] },
      { judul: "Hari bebas di Misool", teks: "Snorkeling pagi, sore santai di homestay atau ikut nelayan setempat.", tag: [] },
      { judul: "Misool – Sorong", teks: "Kembali ke Sorong, tiba siang hari.", tag: [] },
    ],
    termasuk: ["Kapal selama trip", "Homestay 4 malam (berbagi kamar)", "Makan 3x sehari", "Pemandu lokal", "Alat snorkeling dan pelampung"],
    tidakTermasuk: TIDAK_TERMASUK,
    aktif: true,
    urutan: 3,
  },
];

type JadwalContoh = Omit<Keberangkatan, "terisi" | "ditahan" | "sisa"> & { terisiContoh: number };
const j = (id: string, tripId: string, mulai: string, selesai: string, kuota: number, terisiContoh: number): JadwalContoh => ({
  id,
  tripId,
  mulai,
  selesai,
  kuota,
  harga: null,
  status: "buka",
  catatan: "",
  terisiContoh,
});

/** Jadwal contoh. `terisiContoh` hanya untuk tampilan situs saat database kosong. */
export const JADWAL_CONTOH: JadwalContoh[] = [
  j("contoh-j1", "contoh-wayag", "2027-02-12", "2027-02-15", 12, 12),
  j("contoh-j2", "contoh-wayag", "2027-03-12", "2027-03-15", 12, 9),
  j("contoh-j3", "contoh-wayag", "2027-04-09", "2027-04-12", 12, 3),
  j("contoh-j4", "contoh-wayag", "2027-05-14", "2027-05-17", 12, 0),
  j("contoh-j5", "contoh-dampier", "2027-03-05", "2027-03-07", 12, 6),
  j("contoh-j6", "contoh-dampier", "2027-03-26", "2027-03-28", 12, 2),
  j("contoh-j7", "contoh-dampier", "2027-04-23", "2027-04-25", 12, 0),
  j("contoh-j8", "contoh-misool", "2027-04-01", "2027-04-05", 10, 6),
  j("contoh-j9", "contoh-misool", "2027-10-07", "2027-10-11", 10, 0),
];

export const PAKET_CONTOH: PaketPrivate[] = [
  {
    id: "contoh-keluarga",
    nama: "Private Trip Keluarga",
    untuk: "Keluarga & teman, 2–8 orang",
    durasi: "4H3M, bisa diubah",
    teks: "Satu kapal untuk rombonganmu sendiri, tempo santai, aman untuk anak dan orang tua.",
    poin: ["Tanggal bebas", "Rute disesuaikan", "Menu bisa diatur"],
    hargaDari: 8400000,
    satuan: "/orang (4 orang)",
    aktif: true,
    urutan: 1,
  },
  {
    id: "contoh-pasangan",
    nama: "Private Trip Pasangan",
    untuk: "Bulan madu & pasangan",
    durasi: "4H3M",
    teks: "Kamar terbaik di homestay, makan malam di dermaga, dan waktu bebas untuk berdua.",
    poin: ["Kamar pribadi", "Makan malam spesial", "Dokumentasi foto"],
    hargaDari: 13500000,
    satuan: "/orang (2 orang)",
    aktif: true,
    urutan: 2,
  },
  {
    id: "contoh-kantor",
    nama: "Private Trip Kantor & Komunitas",
    untuk: "Rombongan 10–30 orang",
    durasi: "3H2M atau 4H3M",
    teks: "Outing kantor, gathering komunitas, atau perjalanan sekolah dengan beberapa kapal.",
    poin: ["Proposal resmi", "Invoice perusahaan", "Koordinator rombongan"],
    hargaDari: 4900000,
    satuan: "/orang (min. 10 orang)",
    aktif: true,
    urutan: 3,
  },
];

export const TARIF_CONTOH: TarifPrivate[] = [
  { id: "contoh-t1", label: "2 orang", minPax: 2, maxPax: 2, harga: 12900000, urutan: 1 },
  { id: "contoh-t2", label: "3–4 orang", minPax: 3, maxPax: 4, harga: 8400000, urutan: 2 },
  { id: "contoh-t3", label: "5–6 orang", minPax: 5, maxPax: 6, harga: 7300000, urutan: 3 },
  { id: "contoh-t4", label: "7–8 orang", minPax: 7, maxPax: 8, harga: 6600000, urutan: 4 },
  { id: "contoh-t5", label: "9 orang atau lebih", minPax: 9, maxPax: null, harga: null, urutan: 5 },
];

export const DESTINASI = [
  { nama: "Wayag", teks: "Gugusan karst paling ikonik, dilihat dari puncaknya.", posisi: "20% center" },
  { nama: "Piaynemo", teks: "Tangga kayu ke puncak dengan pemandangan laguna biru toska.", posisi: "55% center" },
  { nama: "Selat Dampier", teks: "Arborek, Sawandarek, dan terumbu paling ramai ikan.", posisi: "75% 80%" },
  { nama: "Misool", teks: "Raja Ampat selatan yang sunyi: laguna, tebing, dan air jernih.", posisi: "90% center" },
];

/** Jawaban yang menyebut kebijakan (DP, pelunasan, pembatalan) adalah CONTOH — sesuaikan di dashboard → Website. */
export const FAQ_CONTOH: Faq[] = [
  { grup: "Umum", t: "Apa beda open trip dan private trip?", j: "Open trip: kamu bergabung dengan rombongan lain di jadwal tetap, biaya per orang lebih ringan. Private trip: satu kapal dan pemandu hanya untuk rombonganmu, tanggal dan rute bebas diatur." },
  { grup: "Umum", t: "Saya datang sendiri, bisa ikut?", j: "Bisa. Open trip memang dibuat untuk solo traveler dan pasangan. Kamar dibagi dengan peserta sesama jenis kecuali kamu memilih tambahan kamar pribadi." },
  { grup: "Umum", t: "Kapan waktu terbaik ke Raja Ampat?", j: "Oktober sampai April laut umumnya lebih tenang. Peluang bertemu manta paling besar Desember–April. Juni–Agustus angin lebih kencang di beberapa rute, jadi kami menyesuaikan jalur." },
  { grup: "Umum", t: "Apakah harus bisa berenang?", j: "Tidak wajib. Pelampung disediakan dan pemandu mendampingi di air. Kalau belum percaya diri, kamu tetap bisa menikmati laguna dari kapal atau pantai." },
  { grup: "Pemesanan", t: "Bagaimana cara memesan?", j: "Pilih trip dan tanggal, isi nama dan jumlah peserta, lalu kirim lewat WhatsApp. Admin kami mengirim rincian dan nomor rekening. Kursi aman setelah uang muka diterima." },
  { grup: "Pemesanan", t: "Berapa uang mukanya dan kapan pelunasan?", j: "Uang muka 30% dari total. Pelunasan paling lambat 14 hari sebelum keberangkatan (contoh kebijakan)." },
  { grup: "Pemesanan", t: "Bagaimana jika saya batal?", j: "Pembatalan lebih dari 30 hari sebelum berangkat: uang muka bisa dipindah ke jadwal lain. Kurang dari itu, uang muka tidak dapat dikembalikan (contoh kebijakan — tanyakan admin untuk detailnya)." },
  { grup: "Pemesanan", t: "Bagaimana jika cuaca buruk?", j: "Keselamatan nomor satu. Bila laut terlalu berombak, kami memindahkan rute ke sisi yang lebih tenang atau menggeser jadwal kunjungan. Kami tidak memaksakan perjalanan." },
  { grup: "Selama trip", t: "Apa yang perlu dibawa?", j: "Pakaian renang, baju ganti cepat kering, topi, kacamata hitam, sunscreen ramah terumbu, obat pribadi, obat anti mabuk laut, kantong kedap air, dan uang tunai secukupnya." },
  { grup: "Selama trip", t: "Apakah ada sinyal dan listrik?", j: "Sinyal ponsel terbatas di banyak pulau. Listrik di homestay biasanya menyala malam hari. Bawa power bank." },
  { grup: "Selama trip", t: "Apakah aman untuk anak-anak dan orang tua?", j: "Ya, terutama lewat private trip karena tempo dan rute bisa disesuaikan. Beri tahu kami usia peserta saat memesan agar kami siapkan pelampung yang pas." },
];
