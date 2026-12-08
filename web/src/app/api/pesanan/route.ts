import { bolehCatat } from "@/lib/peran";
import { bacaPengaturan } from "@/lib/server/pengaturan";
import { bacaPesanan, buatPesanan, GalatBisnis, type DataPesanan } from "@/lib/server/pesanan";
import { badan, gagal, galatServer, ok, tanpaDb, wajib } from "@/lib/server/rute";

/** Pesanan baru yang dicatat tim (dari WhatsApp, Instagram, telepon, agen). */
export async function POST(req: Request) {
  const a = await wajib("pesanan", bolehCatat);
  if (a instanceof Response) return a;
  const t = tanpaDb();
  if (t) return t;
  const o = await badan(req);
  const r = bacaPesanan(o);
  if ("galat" in r) return gagal(r.galat);
  const set = await bacaPengaturan();
  const d: DataPesanan = {
    jenis: "open",
    tripId: null,
    keberangkatanId: null,
    paketId: null,
    judul: "",
    mulai: null,
    selesai: null,
    pax: 1,
    nama: "",
    telepon: "",
    email: "",
    asal: "",
    catatan: "",
    catatanInternal: "",
    status: "baru",
    hargaPerOrang: null,
    total: null,
    dpPersen: set.dpPersen,
    sumber: "whatsapp",
    ...r.data,
  };
  if (d.jenis === "open" && !d.keberangkatanId) return gagal("Pilih jadwal keberangkatan.");
  if (d.jenis === "private") d.keberangkatanId = null;
  try {
    const p = await buatPesanan(d, a.nama);
    return ok({ pesanan: p }, 201);
  } catch (e) {
    return e instanceof GalatBisnis ? gagal(e.message, e.status) : galatServer(e);
  }
}
