import "server-only";

/**
 * Membaca variabel environment. Nilai kosong atau "-" (tanda belum diisi di
 * panel Hostinger) dianggap tidak ada, supaya deploy tetap jalan sebelum semua
 * nilai diketahui.
 */
export function env(k: string): string {
  const v = (process.env[k] ?? "").trim();
  return v === "-" || v === "—" ? "" : v;
}

/** Alamat publik situs tanpa garis miring di akhir. */
export const urlSitus = () => env("SITE_URL").replace(/\/+$/, "");
