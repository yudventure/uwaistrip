import type { JenisPesanan, StatusPesanan } from "./tipe";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PANJANG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** 6950000 → "Rp 6.950.000" */
export const rupiah = (n: number | null | undefined) => (n == null ? "—" : "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(n)));
/** 6950000 → "6,95 jt" untuk kartu ringkas */
export function rupiahRingkas(n: number) {
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M`;
  if (a >= 1e6) return `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt`;
  if (a >= 1e3) return `${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 0 })} rb`;
  return String(n);
}
export const angka = (n: number) => new Intl.NumberFormat("id-ID").format(n);

const bagian = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m: m - 1, d };
};

/** "12–15 Mar 2027", "30 Apr – 3 Mei 2027", "28 Des 2026 – 2 Jan 2027" */
export function rentangTanggal(mulai: string, selesai: string) {
  const a = bagian(mulai), b = bagian(selesai);
  if (a.y !== b.y) return `${a.d} ${BULAN[a.m]} ${a.y} – ${b.d} ${BULAN[b.m]} ${b.y}`;
  if (a.m !== b.m) return `${a.d} ${BULAN[a.m]} – ${b.d} ${BULAN[b.m]} ${b.y}`;
  if (a.d === b.d) return `${a.d} ${BULAN[a.m]} ${a.y}`;
  return `${a.d}–${b.d} ${BULAN[a.m]} ${a.y}`;
}
/** "12 Mar 2027" */
export const tanggal = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const a = bagian(iso);
  return `${a.d} ${BULAN[a.m]} ${a.y}`;
};
/** "Jumat, 12 Maret 2027" */
export function tanggalPanjang(iso: string) {
  const a = bagian(iso);
  const hari = new Date(Date.UTC(a.y, a.m, a.d)).getUTCDay();
  return `${HARI[hari]}, ${a.d} ${BULAN_PANJANG[a.m]} ${a.y}`;
}
/** "12 Mar 2027 14.05" dari ISO/MySQL datetime (UTC) dalam WIT. */
export function waktu(iso: string) {
  const t = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (Number.isNaN(t.getTime())) return iso;
  const w = new Date(t.getTime() + 9 * 3600e3);
  return `${w.getUTCDate()} ${BULAN[w.getUTCMonth()]} ${w.getUTCFullYear()} ${String(w.getUTCHours()).padStart(2, "0")}.${String(w.getUTCMinutes()).padStart(2, "0")}`;
}

/** Kotak tanggal: { hari: "Sab", tgl: 19, bulan: "Des", tahun: 2026 } */
export function bagianTanggal(iso: string) {
  const a = bagian(iso);
  return { hari: HARI[new Date(Date.UTC(a.y, a.m, a.d)).getUTCDay()].slice(0, 3), tgl: a.d, bulan: BULAN[a.m], tahun: a.y };
}
/** "Sab, 19 Des 2026" atau, untuk trip menginap, "Jum, 15 – Min, 17 Jan 2027". */
export function rentangHari(mulai: string, selesai: string) {
  const a = bagianTanggal(mulai), b = bagianTanggal(selesai);
  if (mulai.slice(0, 10) === selesai.slice(0, 10)) return `${a.hari}, ${a.tgl} ${a.bulan} ${a.tahun}`;
  const awal = a.tahun !== b.tahun ? `${a.tgl} ${a.bulan} ${a.tahun}` : a.bulan !== b.bulan ? `${a.tgl} ${a.bulan}` : `${a.tgl}`;
  return `${a.hari}, ${awal} – ${b.hari}, ${b.tgl} ${b.bulan} ${b.tahun}`;
}

export const kunciBulan = (iso: string) => iso.slice(0, 7);
export const labelBulan = (kunci: string) => {
  const [y, m] = kunci.split("-").map(Number);
  return `${BULAN_PANJANG[m - 1]} ${y}`;
};
export const labelBulanPendek = (kunci: string) => {
  const [y, m] = kunci.split("-").map(Number);
  return `${BULAN[m - 1]} ${y}`;
};

/** "4H3M" di kartu, "4 hari 3 malam" di detail. Trip sehari tanpa menginap: "1 Hari". */
export const durasiPendek = (h: number, m: number) => (h <= 1 && m === 0 ? "1 Hari" : `${h}H${m}M`);
export const durasiPanjang = (h: number, m: number) => (h <= 1 && m === 0 ? "1 hari, pulang hari" : `${h} hari ${m} malam`);

/** Hari ini di Raja Ampat (WIT, UTC+9) sebagai "YYYY-MM-DD". */
export const hariIniWit = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
export function tambahHari(iso: string, n: number) {
  const a = bagian(iso);
  return new Date(Date.UTC(a.y, a.m, a.d + n)).toISOString().slice(0, 10);
}
export function selisihHari(dari: string, ke: string) {
  const a = bagian(dari), b = bagian(ke);
  return Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / 86400e3);
}

export type NadaKursi = "penuh" | "sedikit" | "ada";
export function keadaanKursi(sisa: number, kuota: number): { nada: NadaKursi; label: string } {
  if (sisa <= 0) return { nada: "penuh", label: "Penuh" };
  if (sisa <= Math.max(3, Math.round(kuota * 0.25))) return { nada: "sedikit", label: `Sisa ${sisa} kursi` };
  return { nada: "ada", label: "Tersedia" };
}

export const LABEL_STATUS: Record<StatusPesanan, string> = {
  baru: "Baru",
  penawaran: "Penawaran dikirim",
  menunggu_dp: "Menunggu DP",
  dp: "DP diterima",
  lunas: "Lunas",
  selesai: "Selesai",
  batal: "Batal",
};
export const LABEL_JENIS: Record<JenisPesanan, string> = { open: "Open trip", private: "Private trip" };

/** Normalisasi nomor telepon Indonesia ke format WhatsApp: 0812… → 62812… */
export function nomorWa(v: string) {
  let d = (v || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d;
}
export const waLink = (nomor: string, teks?: string) => `https://wa.me/${nomorWa(nomor)}${teks ? `?text=${encodeURIComponent(teks)}` : ""}`;
