import { bolehBayar } from "@/lib/peran";
import { GalatBisnis, tambahBayar } from "@/lib/server/pesanan";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: P) {
  const a = await wajib("pesanan", bolehBayar);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    return ok({ pesanan: await tambahBayar((await params).id, await badan(req), a.nama) }, 201);
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}
