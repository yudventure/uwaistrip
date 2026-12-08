import { bolehCatat } from "@/lib/peran";
import { GalatBisnis, simpanPeserta } from "@/lib/server/pesanan";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

/** Mengganti daftar peserta (manifest) satu pesanan. */
export async function PUT(req: Request, { params }: P) {
  const a = await wajib("pesanan", bolehCatat);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    const o = await badan(req);
    return ok({ jumlah: await simpanPeserta((await params).id, o.peserta, a.nama) });
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}
