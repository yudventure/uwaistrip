import type { Metadata } from "next";

import { FabWa } from "@/components/situs/fab-wa";
import { Footer } from "@/components/situs/footer";
import { Header } from "@/components/situs/header";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { TabBawah } from "@/components/situs/tab-bawah";
import { tautanWa } from "@/components/situs/wa";
import "@/components/situs/situs.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  /* Selama masih pratinjau (data contoh), mesin pencari tidak mengindeks situs. */
  return s.demo || k.sumber === "contoh" ? { robots: { index: false, follow: false } } : {};
}

export default async function LayoutSitus({ children }: { children: React.ReactNode }) {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  const demo = s.demo || k.sumber === "contoh";
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya soal trip Raja Ampat.");
  return (
    <div className="situs-app">
      <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-navy-900 focus:px-4 focus:py-3 focus:text-white">
        Langsung ke isi
      </a>
      {demo && (
        <div role="note" className="bg-navy-900 px-4 py-2 text-center text-[13px] font-medium leading-5 text-white">
          Pratinjau: harga, jadwal, kontak, dan foto di website ini masih contoh.
        </div>
      )}
      <Header waHref={wa.href} waLuar={wa.luar} />
      <main id="isi" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer s={s} demo={demo} />
      <FabWa href={wa.href} luar={wa.luar} />
      <TabBawah waHref={wa.href} waLuar={wa.luar} />
    </div>
  );
}
