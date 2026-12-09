import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { katalogPublik } from "@/lib/server/katalog";
import { situs } from "@/lib/server/pengaturan";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, k, h] = await Promise.all([situs(), katalogPublik(), headers()]);
  const dasar = s.url || `https://${h.get("x-forwarded-host") ?? h.get("host") ?? "localhost"}`;
  const statis = ["", "/open-trip", "/private-trip", "/panduan", "/cara-pesan", "/tentang", "/faq", "/kebijakan-privasi", "/kebijakan-refund-reschedule"].map((p) => ({
    url: `${dasar}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const trip = k.trip.map((t) => ({ url: `${dasar}/open-trip/${t.slug}`, changeFrequency: "weekly" as const, priority: 0.8 }));
  return [...statis, ...trip];
}
