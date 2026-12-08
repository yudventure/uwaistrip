import { bolehBayar } from "@/lib/peran";
import { GalatBisnis, tambahBiaya } from "@/lib/server/pesanan";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

/** Pengeluaran operasional (kapal, BBM, homestay, pemandu…), boleh dikaitkan ke satu jadwal. */
export async function POST(req: Request) {
  const a = await wajib("keuangan", bolehBayar);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    return ok({ id: await tambahBiaya(await badan(req), a.nama) }, 201);
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}
