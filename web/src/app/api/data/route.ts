import { lihatRupiah } from "@/lib/peran";
import { cekDb } from "@/lib/server/db";
import { smtpSiap } from "@/lib/server/email";
import { semuaJadwal, semuaPaket, semuaTarif, semuaTrip } from "@/lib/server/katalog";
import { bacaPengaturan } from "@/lib/server/pengaturan";
import { semuaBayar, semuaBiaya, semuaPesanan, semuaPeserta } from "@/lib/server/pesanan";
import { akunMasuk, gagal, ok } from "@/lib/server/rute";

export const dynamic = "force-dynamic";

/**
 * Semua data dashboard sekaligus. Satu operator trip punya puluhan sampai
 * ribuan baris, jadi dashboard memuat semuanya lalu memfilter di browser.
 * Peran tanpa hak rupiah (pemandu) menerima data tanpa angka uang.
 */
export async function GET() {
  const a = await akunMasuk();
  if (!a) return gagal("Sesi habis. Silakan masuk lagi.", 401);
  const db = await cekDb();
  const pengaturan = await bacaPengaturan();
  const kosong = { trip: [], jadwal: [], paket: [], tarif: [], pesanan: [], bayar: [], peserta: [], biaya: [] };
  if (db !== "ok") return ok({ db, smtp: smtpSiap(), pengaturan, ...kosong });
  try {
    const [trip, jadwal, paket, tarif, pesanan, bayar, peserta, biaya] = await Promise.all([
      semuaTrip(),
      semuaJadwal(),
      semuaPaket(),
      semuaTarif(),
      semuaPesanan(),
      semuaBayar(),
      semuaPeserta(),
      semuaBiaya(),
    ]);
    const rupiah = lihatRupiah(a.peran);
    return ok({
      db,
      smtp: smtpSiap(),
      pengaturan,
      trip: rupiah ? trip : trip.map((t) => ({ ...t, harga: 0 })),
      jadwal: rupiah ? jadwal : jadwal.map((j) => ({ ...j, harga: null })),
      paket: rupiah ? paket : [],
      tarif: rupiah ? tarif : [],
      pesanan: rupiah ? pesanan : pesanan.map((p) => ({ ...p, hargaPerOrang: null, total: null, dibayar: 0 })),
      bayar: rupiah ? bayar : [],
      peserta,
      biaya: rupiah ? biaya : [],
    });
  } catch (e) {
    console.error("[data]", e);
    return ok({ db: "gagal", smtp: smtpSiap(), pengaturan, ...kosong });
  }
}
