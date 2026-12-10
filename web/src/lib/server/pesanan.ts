import "server-only";
import { randomInt } from "node:crypto";
import type mysql from "mysql2/promise";

import { LABEL_STATUS, rupiah } from "@/lib/format";
import type { JenisBayar, JenisPesanan, KategoriBiaya, Pembayaran, Pengeluaran, Pesanan, Peserta, Riwayat, StatusPesanan, SumberPesanan } from "@/lib/tipe";
import { idBaru, jalankan, kueri, transaksi, type Baris } from "./db";
import { STATUS_TERISI } from "./katalog";
import { bulat, bulatAtauNull, tanggalSah, teks } from "./rute";

export const STATUS: StatusPesanan[] = ["baru", "penawaran", "menunggu_dp", "dp", "lunas", "selesai", "batal"];
export const SUMBER: SumberPesanan[] = ["website", "whatsapp", "instagram", "tiktok", "facebook", "referensi", "agen", "lainnya"];
export const JENIS_BAYAR: JenisBayar[] = ["dp", "pelunasan", "lainnya", "refund"];
export const KATEGORI_BIAYA: KategoriBiaya[] = ["kapal", "bbm", "homestay", "makan", "pemandu", "tiket", "pin", "transport", "perlengkapan", "pemasaran", "lainnya"];

export class GalatBisnis extends Error {
  constructor(message: string, public status = 409) {
    super(message);
  }
}

const s = (v: unknown) => (v == null ? "" : String(v));
const n = (v: unknown) => Number(v ?? 0) || 0;
const nOrNull = (v: unknown) => (v == null ? null : Number(v));
const tglOrNull = (v: unknown) => (v ? String(v).slice(0, 10) : null);

export const kePesanan = (r: Baris): Pesanan => ({
  id: s(r.id),
  kode: s(r.kode),
  jenis: (s(r.jenis) || "open") as JenisPesanan,
  tripId: r.trip_id ? s(r.trip_id) : null,
  keberangkatanId: r.keberangkatan_id ? s(r.keberangkatan_id) : null,
  paketId: r.paket_id ? s(r.paket_id) : null,
  judul: s(r.judul),
  mulai: tglOrNull(r.mulai),
  selesai: tglOrNull(r.selesai),
  pax: n(r.pax),
  nama: s(r.nama),
  telepon: s(r.telepon),
  email: s(r.email),
  asal: s(r.asal),
  catatan: s(r.catatan),
  catatanInternal: s(r.catatan_internal),
  status: (s(r.status) || "baru") as StatusPesanan,
  hargaPerOrang: nOrNull(r.harga_per_orang),
  total: nOrNull(r.total),
  dpPersen: n(r.dp_persen),
  sumber: (s(r.sumber) || "lainnya") as SumberPesanan,
  contoh: Boolean(Number(r.contoh)),
  dibuat: s(r.dibuat),
  diubah: s(r.diubah),
  dibayar: n(r.dibayar),
});

const keBayar = (r: Baris): Pembayaran => ({
  id: s(r.id),
  pesananId: s(r.pesanan_id),
  tanggal: s(r.tanggal).slice(0, 10),
  jumlah: n(r.jumlah),
  jenis: (s(r.jenis) || "lainnya") as JenisBayar,
  metode: s(r.metode),
  catatan: s(r.catatan),
  oleh: s(r.oleh),
  dibuat: s(r.dibuat),
});
const kePeserta = (r: Baris): Peserta => ({
  id: s(r.id),
  pesananId: s(r.pesanan_id),
  nama: s(r.nama),
  telepon: s(r.telepon),
  identitas: s(r.identitas),
  lahir: tglOrNull(r.lahir),
  kelamin: (["L", "P"].includes(s(r.kelamin)) ? s(r.kelamin) : "") as Peserta["kelamin"],
  catatan: s(r.catatan),
  urutan: n(r.urutan),
});
const keBiaya = (r: Baris): Pengeluaran => ({
  id: s(r.id),
  keberangkatanId: r.keberangkatan_id ? s(r.keberangkatan_id) : null,
  pesananId: r.pesanan_id ? s(r.pesanan_id) : null,
  tanggal: s(r.tanggal).slice(0, 10),
  kategori: (s(r.kategori) || "lainnya") as KategoriBiaya,
  jumlah: n(r.jumlah),
  catatan: s(r.catatan),
  oleh: s(r.oleh),
  dibuat: s(r.dibuat),
});

const SQL_PESANAN = `SELECT p.*, COALESCE(SUM(CASE WHEN b.jenis = 'refund' THEN -b.jumlah ELSE b.jumlah END), 0) AS dibayar
  FROM pesanan p LEFT JOIN pembayaran b ON b.pesanan_id = p.id`;

export async function semuaPesanan(): Promise<Pesanan[]> {
  return (await kueri(`${SQL_PESANAN} GROUP BY p.id ORDER BY p.dibuat DESC`)).map(kePesanan);
}
export async function pesananSatu(id: string, lewat?: mysql.PoolConnection): Promise<Pesanan | null> {
  const r = await kueri(`${SQL_PESANAN} WHERE p.id = ? GROUP BY p.id`, [id], lewat);
  return r[0] ? kePesanan(r[0]) : null;
}
export const semuaBayar = async () => (await kueri("SELECT * FROM pembayaran ORDER BY tanggal DESC, dibuat DESC")).map(keBayar);
export const semuaPeserta = async () => (await kueri("SELECT * FROM peserta ORDER BY pesanan_id, urutan")).map(kePeserta);
export const semuaBiaya = async () => (await kueri("SELECT * FROM pengeluaran ORDER BY tanggal DESC, dibuat DESC")).map(keBiaya);

export async function detailPesanan(id: string) {
  const pesanan = await pesananSatu(id);
  if (!pesanan) return null;
  const [peserta, pembayaran, riwayat] = await Promise.all([
    kueri("SELECT * FROM peserta WHERE pesanan_id = ? ORDER BY urutan", [id]).then((r) => r.map(kePeserta)),
    kueri("SELECT * FROM pembayaran WHERE pesanan_id = ? ORDER BY tanggal, dibuat", [id]).then((r) => r.map(keBayar)),
    kueri<Riwayat>("SELECT id, pesanan_id AS pesananId, waktu, oleh, isi FROM riwayat WHERE pesanan_id = ? ORDER BY id DESC LIMIT 200", [id]),
  ]);
  return { pesanan, peserta, pembayaran, riwayat };
}

export const catat = (pesananId: string, oleh: string, isi: string, lewat?: mysql.PoolConnection) =>
  jalankan("INSERT INTO riwayat (pesanan_id, oleh, isi) VALUES (?, ?, ?)", [pesananId, oleh.slice(0, 160), isi.slice(0, 500)], lewat);

/** Kode pesanan pendek yang mudah dibacakan lewat telepon: UW2703-K7QD. */
const HURUF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function kodeBaru() {
  const t = new Date(Date.now() + 9 * 3600e3);
  const yymm = `${String(t.getUTCFullYear()).slice(2)}${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
  let acak = "";
  for (let i = 0; i < 4; i++) acak += HURUF[randomInt(HURUF.length)];
  return `UW${yymm}-${acak}`;
}

/* ---------- isian ---------- */

export type DataPesanan = {
  jenis: JenisPesanan;
  tripId: string | null;
  keberangkatanId: string | null;
  paketId: string | null;
  judul: string;
  mulai: string | null;
  selesai: string | null;
  pax: number;
  nama: string;
  telepon: string;
  email: string;
  asal: string;
  catatan: string;
  catatanInternal: string;
  status: StatusPesanan;
  hargaPerOrang: number | null;
  total: number | null;
  dpPersen: number;
  sumber: SumberPesanan;
};

/** Membaca isian pesanan dari badan permintaan. `sebagian` untuk PATCH. */
export function bacaPesanan(o: Record<string, unknown>, sebagian = false): { data: Partial<DataPesanan> } | { galat: string } {
  const d: Partial<DataPesanan> = {};
  const ada = (k: string) => k in o;
  if (!sebagian || ada("jenis")) d.jenis = o.jenis === "private" ? "private" : "open";
  if (!sebagian || ada("nama")) {
    d.nama = teks(o.nama, 120);
    if (!d.nama) return { galat: "Isi nama pemesan." };
  }
  if (ada("telepon")) d.telepon = teks(o.telepon, 40);
  if (ada("email")) d.email = teks(o.email, 160);
  if (ada("asal")) d.asal = teks(o.asal, 120);
  if (ada("catatan")) d.catatan = teks(o.catatan, 3000);
  if (ada("catatanInternal")) d.catatanInternal = teks(o.catatanInternal, 3000);
  if (ada("judul")) d.judul = teks(o.judul, 200);
  if (!sebagian || ada("pax")) {
    d.pax = bulat(o.pax, 1, 500);
    if (!d.pax) return { galat: "Jumlah peserta minimal 1." };
  }
  if (ada("tripId")) d.tripId = teks(o.tripId, 24) || null;
  if (ada("keberangkatanId")) d.keberangkatanId = teks(o.keberangkatanId, 24) || null;
  if (ada("paketId")) d.paketId = teks(o.paketId, 24) || null;
  if (ada("mulai")) d.mulai = tanggalSah(o.mulai) ? o.mulai : null;
  if (ada("selesai")) d.selesai = tanggalSah(o.selesai) ? o.selesai : null;
  if (d.mulai && d.selesai && d.selesai < d.mulai) return { galat: "Tanggal selesai harus sesudah tanggal mulai." };
  if (!sebagian || ada("status")) {
    const st = (o.status ?? "baru") as StatusPesanan;
    if (!STATUS.includes(st)) return { galat: "Status tidak dikenal." };
    d.status = st;
  }
  if (ada("hargaPerOrang")) d.hargaPerOrang = bulatAtauNull(o.hargaPerOrang);
  if (ada("total")) d.total = bulatAtauNull(o.total);
  if (ada("dpPersen")) d.dpPersen = bulat(o.dpPersen, 0, 100);
  if (!sebagian || ada("sumber")) d.sumber = SUMBER.includes(o.sumber as SumberPesanan) ? (o.sumber as SumberPesanan) : "lainnya";
  return { data: d };
}

/* ---------- kursi ---------- */

/**
 * Mengunci baris jadwal lalu menghitung kursi yang sudah dibayar (DP/lunas),
 * di luar pesanan `kecuali`. Dipanggil di dalam transaksi supaya dua pesanan
 * serentak tidak sama-sama lolos untuk kursi terakhir.
 */
async function kursiTerkunci(k: mysql.PoolConnection, keberangkatanId: string, kecuali?: string) {
  const [j] = await kueri<{ id: string; trip_id: string; kuota: number; mulai: string; selesai: string; harga: number | null; status: string }>(
    "SELECT id, trip_id, kuota, mulai, selesai, harga, status FROM keberangkatan WHERE id = ? FOR UPDATE",
    [keberangkatanId],
    k,
  );
  if (!j) throw new GalatBisnis("Jadwal keberangkatan tidak ditemukan.", 404);
  const [{ terisi }] = await kueri<{ terisi: number }>(
    `SELECT COALESCE(SUM(pax), 0) AS terisi FROM pesanan WHERE keberangkatan_id = ? AND status IN (${STATUS_TERISI.map(() => "?").join(",")}) AND id <> ?`,
    [keberangkatanId, ...STATUS_TERISI, kecuali ?? ""],
    k,
  );
  return { jadwal: j, sisa: Number(j.kuota) - Number(terisi) };
}

const mengisiKursi = (st?: StatusPesanan) => !!st && STATUS_TERISI.includes(st);

/* ---------- tulis ---------- */

export async function buatPesanan(d: DataPesanan, oleh: string, opsi: { periksaSisaPublik?: boolean; contoh?: boolean } = {}): Promise<Pesanan> {
  return transaksi(async (k) => {
    let { judul, mulai, selesai, hargaPerOrang, tripId } = d;
    if (d.jenis === "open" && d.keberangkatanId) {
      const { jadwal, sisa } = await kursiTerkunci(k, d.keberangkatanId);
      if (opsi.periksaSisaPublik && jadwal.status !== "buka") throw new GalatBisnis("Jadwal ini sudah tidak menerima pesanan. Pilih tanggal lain atau hubungi kami.");
      if ((opsi.periksaSisaPublik || mengisiKursi(d.status)) && d.pax > sisa)
        throw new GalatBisnis(sisa > 0 ? `Kursi tidak cukup: tersisa ${sisa}.` : "Jadwal ini sudah penuh.");
      tripId = jadwal.trip_id;
      mulai = String(jadwal.mulai).slice(0, 10);
      selesai = String(jadwal.selesai).slice(0, 10);
      if (!judul || hargaPerOrang == null) {
        const [t] = await kueri<{ nama: string; harga: number }>("SELECT nama, harga FROM trip WHERE id = ?", [jadwal.trip_id], k);
        judul ||= t?.nama ?? "";
        hargaPerOrang ??= jadwal.harga != null ? Number(jadwal.harga) : Number(t?.harga ?? 0);
      }
    }
    const total = d.total ?? (hargaPerOrang != null ? hargaPerOrang * d.pax : null);
    const id = idBaru();
    let kode = kodeBaru();
    for (let i = 0; i < 5; i++) {
      const [ada] = await kueri("SELECT id FROM pesanan WHERE kode = ?", [kode], k);
      if (!ada) break;
      kode = kodeBaru();
    }
    await jalankan(
      `INSERT INTO pesanan (id, kode, jenis, trip_id, keberangkatan_id, paket_id, judul, mulai, selesai, pax, nama, telepon, email, asal, catatan, catatan_internal, status, harga_per_orang, total, dp_persen, sumber, contoh)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, kode, d.jenis, tripId, d.keberangkatanId, d.paketId, judul, mulai, selesai, d.pax, d.nama, d.telepon, d.email, d.asal, d.catatan, d.catatanInternal, d.status, hargaPerOrang, total, d.dpPersen, d.sumber, opsi.contoh ? 1 : 0],
      k,
    );
    await catat(id, oleh, `Pesanan dibuat (${LABEL_STATUS[d.status]}, ${d.pax} orang${total != null ? `, ${rupiah(total)}` : ""}).`, k);
    return (await pesananSatu(id, k))!;
  });
}

const LABEL_KOLOM: Partial<Record<keyof DataPesanan, string>> = {
  nama: "nama",
  telepon: "telepon",
  email: "email",
  asal: "asal",
  pax: "jumlah peserta",
  keberangkatanId: "jadwal",
  mulai: "tanggal mulai",
  selesai: "tanggal selesai",
  hargaPerOrang: "harga per orang",
  total: "total",
  dpPersen: "DP %",
  sumber: "sumber",
  judul: "judul",
  paketId: "paket",
  catatan: "catatan tamu",
  catatanInternal: "catatan tim",
};

const KOLOM_DB: Record<keyof DataPesanan, string> = {
  jenis: "jenis",
  tripId: "trip_id",
  keberangkatanId: "keberangkatan_id",
  paketId: "paket_id",
  judul: "judul",
  mulai: "mulai",
  selesai: "selesai",
  pax: "pax",
  nama: "nama",
  telepon: "telepon",
  email: "email",
  asal: "asal",
  catatan: "catatan",
  catatanInternal: "catatan_internal",
  status: "status",
  hargaPerOrang: "harga_per_orang",
  total: "total",
  dpPersen: "dp_persen",
  sumber: "sumber",
};

export async function ubahPesanan(id: string, d: Partial<DataPesanan>, oleh: string): Promise<Pesanan> {
  return transaksi(async (k) => {
    const lama = await pesananSatu(id, k);
    if (!lama) throw new GalatBisnis("Pesanan tidak ditemukan.", 404);
    const baru: Partial<DataPesanan> = { ...d };
    const jadwalId = baru.keberangkatanId !== undefined ? baru.keberangkatanId : lama.keberangkatanId;
    const status = baru.status ?? lama.status;
    const pax = baru.pax ?? lama.pax;
    if ((lama.jenis === "open" || baru.jenis === "open") && jadwalId && (baru.keberangkatanId !== undefined || baru.pax !== undefined || baru.status !== undefined)) {
      const { jadwal, sisa } = await kursiTerkunci(k, jadwalId, id);
      if (mengisiKursi(status) && pax > sisa) throw new GalatBisnis(sisa > 0 ? `Kursi tidak cukup di jadwal itu: tersisa ${sisa}. Naikkan kuota di Jadwal bila memang ditambah.` : "Jadwal itu sudah penuh. Naikkan kuota di Jadwal bila memang ditambah.");
      if (baru.keberangkatanId !== undefined && baru.keberangkatanId !== lama.keberangkatanId) {
        baru.tripId = jadwal.trip_id;
        baru.mulai = String(jadwal.mulai).slice(0, 10);
        baru.selesai = String(jadwal.selesai).slice(0, 10);
      }
    }
    /* Total mengikuti harga × peserta bila total tidak diisi sendiri. */
    if (baru.total === undefined && (baru.pax !== undefined || baru.hargaPerOrang !== undefined)) {
      const h = baru.hargaPerOrang !== undefined ? baru.hargaPerOrang : lama.hargaPerOrang;
      if (h != null && (lama.total == null || lama.hargaPerOrang == null || lama.total === lama.hargaPerOrang * lama.pax)) baru.total = h * pax;
    }
    const set: string[] = [];
    const nilai: (string | number | null)[] = [];
    const ubah: string[] = [];
    for (const [kunci, v] of Object.entries(baru) as [keyof DataPesanan, string | number | null][]) {
      const lamaV = (lama as unknown as Record<string, unknown>)[kunci];
      if (v === lamaV || (v == null && (lamaV == null || lamaV === ""))) continue;
      set.push(`${KOLOM_DB[kunci]} = ?`);
      nilai.push(v);
      if (kunci === "status") ubah.push(`status ${LABEL_STATUS[lama.status]} → ${LABEL_STATUS[v as StatusPesanan]}`);
      else if (kunci === "total" || kunci === "hargaPerOrang") ubah.push(`${LABEL_KOLOM[kunci]} ${rupiah(lamaV as number)} → ${rupiah(v as number)}`);
      else if (LABEL_KOLOM[kunci] && !["catatan", "catatanInternal"].includes(kunci)) ubah.push(`${LABEL_KOLOM[kunci]}: ${lamaV ?? "—"} → ${v ?? "—"}`);
      else if (LABEL_KOLOM[kunci]) ubah.push(`${LABEL_KOLOM[kunci]} diubah`);
    }
    if (!set.length) return lama;
    await jalankan(`UPDATE pesanan SET ${set.join(", ")} WHERE id = ?`, [...nilai, id], k);
    await catat(id, oleh, ubah.join("; ") || "Pesanan diubah.", k);
    return (await pesananSatu(id, k))!;
  });
}

export async function hapusPesanan(id: string) {
  await transaksi(async (k) => {
    await jalankan("DELETE FROM riwayat WHERE pesanan_id = ?", [id], k);
    await jalankan("DELETE FROM pengeluaran WHERE pesanan_id = ?", [id], k);
    await jalankan("DELETE FROM pesanan WHERE id = ?", [id], k);
  });
}

/**
 * Mencatat pembayaran. Status naik sendiri: pembayaran pertama → DP diterima,
 * lunas bila jumlah bersih mencapai total. Pembayaran yang membuat pesanan
 * mengisi kursi diperiksa terhadap kuota jadwal.
 */
export async function tambahBayar(pesananId: string, o: Record<string, unknown>, oleh: string) {
  const jumlah = bulat(o.jumlah, 0);
  if (!jumlah) throw new GalatBisnis("Isi jumlah pembayaran.", 400);
  const tanggal = tanggalSah(o.tanggal) ? o.tanggal : new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const jenis = JENIS_BAYAR.includes(o.jenis as JenisBayar) ? (o.jenis as JenisBayar) : "lainnya";
  return transaksi(async (k) => {
    const p = await pesananSatu(pesananId, k);
    if (!p) throw new GalatBisnis("Pesanan tidak ditemukan.", 404);
    const bersih = p.dibayar + (jenis === "refund" ? -jumlah : jumlah);
    let status = p.status;
    if (!["batal", "selesai"].includes(p.status)) {
      if (p.total != null && p.total > 0 && bersih >= p.total) status = "lunas";
      else if (bersih > 0 && ["baru", "penawaran", "menunggu_dp"].includes(p.status)) status = "dp";
    }
    if (status !== p.status && mengisiKursi(status) && !mengisiKursi(p.status) && p.jenis === "open" && p.keberangkatanId) {
      const { sisa } = await kursiTerkunci(k, p.keberangkatanId, p.id);
      if (p.pax > sisa) throw new GalatBisnis(`Pembayaran ini membuat pesanan mengisi kursi, tetapi kursi di jadwal itu tersisa ${Math.max(0, sisa)}. Naikkan kuota atau pindahkan jadwal dulu.`);
    }
    await jalankan("INSERT INTO pembayaran (id, pesanan_id, tanggal, jumlah, jenis, metode, catatan, oleh) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
      idBaru(),
      pesananId,
      tanggal,
      jumlah,
      jenis,
      teks(o.metode, 40) || "transfer",
      teks(o.catatan, 300),
      oleh,
    ], k);
    if (status !== p.status) await jalankan("UPDATE pesanan SET status = ? WHERE id = ?", [status, pesananId], k);
    await catat(pesananId, oleh, `${jenis === "refund" ? "Refund" : "Pembayaran"} ${rupiah(jumlah)} (${jenis}) dicatat${status !== p.status ? `; status → ${LABEL_STATUS[status]}` : ""}.`, k);
    return (await pesananSatu(pesananId, k))!;
  });
}

export async function hapusBayar(id: string, oleh: string) {
  const [b] = await kueri("SELECT * FROM pembayaran WHERE id = ?", [id]);
  if (!b) throw new GalatBisnis("Pembayaran tidak ditemukan.", 404);
  await jalankan("DELETE FROM pembayaran WHERE id = ?", [id]);
  await catat(String(b.pesanan_id), oleh, `Pembayaran ${rupiah(Number(b.jumlah))} tanggal ${String(b.tanggal).slice(0, 10)} dihapus.`);
}

/** Mengganti daftar peserta satu pesanan sekaligus. */
export async function simpanPeserta(pesananId: string, daftar: unknown, oleh: string) {
  const baris = (Array.isArray(daftar) ? daftar : [])
    .map((x: Record<string, unknown>, i) => ({
      nama: teks(x?.nama, 120),
      telepon: teks(x?.telepon, 40),
      identitas: teks(x?.identitas, 60),
      lahir: tanggalSah(x?.lahir) ? (x.lahir as string) : null,
      kelamin: x?.kelamin === "L" || x?.kelamin === "P" ? (x.kelamin as string) : "",
      catatan: teks(x?.catatan, 300),
      urutan: i,
    }))
    .filter((x) => x.nama)
    .slice(0, 500);
  await transaksi(async (k) => {
    const [p] = await kueri("SELECT id FROM pesanan WHERE id = ?", [pesananId], k);
    if (!p) throw new GalatBisnis("Pesanan tidak ditemukan.", 404);
    await jalankan("DELETE FROM peserta WHERE pesanan_id = ?", [pesananId], k);
    for (const x of baris)
      await jalankan("INSERT INTO peserta (id, pesanan_id, nama, telepon, identitas, lahir, kelamin, catatan, urutan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [
        idBaru(),
        pesananId,
        x.nama,
        x.telepon,
        x.identitas,
        x.lahir,
        x.kelamin,
        x.catatan,
        x.urutan,
      ], k);
    await catat(pesananId, oleh, `Daftar peserta disimpan (${baris.length} orang).`, k);
  });
  return baris.length;
}

export async function tambahBiaya(o: Record<string, unknown>, oleh: string) {
  const jumlah = bulat(o.jumlah, 0);
  if (!jumlah) throw new GalatBisnis("Isi jumlah pengeluaran.", 400);
  const id = idBaru();
  await jalankan("INSERT INTO pengeluaran (id, keberangkatan_id, pesanan_id, tanggal, kategori, jumlah, catatan, oleh) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
    id,
    teks(o.keberangkatanId, 24) || null,
    teks(o.pesananId, 24) || null,
    tanggalSah(o.tanggal) ? o.tanggal : new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10),
    KATEGORI_BIAYA.includes(o.kategori as KategoriBiaya) ? (o.kategori as string) : "lainnya",
    jumlah,
    teks(o.catatan, 300),
    oleh,
  ]);
  return id;
}
