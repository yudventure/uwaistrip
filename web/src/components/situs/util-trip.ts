import { hariIniWit, keadaanKursi, kunciBulan, selisihHari, tambahHari } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import type { NadaLencana } from "./gaya";

export const hargaDari = (t: Trip, k?: Keberangkatan | null) => (k ? (k.harga ?? t.harga) : t.harga);

/** Jadwal satu trip yang belum lewat, urut tanggal. */
export const jadwalTrip = (t: Trip, semua: Keberangkatan[]) =>
  semua.filter((k) => k.tripId === t.id && k.mulai >= hariIniWit() && k.status !== "batal" && k.status !== "selesai").sort((a, b) => a.mulai.localeCompare(b.mulai));

export const bisaDipesan = (k: Keberangkatan) => k.status === "buka" && k.sisa > 0;

/** Keberangkatan yang ditampilkan di kartu: yang terdekat dan masih ada kursi. */
export const berikutnya = (daftar: Keberangkatan[]) => daftar.find(bisaDipesan) ?? daftar.find((k) => k.status === "buka") ?? daftar[0] ?? null;

/** One Day Trip: sehari tanpa menginap. Selain itu trip bermalam. */
export const satuHari = (t: Pick<Trip, "hari" | "malam">) => t.hari <= 1 && t.malam === 0;

/** "1 Hari", "2 Hari 1 Malam": durasi untuk lencana dan judul. */
export const durasiLencana = (t: Pick<Trip, "hari" | "malam">) => (satuHari(t) ? "1 Hari" : `${t.hari} Hari ${t.malam} Malam`);

export type Kuota = Pick<Keberangkatan, "sisa" | "kuota" | "terisi"> & { status: string; pasti?: boolean };
export type KeadaanJadwal = {
  kode: "tutup" | "penuh" | "pasti" | "cari" | "sedikit" | "ada";
  nada: NadaLencana;
  /** Untuk lencana: "Pasti berangkat", "Butuh 2 orang lagi", "Sisa 3 kursi". */
  label: string;
  /** Untuk kotak tanggal yang sempit: "Pasti", "8/10", "Sisa 3". */
  pendek: string;
};

/**
 * Keadaan satu keberangkatan. Trip dengan peserta minimal berangkat setelah
 * yang sudah membayar mencapai minimal itu (atau ditandai pasti oleh tim);
 * sebelum itu yang tampil jumlah yang sudah join dari kuota minimalnya.
 * Trip tanpa minimal memakai sisa kursi seperti biasa.
 */
export function keadaanJadwal(minimal: number, k: Kuota): KeadaanJadwal {
  if (k.status === "tutup") return { kode: "tutup", nada: "netral", label: "Ditutup", pendek: "Tutup" };
  if (k.sisa <= 0) return { kode: "penuh", nada: "penuh", label: "Penuh", pendek: "Penuh" };
  if (k.pasti || (minimal > 1 && k.terisi >= minimal)) return { kode: "pasti", nada: "ada", label: "Pasti berangkat", pendek: "Pasti" };
  if (minimal > 1) return { kode: "cari", nada: "open", label: `Butuh ${minimal - k.terisi} orang lagi`, pendek: `${k.terisi}/${minimal}` };
  const s = keadaanKursi(k.sisa, k.kuota);
  return s.nada === "sedikit" ? { kode: "sedikit", nada: "sedikit", label: s.label, pendek: `Sisa ${k.sisa}` } : { kode: "ada", nada: "ada", label: "Tersedia", pendek: "Tersedia" };
}

/** "26 orang sudah join" untuk trip dengan peserta minimal; kosong kalau belum ada. */
export const teksJoin = (terisi: number) => (terisi > 0 ? `${terisi} orang sudah join` : "Belum ada yang join");

/** Tanggal batas kuota minimal (H-sekian) satu keberangkatan, atau null. */
export const batasKuota = (t: Pick<Trip, "minimal" | "batasHari">, mulai: string) => (t.minimal > 1 && t.batasHari > 0 ? tambahHari(mulai, -t.batasHari) : null);

/** Jam kumpul sampai kembali: "07.00 – 18.00", atau kosong. */
export const rentangJam = (t: Pick<Trip, "jamKumpul" | "jamKembali">) => (t.jamKumpul && t.jamKembali ? `${t.jamKumpul} – ${t.jamKembali}` : t.jamKumpul);

/** Butir "termasuk" yang paling membedakan paket (menginap, makan, dokumentasi) lebih dulu. */
export function termasukUtama(daftar: string[], n: number) {
  const penting = /malam|resort|homestay|hotel|makan|dokumentasi|drone/i;
  return [...daftar.filter((x) => penting.test(x)), ...daftar.filter((x) => !penting.test(x))].slice(0, n);
}

/** Bulan-bulan yang masih punya kursi, untuk filter. */
export const bulanTersedia = (daftar: Keberangkatan[]) => [...new Set(daftar.filter(bisaDipesan).map((k) => kunciBulan(k.mulai)))].sort();

/** Senin pada minggu (Senin–Minggu) yang memuat tanggal `iso`. */
const seninMinggu = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const hari = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return tambahHari(iso, -((hari + 6) % 7));
};

/**
 * Jadwal untuk pintasan di hero: keberangkatan terdekat yang masih bisa dipesan mulai minggu depan.
 * Kalau tidak ada, pakai yang terdekat (minggu ini). `daftar` boleh belum terurut.
 */
export function jadwalMingguDepan(daftar: Keberangkatan[], hariIni = hariIniWit()) {
  const urut = daftar.filter(bisaDipesan).sort((a, b) => a.mulai.localeCompare(b.mulai));
  const seninDepan = tambahHari(seninMinggu(hariIni), 7);
  return urut.find((k) => k.mulai >= seninDepan) ?? urut[0] ?? null;
}

/** Jarak keberangkatan dalam hitungan minggu kalender: "minggu ini", "minggu depan", "3 minggu lagi", "2 bulan lagi". */
export function kapanBerangkat(mulai: string, hariIni = hariIniWit()) {
  const minggu = Math.round(selisihHari(seninMinggu(hariIni), seninMinggu(mulai)) / 7);
  if (minggu <= 0) return "minggu ini";
  if (minggu === 1) return "minggu depan";
  if (minggu <= 8) return `${minggu} minggu lagi`;
  return `${Math.round(selisihHari(hariIni, mulai) / 30)} bulan lagi`;
}
