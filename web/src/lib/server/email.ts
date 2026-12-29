import "server-only";
import nodemailer from "nodemailer";

import { LABEL_JENIS, rentangTanggal, rupiah } from "@/lib/format";
import type { Pesanan } from "@/lib/tipe";
import { env, urlSitus } from "./env";
import { bacaPengaturan } from "./pengaturan";

/**
 * Pemberitahuan email ke tim saat ada pesanan atau permintaan private trip
 * baru dari website. Diam-diam dilewati bila SMTP belum diisi.
 */
export const smtpSiap = () => Boolean(env("SMTP_HOST") && env("SMTP_USER") && env("SMTP_PASS"));

/**
 * Host, port, dan akun ditulis satu per satu, bukan URL koneksi atau nama
 * layanan (`service`), supaya isi variabel tidak bisa memilih transport lain.
 * Port selain 465 memakai STARTTLS: requireTLS membuat sandi SMTP tidak pernah
 * terkirim tanpa enkripsi walau tawaran STARTTLS dihapus di jalan. Server di
 * mesin sendiri (uji lokal) dikecualikan.
 */
const LOOPBACK = new Set(["localhost", "127.0.0.1", "::1"]);
function pengirim() {
  const host = env("SMTP_HOST");
  const port = Number(env("SMTP_PORT") || 465);
  const secure = port === 465;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure && !LOOPBACK.has(host.toLowerCase()),
    auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
  });
}

export async function kirimEmail(ke: string, judul: string, isi: string) {
  if (!smtpSiap() || !ke) return false;
  await pengirim().sendMail({ from: env("EMAIL_DARI") || env("SMTP_USER"), to: ke, subject: judul, text: isi });
  return true;
}

export async function kabariPesananBaru(p: Pesanan) {
  try {
    const set = await bacaPengaturan();
    const ke = set.emailNotif || env("EMAIL_ADMIN");
    if (!ke) return;
    const baris = [
      `${LABEL_JENIS[p.jenis]} baru dari website`,
      "",
      `Kode     : ${p.kode}`,
      `Trip     : ${p.judul || "-"}`,
      `Tanggal  : ${p.mulai && p.selesai ? rentangTanggal(p.mulai, p.selesai) : p.mulai || "belum ditentukan"}`,
      `Peserta  : ${p.pax} orang`,
      `Nama     : ${p.nama}`,
      `Telepon  : ${p.telepon}`,
      p.email ? `Email    : ${p.email}` : "",
      p.total != null ? `Total    : ${rupiah(p.total)}` : "",
      p.catatan ? `\nCatatan:\n${p.catatan}` : "",
      "",
      `Buka dashboard: ${urlSitus() || ""}/kelola#pesanan`,
    ].filter((x) => x !== "");
    await kirimEmail(ke, `[Uwais] ${LABEL_JENIS[p.jenis]} baru ${p.kode} – ${p.nama}`, baris.join("\n"));
  } catch (e) {
    console.error("[email]", e instanceof Error ? e.message : e);
  }
}
