import { bolehProduk } from "@/lib/peran";
import { GalatBisnis } from "@/lib/server/pesanan";
import { hapusPaket, ubahPaket } from "@/lib/server/produk";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: P) {
  const a = await wajib("paket", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await ubahPaket((await params).id, await badan(req));
    return ok({ disimpan: true });
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}

export async function DELETE(_req: Request, { params }: P) {
  const a = await wajib("paket", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await hapusPaket((await params).id);
    return ok({ dihapus: true });
  } catch (e) {
    return galatServer(e);
  }
}
