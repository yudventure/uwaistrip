import { waLink } from "@/lib/format";
import type { Situs } from "@/lib/tipe";

/**
 * Tautan WhatsApp situs. Selama nomor belum diisi di dashboard, tombol tetap
 * tampil tetapi mengarah ke blok kontak di halaman Cara Pesan.
 */
export function tautanWa(s: Pick<Situs, "waNomor">, teks?: string) {
  if (!s.waNomor) return { href: "/cara-pesan#kontak", luar: false };
  return { href: waLink(s.waNomor, teks), luar: true };
}
export const atributLuar = (luar: boolean) => (luar ? { target: "_blank", rel: "noopener" } : {});
