import { bolehProduk } from "@/lib/peran";
import { GalatBisnis } from "@/lib/server/pesanan";
import { buatPaket } from "@/lib/server/produk";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

export async function POST(req: Request) {
  const a = await wajib("paket", bolehProduk);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    return ok({ id: await buatPaket(await badan(req)) }, 201);
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}
