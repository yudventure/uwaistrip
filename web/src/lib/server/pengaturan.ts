import "server-only";

import { FAQ_CONTOH } from "@/data/contoh";
import type { Faq, Pengaturan, Rekening, Situs } from "@/lib/tipe";
import { env, urlSitus } from "./env";
import { bacaJson, ubahJson } from "./simpanan";

/**
 * Pengaturan situs dan bisnis (kontak, DP, rekening, teks beranda, FAQ) di
 * `pengaturan.json` folder data. Diubah dari dashboard → Website/Pengaturan.
 * Nilai yang belum pernah disimpan memakai bawaan di bawah; nomor WhatsApp awal
 * bisa diisi lewat WA_NOMOR, dan tanpa keduanya situs memakai WA_SEMENTARA.
 */
const BERKAS = "pengaturan.json";

export const NAMA_BRAND = "Uwais Raja Ampat Trip";
export const TAGLINE = "Raja Ampat Seutuhnya.";
export const PENDUKUNG = "Dari puncak karst hingga dasar laut, bersama Uwais.";
/** Nomor WhatsApp sementara (nomor DAMPIER), dipakai selama nomor Uwais belum diisi di dashboard atau WA_NOMOR. */
const WA_SEMENTARA = "6285190849237";

export const BAWAAN: Pengaturan = {
  waNomor: "",
  waTampil: "",
  email: "rajaampat@uwaistrip.com",
  instagram: "",
  tiktok: "",
  facebook: "",
  youtube: "",
  alamat: "",
  area: "Raja Ampat, Papua Barat Daya",
  jam: "Setiap hari, 08.00–21.00 WIT",
  dpPersen: 30,
  pelunasanHari: 14,
  rekening: [],
  kebijakanBatal:
    "Pembatalan lebih dari 30 hari sebelum berangkat: uang muka bisa dipindah ke jadwal lain. Kurang dari itu, uang muka tidak dapat dikembalikan.",
  kebijakanReschedule:
    "Ganti jadwal bisa diajukan lebih dari 30 hari sebelum berangkat, ke keberangkatan lain yang kursinya masih tersedia. Uang muka yang sudah dibayar dipindahkan ke jadwal baru.",
  demo: true,
  heroJudul: "Raja Ampat Seutuhnya",
  heroLead: "Dari puncak karst hingga dasar laut — berangkat bareng di open trip, atau atur sendiri lewat private trip bersama pemandu lokal Uwais.",
  tentang:
    "Uwais Raja Ampat Trip adalah operator open trip dan private trip yang dijalankan bersama pemandu lokal Raja Ampat. Kami percaya perjalanan yang baik dimulai dari informasi yang jujur: jadwal pasti, harga jelas sejak awal, dan rute yang disesuaikan dengan cuaca demi keselamatan.",
  faq: FAQ_CONTOH,
  emailNotif: "",
};

const rapiTeks = (v: unknown, b: string, maks = 600) => (typeof v === "string" ? v.trim().slice(0, maks) : b);
/** Nama akun media sosial (tanpa @) atau tautan lengkapnya. */
const rapiAkun = (v: unknown) => rapiTeks(v, "", 160).replace(/^@/, "");
const rapiAngka = (v: unknown, b: number, min: number, maks: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(maks, Math.max(min, n)) : b;
};

/** Gabungkan isian (lengkap atau sebagian) dengan nilai lama, dan buang yang tidak sah. */
export function rapikanPengaturan(o: Record<string, unknown>, lama: Pengaturan): Pengaturan {
  const ada = (k: keyof Pengaturan) => k in o;
  const rek: Rekening[] = Array.isArray(o.rekening)
    ? (o.rekening as Record<string, unknown>[])
        .map((r) => ({ bank: rapiTeks(r?.bank, "", 60), nomor: rapiTeks(r?.nomor, "", 40), nama: rapiTeks(r?.nama, "", 120) }))
        .filter((r) => r.bank || r.nomor)
        .slice(0, 6)
    : lama.rekening;
  const faq: Faq[] = Array.isArray(o.faq)
    ? (o.faq as Record<string, unknown>[])
        .map((f) => ({
          grup: (["Umum", "Pemesanan", "Selama trip"].includes(f?.grup as string) ? f.grup : "Umum") as Faq["grup"],
          t: rapiTeks(f?.t, "", 200),
          j: rapiTeks(f?.j, "", 1200),
        }))
        .filter((f) => f.t && f.j)
        .slice(0, 40)
    : lama.faq;
  return {
    waNomor: ada("waNomor") ? rapiTeks(o.waNomor, "", 20).replace(/\D/g, "").replace(/^0/, "62") : lama.waNomor,
    waTampil: ada("waTampil") ? rapiTeks(o.waTampil, "", 30) : lama.waTampil,
    email: ada("email") ? rapiTeks(o.email, "", 120) || BAWAAN.email : lama.email,
    instagram: ada("instagram") ? rapiAkun(o.instagram) : lama.instagram,
    tiktok: ada("tiktok") ? rapiAkun(o.tiktok) : lama.tiktok,
    facebook: ada("facebook") ? rapiAkun(o.facebook) : lama.facebook,
    youtube: ada("youtube") ? rapiAkun(o.youtube) : lama.youtube,
    alamat: ada("alamat") ? rapiTeks(o.alamat, "", 240) : lama.alamat,
    area: ada("area") ? rapiTeks(o.area, lama.area, 120) : lama.area,
    jam: ada("jam") ? rapiTeks(o.jam, lama.jam, 120) : lama.jam,
    dpPersen: ada("dpPersen") ? rapiAngka(o.dpPersen, lama.dpPersen, 0, 100) : lama.dpPersen,
    pelunasanHari: ada("pelunasanHari") ? rapiAngka(o.pelunasanHari, lama.pelunasanHari, 0, 90) : lama.pelunasanHari,
    rekening: rek,
    kebijakanBatal: ada("kebijakanBatal") ? rapiTeks(o.kebijakanBatal, "", 1200) : lama.kebijakanBatal,
    kebijakanReschedule: ada("kebijakanReschedule") ? rapiTeks(o.kebijakanReschedule, "", 1200) : lama.kebijakanReschedule,
    demo: ada("demo") ? o.demo === true : lama.demo,
    heroJudul: ada("heroJudul") ? rapiTeks(o.heroJudul, BAWAAN.heroJudul, 80) || BAWAAN.heroJudul : lama.heroJudul,
    heroLead: ada("heroLead") ? rapiTeks(o.heroLead, BAWAAN.heroLead, 300) || BAWAAN.heroLead : lama.heroLead,
    tentang: ada("tentang") ? rapiTeks(o.tentang, BAWAAN.tentang, 3000) : lama.tentang,
    faq,
    emailNotif: ada("emailNotif") ? rapiTeks(o.emailNotif, "", 200) : lama.emailNotif,
  };
}

export async function bacaPengaturan(): Promise<Pengaturan> {
  try {
    const o = await bacaJson<Record<string, unknown>>(BERKAS, {});
    return rapikanPengaturan(o, BAWAAN);
  } catch {
    return BAWAAN;
  }
}

export async function simpanPengaturan(isian: Record<string, unknown>): Promise<Pengaturan> {
  let hasil = BAWAAN;
  await ubahJson<Record<string, unknown>>(BERKAS, {}, (lama) => {
    hasil = rapikanPengaturan(isian, rapikanPengaturan(lama, BAWAAN));
    return hasil as unknown as Record<string, unknown>;
  }, 0o644);
  return hasil;
}

/** Pengaturan untuk pengunjung: tanpa alamat email notifikasi, dengan WA dari env atau nomor sementara bila belum diisi. */
export async function situs(): Promise<Situs> {
  const p = await bacaPengaturan();
  const { emailNotif: _e, ...aman } = p;
  const wa = p.waNomor || env("WA_NOMOR").replace(/\D/g, "").replace(/^0/, "62") || WA_SEMENTARA;
  return {
    ...aman,
    waNomor: wa,
    waTampil: p.waTampil || (wa ? `+${wa.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4")}` : ""),
    nama: NAMA_BRAND,
    tagline: TAGLINE,
    pendukung: PENDUKUNG,
    url: urlSitus(),
  };
}
