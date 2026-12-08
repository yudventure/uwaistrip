import type { Metadata } from "next";
import Link from "next/link";

import { TidakAda } from "@/components/situs/tidak-ada";

export const metadata: Metadata = { title: "Halaman tidak ditemukan", robots: { index: false } };

/** Untuk alamat yang tidak cocok dengan rute mana pun (tanpa kerangka situs penuh). */
export default function TidakDitemukanGlobal() {
  return (
    <>
      <header className="border-b border-garis bg-white">
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1200px] items-center px-5 sm:px-8">
          <Link href="/" aria-label="Uwais Raja Ampat Trip — beranda">
            <img src="/brand/uwais-logo-horizontal.svg" alt="Uwais Raja Ampat Trip" width={145} height={44} className="h-11 w-auto" />
          </Link>
        </div>
      </header>
      <main id="isi">
        <TidakAda />
      </main>
    </>
  );
}
