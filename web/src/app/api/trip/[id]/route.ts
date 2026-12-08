import { bolehProduk } from "@/lib/peran";
import { GalatBisnis } from "@/lib/server/pesanan";
import { hapusTrip, ubahTrip } from "@/lib/server/produk";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: P) {
  const a = await wajib("trip", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await ubahTrip((await params).id, await badan(req));
    return ok({ disimpan: true });
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}

export async function DELETE(_req: Request, { params }: P) {
  const a = await wajib("trip", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    return ok({ hasil: await hapusTrip((await params).id) });
  } catch (e) {
    return galatServer(e);
  }
}
