/**
 * DATA CONTOH — harga, tanggal, kuota, dan itinerary di sini belum data asli Uwais.
 * Dipakai situs publik selama database belum berisi trip, dan bisa dimasukkan ke
 * database sekali klik dari dashboard (Trip → "Isi data contoh") untuk diedit.
 */
import type { Faq, Keberangkatan, PaketPrivate, TarifPrivate, Trip } from "@/lib/tipe";

/**
 * Open trip dari Sorong mengikuti listing patokan di DAMPIER (One Day Trip
 * Piaynemo, lalu Piaynemo & Kali Biru 2 hari 1 malam dan 3 hari 2 malam):
 * rute, isi paket, kuota 10 sampai 30 orang, dan batas kuota H-3.
 */
const KUMPUL = { titikKumpul: "Sorong", tempatKumpul: "Dermaga Usahamina, Sorong", jamKumpul: "07.00", jamBerangkat: "07.30" };
const KUOTA = { kuota: 30, minimal: 10, batasHari: 3 };
const TERMASUK_AWAL = ["Speedboat pulang pergi dari Sorong", "Pemandu lokal", "Tiket masuk tempat wisata", "Asuransi", "Jaket pelampung", "Alat snorkel"];
const DOKUMENTASI = "Dokumentasi drone, action cam, dan kamera mirrorless";
const BELUM_TERMASUK = ["Tiket pesawat ke dan dari Sorong", "Penginapan sebelum dan sesudah trip", "Retribusi wisata Raja Ampat", "Tip pemandu dan keperluan pribadi"];
const PERLU_DIKETAHUI = [
  "Kumpul pukul 07.00. Peserta yang terlambat lebih dari 10 menit ditinggal dan dianggap mengundurkan diri tanpa pengembalian uang.",
  "Sudah di Raja Ampat? Speedboat bisa menjemput di Kri, Mansuar, atau Waisai dengan biaya tambahan Rp 500.000 per perahu.",
  "Peserta dalam keadaan sehat dan mengikuti arahan pemandu selama trip.",
  "Cuaca buruk bisa mengubah urutan atau rute perjalanan demi keselamatan.",
];
const HARI_PIAYNEMO = "Berangkat pagi dari Sorong ke Geosite Piaynemo, Telaga Bintang, Sauwandarek atau Yenbuba, dan Pasir Timbul.";
const TAG_PIAYNEMO = ["Geosite Piaynemo", "Telaga Bintang", "Snorkeling", "Pasir Timbul"];
const HARI_KALI_BIRU = "Ke Kali Biru, sungai berair jernih kebiruan di tengah hutan, lalu kembali ke Sorong.";

/** Trip contoh lama (Wayag, Misool): tanpa kuota minimal dan tanpa jam kumpul. */
const TANPA_KUOTA = { tempatKumpul: "", jamKumpul: "", jamBerangkat: "", jamKembali: "", minimal: 0, batasHari: 0, catatan: [] as string[] };
const TIDAK_TERMASUK = ["Tiket pesawat ke/dari Sorong", "Kartu jasa lingkungan (PIN) Raja Ampat", "Pengeluaran pribadi dan tip"];

export const TRIP_CONTOH: Trip[] = [
  {
    id: "contoh-oneday",
    slug: "one-day-trip-piaynemo",
    nama: "One Day Trip Piaynemo",
    ringkas: "Sehari penuh ke Geosite Piaynemo, Telaga Bintang, dan Pasir Timbul. Berangkat pagi dari Sorong, kembali sore di hari yang sama.",
    hari: 1,
    malam: 0,
    ...KUMPUL,
    jamKembali: "18.00",
    ...KUOTA,
    harga: 1900000,
    lencana: "",
    foto: "/foto/piaynemo-panorama.jpg",
    fotoPosisi: "center",
    sorotan: ["Geosite Piaynemo", "Telaga Bintang", "Snorkeling", "Pasir Timbul", "Dokumentasi drone"],
    intro:
      "Open trip sehari dari Kota Sorong. Kamu berangkat bersama tamu lain dalam satu speedboat, jadi jauh lebih hemat daripada menyewa perahu sendiri. Cocok kalau waktumu di Papua singkat tetapi tetap ingin melihat Raja Ampat.",
    itinerary: [
      { judul: "Geosite Piaynemo", teks: "Naik tangga kayu ke puncak untuk melihat gugusan pulau karst dan laguna dari atas.", tag: ["Puncak karst"] },
      { judul: "Telaga Bintang", teks: "Laguna berbentuk bintang yang terlihat dari atas bukit karang.", tag: ["Laguna"] },
      { judul: "Sauwandarek atau Yenbuba", teks: "Snorkeling di terumbu karang depan kampung. Salah satu dari dua kampung ini yang dikunjungi.", tag: ["Snorkeling"] },
      { judul: "Pasir Timbul", teks: "Gundukan pasir putih di tengah laut yang muncul saat air surut.", tag: ["Pasir putih"] },
    ],
    termasuk: [...TERMASUK_AWAL, "Makan siang, snack, dan air minum", DOKUMENTASI],
    tidakTermasuk: BELUM_TERMASUK,
    catatan: PERLU_DIKETAHUI,
    aktif: true,
    urutan: 1,
  },
  {
    id: "contoh-kalibiru2",
    slug: "piaynemo-kali-biru-2h1m",
    nama: "Open Trip Piaynemo & Kali Biru",
    ringkas: "Piaynemo dan sekitarnya di hari pertama, menginap di resort tepi laut, lalu ke Kali Biru sebelum kembali ke Sorong.",
    hari: 2,
    malam: 1,
    ...KUMPUL,
    jamKembali: "16.00",
    ...KUOTA,
    harga: 5000000,
    lencana: "",
    foto: "/foto/piaynemo-karst.jpg",
    fotoPosisi: "center",
    sorotan: ["Geosite Piaynemo", "Telaga Bintang", "Pasir Timbul", "Resort tepi laut", "Kali Biru"],
    intro:
      "Dua hari dari Sorong untuk yang ingin lebih dari sekadar pulang hari. Hari pertama sama dengan One Day Trip Piaynemo, lalu bermalam di resort tepi laut dan mampir ke Kali Biru di hari kedua.",
    itinerary: [
      { judul: "Piaynemo dan sekitarnya", teks: `${HARI_PIAYNEMO} Malamnya menginap di resort tepi laut.`, tag: TAG_PIAYNEMO },
      { judul: "Kali Biru", teks: HARI_KALI_BIRU, tag: ["Kali Biru"] },
    ],
    termasuk: [...TERMASUK_AWAL, "1 malam di resort tepi laut", "Makan 3 kali sehari", DOKUMENTASI],
    tidakTermasuk: BELUM_TERMASUK,
    catatan: PERLU_DIKETAHUI,
    aktif: true,
    urutan: 2,
  },
  {
    id: "contoh-kalibiru3",
    slug: "piaynemo-friwen-kali-biru-3h2m",
    nama: "Open Trip Piaynemo, Friwen & Kali Biru",
    ringkas: "Tiga hari lengkap: Piaynemo, Batu Pensil, Puncak Manyaifun dan Marindal, Friwen Wall, lalu Kali Biru.",
    hari: 3,
    malam: 2,
    ...KUMPUL,
    jamKembali: "",
    ...KUOTA,
    harga: 6200000,
    lencana: "",
    foto: "/foto/hero-4.jpg",
    fotoPosisi: "center 62%",
    sorotan: ["Geosite Piaynemo", "Batu Pensil", "Puncak Manyaifun", "Friwen Wall", "Kali Biru"],
    intro: "Paket paling lengkap di rute ini. Selain Piaynemo dan Kali Biru, ada satu hari penuh untuk Batu Pensil, dua puncak karst, dan Friwen Wall, dengan dua malam di resort.",
    itinerary: [
      { judul: "Piaynemo dan sekitarnya", teks: `${HARI_PIAYNEMO} Menginap di resort.`, tag: TAG_PIAYNEMO },
      { judul: "Batu Pensil sampai Friwen Wall", teks: "Ke Batu Pensil, Puncak Manyaifun, Puncak Marindal, dan Friwen Wall. Kembali menginap di resort.", tag: ["Batu Pensil", "Puncak Manyaifun", "Puncak Marindal", "Friwen Wall"] },
      { judul: "Kali Biru", teks: HARI_KALI_BIRU, tag: ["Kali Biru"] },
    ],
    termasuk: [...TERMASUK_AWAL, "2 malam di resort", "Makan 3 kali sehari", DOKUMENTASI],
    tidakTermasuk: BELUM_TERMASUK,
    catatan: PERLU_DIKETAHUI,
    aktif: true,
    urutan: 3,
  },
  {
    id: "contoh-wayag",
    slug: "wayag-piaynemo-4h3m",
    nama: "Open Trip Wayag & Piaynemo",
    ringkas: "Dua puncak karst paling terkenal, laguna, dan snorkeling di perairan manta.",
    hari: 4,
    malam: 3,
    titikKumpul: "Sorong",
    ...TANPA_KUOTA,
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
    urutan: 4,
  },
  {
    id: "contoh-misool",
    slug: "misool-5h4m",
    nama: "Open Trip Misool",
    ringkas: "Raja Ampat bagian selatan: laguna sunyi, tebing karst, dan air sebening kaca.",
    hari: 5,
    malam: 4,
    titikKumpul: "Sorong",
    ...TANPA_KUOTA,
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
    urutan: 5,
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
  pasti: false,
  catatan: "",
  terisiContoh,
});

/** Jadwal contoh. `terisiContoh` hanya untuk tampilan situs saat database kosong. */
export const JADWAL_CONTOH: JadwalContoh[] = [
  // One Day Trip Piaynemo: tiap Sabtu.
  ...(
    [
      ["2026-12-19", 26],
      ["2026-12-26", 30],
      ["2027-01-02", 14],
      ["2027-01-09", 8],
      ["2027-01-16", 5],
      ["2027-01-23", 3],
      ["2027-01-30", 0],
      ["2027-02-06", 2],
      ["2027-02-13", 0],
      ["2027-02-20", 0],
      ["2027-02-27", 0],
      ["2027-03-06", 0],
      ["2027-03-13", 0],
      ["2027-03-20", 0],
      ["2027-03-27", 0],
    ] as const
  ).map(([tgl, isi], i) => j(`contoh-o${String(i + 1).padStart(2, "0")}`, "contoh-oneday", tgl, tgl, 30, isi)),
  j("contoh-k21", "contoh-kalibiru2", "2027-01-09", "2027-01-10", 30, 11),
  j("contoh-k22", "contoh-kalibiru2", "2027-01-23", "2027-01-24", 30, 6),
  j("contoh-k23", "contoh-kalibiru2", "2027-02-13", "2027-02-14", 30, 2),
  j("contoh-k24", "contoh-kalibiru2", "2027-03-06", "2027-03-07", 30, 0),
  j("contoh-k25", "contoh-kalibiru2", "2027-03-27", "2027-03-28", 30, 0),
  j("contoh-k31", "contoh-kalibiru3", "2027-01-15", "2027-01-17", 30, 10),
  j("contoh-k32", "contoh-kalibiru3", "2027-02-05", "2027-02-07", 30, 4),
  j("contoh-k33", "contoh-kalibiru3", "2027-02-26", "2027-02-28", 30, 0),
  j("contoh-k34", "contoh-kalibiru3", "2027-03-19", "2027-03-21", 30, 0),
  j("contoh-j1", "contoh-wayag", "2027-02-12", "2027-02-15", 12, 12),
  j("contoh-j2", "contoh-wayag", "2027-03-12", "2027-03-15", 12, 9),
  j("contoh-j3", "contoh-wayag", "2027-04-09", "2027-04-12", 12, 3),
  j("contoh-j4", "contoh-wayag", "2027-05-14", "2027-05-17", 12, 0),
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
