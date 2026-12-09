import { bagianTanggal, tanggalPanjang } from "@/lib/format";
import { cx } from "./gaya";
import { teksJoin, type KeadaanJadwal } from "./util-trip";

const WARNA: Record<KeadaanJadwal["kode"], string> = {
  pasti: "text-sukses",
  cari: "text-toska-700",
  sedikit: "text-waspada",
  ada: "text-sukses",
  penuh: "text-redup",
  tutup: "text-redup",
};

/** Bingkai kotak tanggal; warna tepi dan latarnya dari pemakai (tautan atau pilihan). */
export const kotakTanggal = "grid justify-items-center rounded-2xl border px-1 py-2 text-center transition-colors";

/**
 * Isi kotak tanggal keberangkatan: hari, tanggal, bulan, lalu kuotanya
 * ("8/10" yang sudah join dari peserta minimal, "Pasti", "Sisa 3", "Penuh").
 * Ringkas tanpa bilah kemajuan, seperti pemilih jadwal open trip di DAMPIER.
 */
export function IsiKotakTanggal({ iso, keadaan, terpilih = false }: { iso: string; keadaan: KeadaanJadwal; terpilih?: boolean }) {
  const t = bagianTanggal(iso);
  return (
    <>
      <span className="text-[11px] font-bold uppercase leading-4 tracking-[.06em] text-redup">{t.hari}</span>
      <span className={cx("angka text-[22px] font-extrabold leading-6", terpilih ? "text-toska-700" : "text-navy-900")}>{t.tgl}</span>
      <span className="text-[11.5px] font-semibold leading-4 text-redup">{t.bulan}</span>
      <span className={cx("angka mt-1 whitespace-nowrap text-[11.5px] font-bold leading-4", WARNA[keadaan.kode])}>{keadaan.pendek}</span>
    </>
  );
}

/** Keterangan kotak untuk pembaca layar: "Sabtu, 19 Desember 2026, pasti berangkat, 26 orang sudah join". */
export const labelKotak = (iso: string, keadaan: KeadaanJadwal, minimal: number, terisi: number) =>
  [tanggalPanjang(iso), keadaan.label.toLowerCase(), minimal > 1 ? teksJoin(terisi).toLowerCase() : ""].filter(Boolean).join(", ");
