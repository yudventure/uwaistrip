import "server-only";

import { JADWAL_CONTOH, PAKET_CONTOH, TARIF_CONTOH, TRIP_CONTOH } from "@/data/contoh";
import { hariIniWit } from "@/lib/format";
import type { Hari, Keberangkatan, PaketPrivate, StatusKeberangkatan, TarifPrivate, Trip } from "@/lib/tipe";
import { databaseSiap, jalankan, kueri, type Baris } from "./db";

/* ---------- baris database → bentuk aplikasi ---------- */

const json = <T,>(v: unknown, b: T): T => {
  if (typeof v !== "string" || !v) return b;
  try {
    return JSON.parse(v) as T;
  } catch {
    return b;
  }
};
const s = (v: unknown) => (v == null ? "" : String(v));
const n = (v: unknown) => Number(v ?? 0) || 0;
const nOrNull = (v: unknown) => (v == null ? null : Number(v));
const tgl = (v: unknown) => s(v).slice(0, 10);

export const keTrip = (r: Baris): Trip => ({
  id: s(r.id),
  slug: s(r.slug),
  nama: s(r.nama),
  ringkas: s(r.ringkas),
  hari: n(r.hari),
  malam: n(r.malam),
  titikKumpul: s(r.titik_kumpul),
  tempatKumpul: s(r.tempat_kumpul),
  jamKumpul: s(r.jam_kumpul),
  jamBerangkat: s(r.jam_berangkat),
  jamKembali: s(r.jam_kembali),
  kuota: n(r.kuota),
  minimal: n(r.minimal),
  batasHari: n(r.batas_hari),
  harga: n(r.harga),
  lencana: s(r.lencana),
  foto: s(r.foto),
  fotoPosisi: s(r.foto_posisi) || "center",
  sorotan: json<string[]>(r.sorotan, []),
  intro: s(r.intro),
  itinerary: json<Hari[]>(r.itinerary, []).map((h) => ({ judul: s(h?.judul), teks: s(h?.teks), tag: Array.isArray(h?.tag) ? h.tag.map(String) : [] })),
  termasuk: json<string[]>(r.termasuk, []),
  tidakTermasuk: json<string[]>(r.tidak_termasuk, []),
  catatan: json<string[]>(r.catatan, []),
  aktif: Boolean(Number(r.aktif)),
  urutan: n(r.urutan),
});

export const keJadwal = (r: Baris): Keberangkatan => {
  const kuota = n(r.kuota);
  const terisi = n(r.terisi);
  return {
    id: s(r.id),
    tripId: s(r.trip_id),
    mulai: tgl(r.mulai),
    selesai: tgl(r.selesai),
    kuota,
    harga: nOrNull(r.harga),
    status: (s(r.status) || "buka") as StatusKeberangkatan,
    pasti: Boolean(Number(r.pasti)),
    catatan: s(r.catatan),
    terisi,
    ditahan: n(r.ditahan),
    sisa: Math.max(0, kuota - terisi),
  };
};

export const kePaket = (r: Baris): PaketPrivate => ({
  id: s(r.id),
  nama: s(r.nama),
  untuk: s(r.untuk),
  durasi: s(r.durasi),
  teks: s(r.teks),
  poin: json<string[]>(r.poin, []),
  hargaDari: n(r.harga_dari),
  satuan: s(r.satuan),
  aktif: Boolean(Number(r.aktif)),
  urutan: n(r.urutan),
});

export const keTarif = (r: Baris): TarifPrivate => ({
  id: s(r.id),
  label: s(r.label),
  minPax: n(r.min_pax),
  maxPax: nOrNull(r.max_pax),
  harga: nOrNull(r.harga),
  urutan: n(r.urutan),
});

/* ---------- pembacaan ---------- */

/** Status pesanan yang mengisi kursi (sudah bayar DP) dan yang menahan (belum bayar). */
export const STATUS_TERISI = ["dp", "lunas", "selesai"];
export const STATUS_DITAHAN = ["baru", "menunggu_dp", "penawaran"];

export async function semuaTrip(): Promise<Trip[]> {
  return (await kueri("SELECT * FROM trip ORDER BY urutan, nama")).map(keTrip);
}

export async function semuaJadwal(): Promise<Keberangkatan[]> {
  const rows = await kueri(
    `SELECT k.*,
       COALESCE(SUM(CASE WHEN p.status IN ('dp','lunas','selesai') THEN p.pax END), 0) AS terisi,
       COALESCE(SUM(CASE WHEN p.status IN ('baru','menunggu_dp','penawaran') THEN p.pax END), 0) AS ditahan
     FROM keberangkatan k LEFT JOIN pesanan p ON p.keberangkatan_id = k.id
     GROUP BY k.id ORDER BY k.mulai, k.id`,
  );
  return rows.map(keJadwal);
}

export async function jadwalSatu(id: string): Promise<Keberangkatan | null> {
  const rows = await kueri(
    `SELECT k.*,
       COALESCE(SUM(CASE WHEN p.status IN ('dp','lunas','selesai') THEN p.pax END), 0) AS terisi,
       COALESCE(SUM(CASE WHEN p.status IN ('baru','menunggu_dp','penawaran') THEN p.pax END), 0) AS ditahan
     FROM keberangkatan k LEFT JOIN pesanan p ON p.keberangkatan_id = k.id
     WHERE k.id = ? GROUP BY k.id`,
    [id],
  );
  return rows[0] ? keJadwal(rows[0]) : null;
}

export async function semuaPaket(): Promise<PaketPrivate[]> {
  return (await kueri("SELECT * FROM paket_private ORDER BY urutan, nama")).map(kePaket);
}

export async function semuaTarif(): Promise<TarifPrivate[]> {
  return (await kueri("SELECT * FROM tarif_private ORDER BY urutan, min_pax")).map(keTarif);
}

export type Katalog = { trip: Trip[]; jadwal: Keberangkatan[]; paket: PaketPrivate[]; tarif: TarifPrivate[]; sumber: "db" | "contoh" };

function katalogContoh(): Katalog {
  return {
    trip: TRIP_CONTOH,
    jadwal: JADWAL_CONTOH.map(({ terisiContoh, ...k }) => ({ ...k, terisi: terisiContoh, ditahan: 0, sisa: Math.max(0, k.kuota - terisiContoh) })),
    paket: PAKET_CONTOH,
    tarif: TARIF_CONTOH,
    sumber: "contoh",
  };
}

/**
 * Isi situs publik: trip aktif, jadwal yang masih akan datang, paket, dan tarif
 * dari database. Selama database belum diatur, gagal, atau belum berisi trip,
 * situs memakai data contoh supaya tetap utuh.
 */
export async function katalogPublik(): Promise<Katalog> {
  if (!databaseSiap()) return katalogContoh();
  try {
    const [trip, jadwal, paket, tarif] = await Promise.all([semuaTrip(), semuaJadwal(), semuaPaket(), semuaTarif()]);
    const aktif = trip.filter((t) => t.aktif);
    if (!aktif.length) return katalogContoh();
    const hari = hariIniWit();
    const idAktif = new Set(aktif.map((t) => t.id));
    return {
      trip: aktif,
      jadwal: jadwal.filter((k) => idAktif.has(k.tripId) && k.mulai >= hari && (k.status === "buka" || k.status === "tutup")),
      paket: paket.filter((p) => p.aktif).length ? paket.filter((p) => p.aktif) : PAKET_CONTOH,
      tarif: tarif.length ? tarif : TARIF_CONTOH,
      sumber: "db",
    };
  } catch (e) {
    console.error("[katalog]", e instanceof Error ? e.message : e);
    return katalogContoh();
  }
}

/** Harga per orang untuk satu jadwal. */
export const hargaJadwal = (t: Trip, k: Keberangkatan) => k.harga ?? t.harga;

/* ---------- data contoh ke database ---------- */

/**
 * Memasukkan trip, jadwal, paket, dan tarif contoh ke database supaya bisa
 * langsung diedit. Hanya mengisi tabel yang masih kosong.
 */
export async function isiContoh(): Promise<string[]> {
  const terisi: string[] = [];
  const [[{ a }], [{ b }], [{ c }]] = await Promise.all([
    kueri<{ a: number }>("SELECT COUNT(*) AS a FROM trip"),
    kueri<{ b: number }>("SELECT COUNT(*) AS b FROM paket_private"),
    kueri<{ c: number }>("SELECT COUNT(*) AS c FROM tarif_private"),
  ]);
  if (!Number(a)) {
    for (const t of TRIP_CONTOH)
      await jalankan(
        `INSERT INTO trip (id, slug, nama, ringkas, hari, malam, titik_kumpul, tempat_kumpul, jam_kumpul, jam_berangkat, jam_kembali, kuota, minimal, batas_hari, harga, lencana, foto, foto_posisi, sorotan, intro, itinerary, termasuk, tidak_termasuk, catatan, aktif, urutan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [t.id, t.slug, t.nama, t.ringkas, t.hari, t.malam, t.titikKumpul, t.tempatKumpul, t.jamKumpul, t.jamBerangkat, t.jamKembali, t.kuota, t.minimal, t.batasHari, t.harga, t.lencana, t.foto, t.fotoPosisi, JSON.stringify(t.sorotan), t.intro, JSON.stringify(t.itinerary), JSON.stringify(t.termasuk), JSON.stringify(t.tidakTermasuk), JSON.stringify(t.catatan), 1, t.urutan],
      );
    for (const k of JADWAL_CONTOH)
      await jalankan("INSERT INTO keberangkatan (id, trip_id, mulai, selesai, kuota, harga, status, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [k.id, k.tripId, k.mulai, k.selesai, k.kuota, k.harga, k.status, k.catatan]);
    terisi.push(`${TRIP_CONTOH.length} trip dan ${JADWAL_CONTOH.length} jadwal`);
  }
  if (!Number(b)) {
    for (const p of PAKET_CONTOH)
      await jalankan("INSERT INTO paket_private (id, nama, untuk, durasi, teks, poin, harga_dari, satuan, aktif, urutan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [p.id, p.nama, p.untuk, p.durasi, p.teks, JSON.stringify(p.poin), p.hargaDari, p.satuan, 1, p.urutan]);
    terisi.push(`${PAKET_CONTOH.length} paket private`);
  }
  if (!Number(c)) {
    for (const t of TARIF_CONTOH) await jalankan("INSERT INTO tarif_private (id, label, min_pax, max_pax, harga, urutan) VALUES (?, ?, ?, ?, ?, ?)", [t.id, t.label, t.minPax, t.maxPax, t.harga, t.urutan]);
    terisi.push(`${TARIF_CONTOH.length} baris tarif private`);
  }
  return terisi;
}
