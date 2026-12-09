import type { Situs } from "@/lib/tipe";
import type { NamaIkon } from "./ikon";

type Kunci = "instagram" | "tiktok" | "facebook" | "youtube";
const JARINGAN: { kunci: Kunci; label: string; ikon: NamaIkon; dasar: string }[] = [
  { kunci: "instagram", label: "Instagram", ikon: "instagram", dasar: "https://instagram.com/" },
  { kunci: "tiktok", label: "TikTok", ikon: "tiktok", dasar: "https://www.tiktok.com/@" },
  { kunci: "facebook", label: "Facebook", ikon: "facebook", dasar: "https://facebook.com/" },
  { kunci: "youtube", label: "YouTube", ikon: "youtube", dasar: "https://www.youtube.com/@" },
];

/**
 * Akun media sosial situs, urut tetap. Isian di dashboard boleh nama akun atau
 * tautan lengkap; `href` kosong berarti akun itu belum diisi.
 */
export function akunSosial(s: Pick<Situs, Kunci>) {
  return JARINGAN.map((j) => {
    const nilai = (s[j.kunci] ?? "").trim();
    const nama = nilai.replace(/^@/, "");
    let href = "";
    let tampil = j.label;
    if (/^https?:\/\//i.test(nilai)) href = nilai;
    else if (/^[\w.-]+\.[a-z]{2,}\//i.test(nilai)) href = `https://${nilai}`;
    else if (nama) {
      href = j.dasar + encodeURIComponent(nama);
      tampil = `@${nama}`;
    }
    return { kunci: j.kunci, label: j.label, ikon: j.ikon, href, tampil };
  });
}
