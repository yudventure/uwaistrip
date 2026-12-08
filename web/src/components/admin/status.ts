import type { Nada } from "./ui";
import type { Pesanan, StatusPesanan } from "@/lib/tipe";
import { hariIniWit, selisihHari } from "@/lib/format";

export const NADA_STATUS: Record<StatusPesanan, Nada> = {
  baru: "emas",
  penawaran: "laguna",
  menunggu_dp: "kuning",
  dp: "biru",
  lunas: "hijau",
  selesai: "netral",
  batal: "merah",
};

/** Urutan status yang ditawarkan di pemilih, menurut jenis pesanan. */
export const ALUR_OPEN: StatusPesanan[] = ["baru", "menunggu_dp", "dp", "lunas", "selesai", "batal"];
export const ALUR_PRIVATE: StatusPesanan[] = ["baru", "penawaran", "dp", "lunas", "selesai", "batal"];

export const sisaTagihan = (p: Pesanan) => (p.total == null ? null : Math.max(0, p.total - p.dibayar));
export const nominalDp = (p: Pesanan) => (p.total == null ? null : Math.round((p.total * p.dpPersen) / 100));

/** Pesanan aktif = belum selesai dan tidak batal. */
export const aktif = (p: Pesanan) => !["selesai", "batal"].includes(p.status);

/**
 * Hal yang perlu ditindaklanjuti untuk satu pesanan, atau null.
 * pelunasanHari: batas pelunasan sebelum berangkat (dari pengaturan).
 */
export function perluTindakan(p: Pesanan, pelunasanHari: number): { label: string; nada: Nada } | null {
  if (!aktif(p)) return null;
  const hari = hariIniWit();
  if (p.status === "baru") return { label: p.jenis === "private" ? "Permintaan baru: kirim penawaran" : "Pesanan baru: kirim rincian & rekening", nada: "emas" };
  if (p.mulai && p.mulai < hari && ["dp", "lunas"].includes(p.status)) return { label: "Trip sudah lewat: tandai selesai", nada: "netral" };
  if ((p.status === "menunggu_dp" || p.status === "penawaran") && selisihHari(p.dibuat.slice(0, 10), hari) >= 2) return { label: "Belum DP lebih dari 2 hari: tindak lanjuti", nada: "kuning" };
  if (p.status === "dp" && p.mulai) {
    const sisa = selisihHari(hari, p.mulai);
    if (sisa <= pelunasanHari) return { label: sisa < 0 ? "Belum lunas" : `Pelunasan jatuh tempo (H-${sisa})`, nada: "merah" };
  }
  if (p.status === "dp" && p.total != null && p.dibayar >= p.total) return { label: "Sudah dibayar penuh: tandai lunas", nada: "hijau" };
  return null;
}
