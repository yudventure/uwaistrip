import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { katalogPublik } from "@/lib/server/katalog";
import { situs } from "@/lib/server/pengaturan";

export const dynamic = "force-dynamic";

/** Selama masih pratinjau (data contoh), seluruh situs tidak diindeks. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const [s, k, h] = await Promise.all([situs(), katalogPublik(), headers()]);
  const dasar = s.url || `https://${h.get("x-forwarded-host") ?? h.get("host") ?? "localhost"}`;
  if (s.demo || k.sumber === "contoh") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/kelola", "/api/"] }], sitemap: `${dasar}/sitemap.xml` };
}
