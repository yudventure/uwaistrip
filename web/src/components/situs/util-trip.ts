import { hariIniWit, kunciBulan, selisihHari, tambahHari } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";

export const hargaDari = (t: Trip, k?: Keberangkatan | null) => (k ? (k.harga ?? t.harga) : t.harga);

/** Jadwal satu trip yang belum lewat, urut tanggal. */
export const jadwalTrip = (t: Trip, semua: Keberangkatan[]) =>
  semua.filter((k) => k.tripId === t.id && k.mulai >= hariIniWit() && k.status !== "batal" && k.status !== "selesai").sort((a, b) => a.mulai.localeCompare(b.mulai));

export const bisaDipesan = (k: Keberangkatan) => k.status === "buka" && k.sisa > 0;

/** Keberangkatan yang ditampilkan di kartu: yang terdekat dan masih ada kursi. */
export const berikutnya = (daftar: Keberangkatan[]) => daftar.find(bisaDipesan) ?? daftar.find((k) => k.status === "buka") ?? daftar[0] ?? null;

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
