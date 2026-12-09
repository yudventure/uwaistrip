import "server-only";

import type { StatusKeberangkatan } from "@/lib/tipe";
import { idBaru, jalankan, kueri, transaksi } from "./db";
import { GalatBisnis } from "./pesanan";
import { bulat, bulatAtauNull, daftarTeks, tanggalSah, teks } from "./rute";

/** Produk: trip open trip, jadwal keberangkatan, paket dan tarif private trip. */

export const slugDari = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

/* ---------- trip ---------- */

export function bacaTrip(o: Record<string, unknown>) {
  const nama = teks(o.nama, 160);
  if (!nama) throw new GalatBisnis("Isi nama trip.", 400);
  const hari = bulat(o.hari, 1, 30);
  const itinerary = (Array.isArray(o.itinerary) ? o.itinerary : [])
    .map((h: Record<string, unknown>) => ({ judul: teks(h?.judul, 160), teks: teks(h?.teks, 2000), tag: daftarTeks(h?.tag, 8, 40) }))
    .filter((h) => h.judul || h.teks)
    .slice(0, 30);
  return {
    slug: slugDari(teks(o.slug, 120) || nama),
    nama,
    ringkas: teks(o.ringkas, 400),
    hari,
    malam: bulat(o.malam ?? hari - 1, 0, 30),
    titik_kumpul: teks(o.titikKumpul, 120) || "Sorong",
    tempat_kumpul: teks(o.tempatKumpul, 160),
    jam_kumpul: teks(o.jamKumpul, 20),
    jam_berangkat: teks(o.jamBerangkat, 20),
    jam_kembali: teks(o.jamKembali, 20),
    kuota: bulat(o.kuota, 1, 500) || 12,
    minimal: bulat(o.minimal, 0, 500),
    batas_hari: bulat(o.batasHari, 0, 60),
    harga: bulat(o.harga, 0),
    lencana: teks(o.lencana, 60),
    foto: teks(o.foto, 500),
    foto_posisi: teks(o.fotoPosisi, 40) || "center",
    sorotan: JSON.stringify(daftarTeks(o.sorotan, 12, 80)),
    intro: teks(o.intro, 4000),
    itinerary: JSON.stringify(itinerary),
    termasuk: JSON.stringify(daftarTeks(o.termasuk, 30, 200)),
    tidak_termasuk: JSON.stringify(daftarTeks(o.tidakTermasuk, 30, 200)),
    catatan: JSON.stringify(daftarTeks(o.catatan, 20, 300)),
    aktif: o.aktif === false ? 0 : 1,
    urutan: bulat(o.urutan, 0, 9999),
  };
}

export async function buatTrip(o: Record<string, unknown>) {
  const d = bacaTrip(o);
  const id = idBaru();
  const kolom = Object.keys(d);
  await jalankan(`INSERT INTO trip (id, ${kolom.join(", ")}) VALUES (?, ${kolom.map(() => "?").join(", ")})`, [id, ...Object.values(d)]);
  return id;
}

export async function ubahTrip(id: string, o: Record<string, unknown>) {
  const d = bacaTrip(o);
  const r = await jalankan(`UPDATE trip SET ${Object.keys(d).map((k) => `${k} = ?`).join(", ")} WHERE id = ?`, [...Object.values(d), id]);
  if (!r.affectedRows) throw new GalatBisnis("Trip tidak ditemukan.", 404);
}

/** Trip yang sudah punya pesanan tidak dihapus, hanya dinonaktifkan. */
export async function hapusTrip(id: string) {
  const [{ n }] = await kueri<{ n: number }>("SELECT COUNT(*) AS n FROM pesanan WHERE trip_id = ?", [id]);
  if (Number(n)) {
    await jalankan("UPDATE trip SET aktif = 0 WHERE id = ?", [id]);
    return "dinonaktifkan" as const;
  }
  await jalankan("DELETE FROM trip WHERE id = ?", [id]);
  return "dihapus" as const;
}

/* ---------- jadwal ---------- */

const STATUS_JADWAL: StatusKeberangkatan[] = ["buka", "tutup", "batal", "selesai"];

function bacaJadwal(o: Record<string, unknown>) {
  if (!tanggalSah(o.mulai) || !tanggalSah(o.selesai)) throw new GalatBisnis("Isi tanggal berangkat dan pulang.", 400);
  if (o.selesai < o.mulai) throw new GalatBisnis("Tanggal pulang harus sesudah tanggal berangkat.", 400);
  return {
    mulai: o.mulai,
    selesai: o.selesai,
    kuota: bulat(o.kuota, 1, 500) || 12,
    harga: bulatAtauNull(o.harga),
    status: STATUS_JADWAL.includes(o.status as StatusKeberangkatan) ? (o.status as string) : "buka",
    pasti: o.pasti === true ? 1 : 0,
    catatan: teks(o.catatan, 500),
  };
}

export async function buatJadwal(o: Record<string, unknown>) {
  const tripId = teks(o.tripId, 24);
  const [t] = await kueri("SELECT id FROM trip WHERE id = ?", [tripId]);
  if (!t) throw new GalatBisnis("Pilih trip.", 400);
  const d = bacaJadwal(o);
  const id = idBaru();
  await jalankan("INSERT INTO keberangkatan (id, trip_id, mulai, selesai, kuota, harga, status, pasti, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [id, tripId, d.mulai, d.selesai, d.kuota, d.harga, d.status, d.pasti, d.catatan]);
  return id;
}

/** Mengubah jadwal. Tanggal ikut diperbarui di pesanan-pesanannya; kuota tidak boleh di bawah kursi terisi. */
export async function ubahJadwal(id: string, o: Record<string, unknown>) {
  const d = bacaJadwal(o);
  await transaksi(async (k) => {
    const [lama] = await kueri("SELECT id FROM keberangkatan WHERE id = ? FOR UPDATE", [id], k);
    if (!lama) throw new GalatBisnis("Jadwal tidak ditemukan.", 404);
    const [{ terisi }] = await kueri<{ terisi: number }>("SELECT COALESCE(SUM(pax),0) AS terisi FROM pesanan WHERE keberangkatan_id = ? AND status IN ('dp','lunas','selesai')", [id], k);
    if (d.kuota < Number(terisi)) throw new GalatBisnis(`Kuota tidak bisa di bawah ${terisi} kursi yang sudah dibayar.`);
    await jalankan("UPDATE keberangkatan SET mulai = ?, selesai = ?, kuota = ?, harga = ?, status = ?, pasti = ?, catatan = ? WHERE id = ?", [d.mulai, d.selesai, d.kuota, d.harga, d.status, d.pasti, d.catatan, id], k);
    await jalankan("UPDATE pesanan SET mulai = ?, selesai = ? WHERE keberangkatan_id = ?", [d.mulai, d.selesai, id], k);
  });
}

export async function hapusJadwal(id: string) {
  const [{ n }] = await kueri<{ n: number }>("SELECT COUNT(*) AS n FROM pesanan WHERE keberangkatan_id = ? AND status <> 'batal'", [id]);
  if (Number(n)) throw new GalatBisnis(`Jadwal ini punya ${n} pesanan aktif. Pindahkan atau batalkan pesanannya dulu, atau ubah status jadwal menjadi Batal.`);
  await jalankan("DELETE FROM keberangkatan WHERE id = ?", [id]);
}

/* ---------- paket & tarif private ---------- */

function bacaPaket(o: Record<string, unknown>) {
  const nama = teks(o.nama, 160);
  if (!nama) throw new GalatBisnis("Isi nama paket.", 400);
  return {
    nama,
    untuk: teks(o.untuk, 160),
    durasi: teks(o.durasi, 80),
    teks: teks(o.teks, 2000),
    poin: JSON.stringify(daftarTeks(o.poin, 10, 80)),
    harga_dari: bulat(o.hargaDari, 0),
    satuan: teks(o.satuan, 80) || "/orang",
    aktif: o.aktif === false ? 0 : 1,
    urutan: bulat(o.urutan, 0, 9999),
  };
}

export async function buatPaket(o: Record<string, unknown>) {
  const d = bacaPaket(o);
  const id = idBaru();
  const kolom = Object.keys(d);
  await jalankan(`INSERT INTO paket_private (id, ${kolom.join(", ")}) VALUES (?, ${kolom.map(() => "?").join(", ")})`, [id, ...Object.values(d)]);
  return id;
}
export async function ubahPaket(id: string, o: Record<string, unknown>) {
  const d = bacaPaket(o);
  const r = await jalankan(`UPDATE paket_private SET ${Object.keys(d).map((k) => `${k} = ?`).join(", ")} WHERE id = ?`, [...Object.values(d), id]);
  if (!r.affectedRows) throw new GalatBisnis("Paket tidak ditemukan.", 404);
}
export const hapusPaket = (id: string) => jalankan("DELETE FROM paket_private WHERE id = ?", [id]);

/** Mengganti seluruh tabel tarif private sekaligus. */
export async function simpanTarif(daftar: unknown) {
  const baris = (Array.isArray(daftar) ? daftar : [])
    .map((x: Record<string, unknown>, i) => ({ label: teks(x?.label, 60), min: bulat(x?.minPax, 1, 500) || 1, max: bulatAtauNull(x?.maxPax), harga: bulatAtauNull(x?.harga), urutan: i }))
    .filter((x) => x.label)
    .slice(0, 20);
  await transaksi(async (k) => {
    await jalankan("DELETE FROM tarif_private", [], k);
    for (const x of baris) await jalankan("INSERT INTO tarif_private (id, label, min_pax, max_pax, harga, urutan) VALUES (?, ?, ?, ?, ?, ?)", [idBaru(), x.label, x.min, x.max, x.harga, x.urutan], k);
  });
  return baris.length;
}
