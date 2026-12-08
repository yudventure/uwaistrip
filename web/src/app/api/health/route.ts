import { cekDb } from "@/lib/server/db";

export const dynamic = "force-dynamic";

/** Pemeriksaan hidup untuk monitor. Tidak membuka data apa pun. */
export async function GET() {
  return Response.json({ ok: true, database: await cekDb() }, { headers: { "Cache-Control": "no-store" } });
}
