import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { bolehLayar, type Layar, type Peran } from "@/lib/peran";
import { SESSION_COOKIE, valid } from "@/lib/session";
import type { Akun } from "./akun";
import { databaseSiap } from "./db";

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const gagal = (pesan: string, status = 400, extra?: Record<string, unknown>) => NextResponse.json({ galat: pesan, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

export async function badan(req: Request): Promise<Record<string, unknown>> {
  try {
    const o = await req.json();
    return o && typeof o === "object" ? (o as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function akunMasuk(): Promise<Akun | null> {
  const jar = await cookies();
  return valid(jar.get(SESSION_COOKIE)?.value);
}

/** Yang tidak berhak mendapat 404, bukan pengakuan bahwa rutenya ada. */
export const tidakAda = () => gagal("Tidak ditemukan.", 404);

/**
 * Akun yang masuk, berhak atas layar itu, dan (bila diminta) lolos pemeriksaan
 * hak tambahan; atau respons penolakan.
 */
export async function wajib(layar: Layar, hak?: (p: Peran) => boolean): Promise<Akun | NextResponse> {
  const a = await akunMasuk();
  if (!a) return gagal("Sesi habis. Silakan masuk lagi.", 401);
  if (!bolehLayar(a.peran, layar)) return tidakAda();
  if (hak && !hak(a.peran)) return gagal("Peran Anda tidak boleh mengubah ini.", 403);
  return a;
}

export const tanpaDb = () =>
  databaseSiap() ? null : gagal("Database belum diatur. Isi DB_NAME, DB_USER, dan DB_PASSWORD di panel Node.js Hostinger, lalu restart aplikasi.", 503, { kode: "tanpa-db" });

export function galatServer(e: unknown) {
  console.error(e);
  const pesan = e instanceof Error ? e.message : "Terjadi kesalahan.";
  if (/Duplicate entry .* for key '?(trip_slug|trip\.trip_slug)/i.test(pesan)) return gagal("Alamat (slug) itu sudah dipakai trip lain.", 409);
  return gagal(pesan, 500);
}

/* Pembaca isian yang aman */
export const teks = (v: unknown, maks = 500) => (typeof v === "string" ? v.trim().slice(0, maks) : "");
export const bulat = (v: unknown, min = 0, maks = Number.MAX_SAFE_INTEGER) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(maks, Math.max(min, n)) : min;
};
export const bulatAtauNull = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : null);
export const tanggalSah = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
export const daftarTeks = (v: unknown, maks = 30, panjang = 200) =>
  Array.isArray(v) ? v.map((x) => teks(x, panjang)).filter(Boolean).slice(0, maks) : typeof v === "string" ? v.split("\n").map((x) => x.trim().slice(0, panjang)).filter(Boolean).slice(0, maks) : [];
