import { bolehProduk } from "@/lib/peran";
import { jalankan, kueri } from "@/lib/server/db";
import { isiContoh } from "@/lib/server/katalog";
import { buatPesanan, tambahBayar, type DataPesanan } from "@/lib/server/pesanan";
import { galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

/**
 * Data contoh untuk mencoba dashboard: trip, jadwal, paket, tarif (hanya bila
 * tabelnya kosong) dan beberapa pesanan bertanda "contoh" yang bisa dihapus
 * sekaligus lewat DELETE.
 */
const PESANAN_CONTOH: (Partial<DataPesanan> & { bayar?: number })[] = [
  { jenis: "open", keberangkatanId: "contoh-j2", pax: 2, nama: "Contoh – Rina Wulandari", telepon: "081200000001", asal: "Jakarta", status: "menunggu_dp", sumber: "instagram" },
  { jenis: "open", keberangkatanId: "contoh-j2", pax: 4, nama: "Contoh – Keluarga Hasan", telepon: "081200000002", asal: "Surabaya", status: "baru", sumber: "website", bayar: 0.3 },
  { jenis: "open", keberangkatanId: "contoh-j5", pax: 3, nama: "Contoh – Dimas Pratama", telepon: "081200000003", asal: "Makassar", status: "baru", sumber: "whatsapp", bayar: 1 },
  { jenis: "open", keberangkatanId: "contoh-j8", pax: 2, nama: "Contoh – Sari & Budi", telepon: "081200000004", asal: "Bandung", status: "baru", sumber: "referensi", bayar: 0.3 },
  { jenis: "private", judul: "Private Trip Keluarga", mulai: "2027-06-10", selesai: "2027-06-13", pax: 5, nama: "Contoh – PT Laut Biru", telepon: "081200000005", asal: "Jakarta", status: "baru", sumber: "website", catatan: "Durasi: 4H3M\nMinat: Snorkeling, Keluarga dengan anak" },
  { jenis: "private", judul: "Private Trip Pasangan", mulai: "2027-05-02", selesai: "2027-05-05", pax: 2, nama: "Contoh – Andi & Maya", telepon: "081200000006", asal: "Bali", status: "penawaran", sumber: "instagram", hargaPerOrang: 13500000, total: 27000000 },
];

export async function POST() {
  const a = await wajib("trip", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    const terisi = await isiContoh();
    const [{ n }] = await kueri<{ n: number }>("SELECT COUNT(*) AS n FROM pesanan WHERE contoh = 1");
    let dibuat = 0;
    if (!Number(n)) {
      const jadwal = new Set((await kueri<{ id: string }>("SELECT id FROM keberangkatan WHERE id LIKE 'contoh-%'")).map((r) => r.id));
      for (const { bayar, ...c } of PESANAN_CONTOH) {
        if (c.jenis === "open" && !jadwal.has(c.keberangkatanId ?? "")) continue;
        const p = await buatPesanan(
          { tripId: null, keberangkatanId: null, paketId: null, judul: "", mulai: null, selesai: null, email: "", asal: "", catatan: "", catatanInternal: "Data contoh", hargaPerOrang: null, total: null, dpPersen: 30, ...c } as DataPesanan,
          a.nama,
          { contoh: true },
        );
        if (bayar && p.total) await tambahBayar(p.id, { jumlah: Math.round(p.total * bayar), jenis: bayar >= 1 ? "pelunasan" : "dp", metode: "transfer", catatan: "Contoh" }, a.nama);
        dibuat++;
      }
      if (dibuat) terisi.push(`${dibuat} pesanan contoh`);
    }
    return ok({ terisi });
  } catch (e) {
    return galatServer(e);
  }
}

export async function DELETE() {
  const a = await wajib("trip", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await jalankan("DELETE FROM riwayat WHERE pesanan_id IN (SELECT id FROM pesanan WHERE contoh = 1)");
    const r = await jalankan("DELETE FROM pesanan WHERE contoh = 1");
    return ok({ dihapus: r.affectedRows });
  } catch (e) {
    return galatServer(e);
  }
}
