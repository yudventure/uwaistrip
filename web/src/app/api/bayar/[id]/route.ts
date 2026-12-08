import { bolehBayar } from "@/lib/peran";
import { GalatBisnis, hapusBayar } from "@/lib/server/pesanan";
import { gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: P) {
  const a = await wajib("pesanan", bolehBayar);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await hapusBayar((await params).id, a.nama);
    return ok({ dihapus: true });
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}
