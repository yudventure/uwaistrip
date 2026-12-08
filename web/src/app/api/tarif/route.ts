import { bolehProduk } from "@/lib/peran";
import { simpanTarif } from "@/lib/server/produk";
import { badan, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

/** Mengganti tabel harga private trip sekaligus. */
export async function PUT(req: Request) {
  const a = await wajib("paket", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    const o = await badan(req);
    return ok({ baris: await simpanTarif(o.tarif) });
  } catch (e) {
    return galatServer(e);
  }
}
