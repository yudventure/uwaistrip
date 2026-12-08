/**
 * Peran akun dashboard Uwais dan layar yang boleh dibuka tiap peran.
 * Peran yang tidak dikenal dianggap pemandu, supaya gagal ke arah yang paling sempit.
 */
export type Peran = "developer" | "pemilik" | "admin" | "keuangan" | "pemandu";

export type Layar =
  | "ringkasan"
  | "jadwal"
  | "pesanan"
  | "private"
  | "tamu"
  | "trip"
  | "paket"
  | "keuangan"
  | "laporan"
  | "website"
  | "pengguna"
  | "pengaturan";

export const PERAN: Peran[] = ["developer", "pemilik", "admin", "keuangan", "pemandu"];

export const LABEL_PERAN: Record<Peran, string> = {
  developer: "Developer",
  pemilik: "Pemilik",
  admin: "Admin trip",
  keuangan: "Keuangan",
  pemandu: "Pemandu & kru",
};

export const KET_PERAN: Record<Peran, string> = {
  developer: "Memegang sistem. Akses penuh, termasuk akun dan pengaturan.",
  pemilik: "Akses penuh seperti developer.",
  admin: "Mengelola jadwal, pesanan open trip, permintaan private trip, peserta, pembayaran, produk trip, dan isi website. Tidak mengatur akun.",
  keuangan: "Mencatat pembayaran dan pengeluaran, melihat pesanan, jadwal, keuangan, dan laporan.",
  pemandu: "Melihat jadwal keberangkatan dan manifest peserta. Tanpa angka rupiah.",
};

const SEMUA: Layar[] = ["ringkasan", "jadwal", "pesanan", "private", "tamu", "trip", "paket", "keuangan", "laporan", "website", "pengguna", "pengaturan"];

const AKSES: Record<Peran, Layar[]> = {
  developer: SEMUA,
  pemilik: SEMUA,
  admin: ["ringkasan", "jadwal", "pesanan", "private", "tamu", "trip", "paket", "keuangan", "laporan", "website"],
  keuangan: ["ringkasan", "jadwal", "pesanan", "private", "tamu", "keuangan", "laporan"],
  pemandu: ["ringkasan", "jadwal"],
};

export const rapikanPeran = (v: unknown): Peran => (PERAN.includes(v as Peran) ? (v as Peran) : "pemandu");
export const layarUntuk = (p: Peran): Layar[] => AKSES[p] ?? AKSES.pemandu;
export const bolehLayar = (p: Peran, l: Layar) => layarUntuk(p).includes(l);
/** Melihat angka rupiah (harga, total, pembayaran). */
export const lihatRupiah = (p: Peran) => p !== "pemandu";
/** Membuat dan mengubah pesanan, peserta, dan status. */
export const bolehCatat = (p: Peran) => ["developer", "pemilik", "admin"].includes(p);
/** Mencatat pembayaran dan pengeluaran. */
export const bolehBayar = (p: Peran) => ["developer", "pemilik", "admin", "keuangan"].includes(p);
/** Mengubah produk trip, jadwal, paket private, dan isi website. */
export const bolehProduk = (p: Peran) => ["developer", "pemilik", "admin"].includes(p);
/** Mengatur akun dan pengaturan sistem. */
export const pengelolaSistem = (p: Peran) => p === "developer" || p === "pemilik";
