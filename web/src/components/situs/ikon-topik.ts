import type { NamaIkon } from "./ikon";

/**
 * Memilih ikon dari isi kalimat, supaya daftar yang ditulis bebas di admin
 * (termasuk, belum termasuk, sorotan, catatan, poin paket) tidak tampil dengan
 * satu ikon yang sama untuk semua butir.
 *
 * Cara kerjanya: setiap aturan dicari di dalam kalimat, lalu dipilih aturan
 * yang katanya muncul PALING AWAL. "Tiket masuk Piaynemo" jadi tiket, bukan
 * titik pandang. Kalau dua aturan cocok di posisi yang sama, yang lebih atas
 * di daftar ini yang menang, misalnya "Tiket pesawat" jadi pesawat.
 * Kalimat tanpa kata kunci memakai ikon cadangan dari pemanggil.
 */
const ATURAN: [RegExp, NamaIkon][] = [
  // Kendaraan dan perjalanan
  [/transport(asi)? darat|antar[- ]?jemput|jemput|\bmobil\b/, "car"],
  [/(tiket )?pesawat|penerbangan|bandara/, "plane"],
  [/(kapal |perahu )?speed ?boat|long ?boat|\bperahu\b|transport(asi)?( laut)?\b/, "speedboat"],
  [/(tiket )?kapal cepat|ferr?y|(tiket )?kapal|pelabuhan|perjalanan laut/, "ship"],

  // Orang, keselamatan, alat
  [/\btip(ping)?\b/, "coins"],
  [/pemandu|guide|\bkru\b|koordinator/, "guide"],
  [/asuransi/, "shield"],
  [/pelampung|life ?(jacket|vest)/, "lifebuoy"],
  [/snorkel|\bselam\b|menyelam|penyelaman|diving|\bdive\b/, "snorkel"],

  // Dokumentasi: drone hanya kalau memang cuma drone yang disebut
  [/dokumentasi(?=.*(kamera|cam\b|foto|video))|kamera|action ?cam|gopro|foto|video/, "camera"],
  [/(dokumentasi )?drone/, "drone"],
  [/dokumentasi/, "camera"],

  // Makan dan menginap
  [/makan|sarapan|snack|kudapan|\bmenu\b|\bbbq\b|prasmanan/, "utensils"],
  [/air (minum|mineral)|minuman|welcome drink|\bkopi\b|\bteh\b/, "glassWater"],
  [/\d+\s*malam|menginap|penginapan|akomodasi|resort|homestay|hotel|cottage|kamar/, "bed"],

  // Biaya dan dokumen
  [/kartu (jasa|pin)|jasa lingkungan|\bpin\b/, "idCard"],
  [/tiket|retribusi|karcis|biaya masuk/, "ticket"],
  [/pengeluaran|keperluan pribadi|belanja|oleh-oleh/, "wallet"],
  [/invoice|kuitansi|kwitansi|faktur/, "receipt"],
  [/proposal|penawaran|\bsurat\b|\bdokumen\b/, "file"],
  [/uang tunai|\btunai\b|\batm\b|\bdp\b|pelunasan|biaya tambahan/, "banknote"],
  [/tanggal|jadwal/, "calendar"],
  [/\brute\b|itinerary/, "route"],

  // Tempat dan alam
  [/telaga bintang/, "star"],
  [/matahari terbenam|sunset|senja/, "sunset"],
  [/matahari terbit|sunrise/, "sunrise"],
  [/pasir|pantai|pulau/, "palm"],
  [/\bpenyu\b/, "turtle"],
  [/\bmanta\b|\bhiu\b|\bikan\b|lumba|friwen|\bwall\b|terumbu|\bkarang\b|reef/, "fish"],
  [/burung|cend(e)?rawasih|\bbird/, "bird"],
  [/pendakian|mendaki|trekking|jalan kaki/, "footprints"],
  [/\bbatu\b/, "stone"],
  [/puncak|bukit|karst|tebing|gunung/, "mountain"],
  [/geosite|pia(y)?nemo|wayag|titik pandang|view ?point/, "binoculars"],
  [/kali biru|sungai|air terjun/, "droplets"],
  [/laguna|telaga|danau|\blaut\b|teluk|\bselat\b/, "wave"],
  [/kampung|\bdesa\b/, "home"],

  // Catatan sebelum berangkat
  [/kumpul|terlambat|tepat waktu|pukul \d/, "alarm"],
  [/cuaca|hujan|ombak|\bangin\b|gelombang/, "rain"],
  [/\bobat\b|p3k/, "pill"],
  [/sehat|kesehatan|hamil|penyakit/, "pulse"],
];

/** Ikon yang cocok dengan isi kalimat, atau `null` kalau tidak ada kata kunci yang dikenali. */
export function cariIkonTopik(teks: string): NamaIkon | null {
  const t = teks.toLowerCase();
  let terpilih: NamaIkon | null = null;
  let posisi = Infinity;
  for (const [pola, ikon] of ATURAN) {
    const m = pola.exec(t);
    if (m && m.index < posisi) {
      posisi = m.index;
      terpilih = ikon;
    }
  }
  return terpilih;
}

/** Sama seperti `cariIkonTopik`, dengan ikon cadangan untuk kalimat yang tidak dikenali. */
export function ikonTopik(teks: string, cadangan: NamaIkon = "check"): NamaIkon {
  return cariIkonTopik(teks) ?? cadangan;
}
