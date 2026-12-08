import { bolehBayar } from "@/lib/peran";
import { jalankan } from "@/lib/server/db";
import { galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: P) {
  const a = await wajib("keuangan", bolehBayar);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await jalankan("DELETE FROM pengeluaran WHERE id = ?", [(await params).id]);
    return ok({ dihapus: true });
  } catch (e) {
    return galatServer(e);
  }
}
