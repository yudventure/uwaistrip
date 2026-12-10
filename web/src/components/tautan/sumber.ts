import type { SumberPesanan } from "@/lib/tipe";

/** Kode singkat di tautan bio (?dari=ig) → sumber pesanan yang tercatat di dashboard. */
const PETA: Record<string, SumberPesanan> = {
  ig: "instagram",
  instagram: "instagram",
  tiktok: "tiktok",
  tt: "tiktok",
  fb: "facebook",
  facebook: "facebook",
  wa: "whatsapp",
  whatsapp: "whatsapp",
};

/** Nilai ?dari= yang dikenal; lainnya dibuang supaya tidak terbawa ke tautan berikutnya. */
export const dariSah = (dari?: string | string[] | null) => {
  const d = (Array.isArray(dari) ? dari[0] : dari ?? "").toLowerCase();
  return PETA[d] ? d : "";
};
export const sumberDari = (dari: string): SumberPesanan => PETA[dari] ?? "website";
/** Tautan yang membawa ?dari= ke halaman berikutnya. */
export const denganDari = (href: string, dari: string) => (dari ? `${href}${href.includes("?") ? "&" : "?"}dari=${dari}` : href);
