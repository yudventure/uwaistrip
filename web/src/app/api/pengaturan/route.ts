import { bolehProduk, pengelolaSistem } from "@/lib/peran";
import { bacaPengaturan, simpanPengaturan } from "@/lib/server/pengaturan";
import { badan, gagal, ok, wajib } from "@/lib/server/rute";

/** Kolom yang boleh diubah lewat layar Website (admin) dan Pengaturan (pengelola sistem). */
const WEBSITE = ["waNomor", "waTampil", "email", "instagram", "tiktok", "facebook", "youtube", "alamat", "area", "jam", "heroJudul", "heroLead", "tentang", "faq", "demo", "rekening", "kebijakanBatal", "kebijakanReschedule"];
const SISTEM = ["dpPersen", "pelunasanHari", "emailNotif"];

export async function GET() {
  const a = await wajib("ringkasan");
  if (a instanceof Response) return a;
  return ok({ pengaturan: await bacaPengaturan() });
}

export async function PATCH(req: Request) {
  const a = await wajib("website", bolehProduk);
  if (a instanceof Response) return a;
  const o = await badan(req);
  const boleh = pengelolaSistem(a.peran) ? [...WEBSITE, ...SISTEM] : WEBSITE;
  const tolak = Object.keys(o).filter((k) => !boleh.includes(k));
  if (tolak.length) return gagal(`Peran Anda tidak boleh mengubah: ${tolak.join(", ")}.`, 403);
  return ok({ pengaturan: await simpanPengaturan(o) });
}
