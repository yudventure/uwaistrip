import { diagnosaDb } from "@/lib/server/db";
import { dirData } from "@/lib/server/simpanan";
import { env } from "@/lib/server/env";
import { smtpSiap } from "@/lib/server/email";
import { ok, wajib } from "@/lib/server/rute";

export const dynamic = "force-dynamic";

/** Diagnosis koneksi database dan kelengkapan environment, untuk layar Pengaturan. */
export async function GET() {
  const a = await wajib("pengaturan");
  if (a instanceof Response) return a;
  let folder = "";
  try {
    folder = await dirData();
  } catch (e) {
    folder = e instanceof Error ? e.message : "tidak bisa ditulis";
  }
  const isi = (k: string) => (env(k) ? "terisi" : "kosong");
  return ok({
    db: await diagnosaDb(),
    env: ["SITE_URL", "PENYIAPAN_KUNCI", "SESSION_SECRET", "WA_NOMOR", "SMTP_HOST", "SMTP_USER", "SMTP_PASS", "EMAIL_DARI", "EMAIL_ADMIN"].map((k) => ({ k, isi: isi(k) })),
    smtp: smtpSiap(),
    folderData: folder,
    node: process.version,
  });
}
