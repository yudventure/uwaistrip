import type { Metadata } from "next";

import { muatKatalog, muatSitus } from "@/components/situs/muat";
import "@/components/situs/situs.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  return s.demo || k.sumber === "contoh" ? { robots: { index: false, follow: false } } : {};
}

/**
 * Kerangka tautan media sosial (/jadwal, /ig, /tiktok): tanpa menu, banner, dan footer
 * situs, supaya pengunjung dari bio Instagram atau TikTok langsung melihat jadwal lalu memesan.
 */
export default async function LayoutTautan({ children }: { children: React.ReactNode }) {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  const demo = s.demo || k.sumber === "contoh";
  return (
    <div className="situs-app min-h-svh bg-kabut">
      {demo && (
        <div role="note" className="pita-pratinjau bg-navy-900 px-4 py-2 text-center text-[13px] font-medium leading-5 text-white">
          Pratinjau: harga, jadwal, kontak, dan foto di website ini masih contoh.
        </div>
      )}
      <main id="isi" tabIndex={-1} className="outline-none">
        {children}
      </main>
    </div>
  );
}
