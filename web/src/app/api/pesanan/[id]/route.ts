import { bolehCatat, lihatRupiah } from "@/lib/peran";
import { bacaPesanan, detailPesanan, GalatBisnis, hapusPesanan, ubahPesanan } from "@/lib/server/pesanan";
import { badan, gagal, galatServer, ok, tanpaDb, tidakAda, wajib } from "@/lib/server/rute";

type P = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: P) {
  const a = await wajib("jadwal");
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  const d = await detailPesanan((await params).id);
  if (!d) return tidakAda();
  if (!lihatRupiah(a.peran)) return ok({ ...d, pesanan: { ...d.pesanan, hargaPerOrang: null, total: null, dibayar: 0 }, pembayaran: [] });
  return ok(d);
}

export async function PATCH(req: Request, { params }: P) {
  const a = await wajib("pesanan", bolehCatat);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  const r = bacaPesanan(await badan(req), true);
  if ("galat" in r) return gagal(r.galat);
  try {
    return ok({ pesanan: await ubahPesanan((await params).id, r.data, a.nama) });
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}

export async function DELETE(_req: Request, { params }: P) {
  const a = await wajib("pesanan", bolehCatat);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  try {
    await hapusPesanan((await params).id);
    return ok({ dihapus: true });
  } catch (e) {
    return galatServer(e);
  }
}
