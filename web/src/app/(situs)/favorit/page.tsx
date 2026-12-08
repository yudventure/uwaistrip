import type { Metadata } from "next";

import { DaftarFavorit } from "@/components/situs/daftar-favorit";
import { cx, wadah } from "@/components/situs/gaya";
import { muatKatalog } from "@/components/situs/muat";
import { berikutnya, jadwalTrip } from "@/components/situs/util-trip";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Trip favorit", robots: { index: false } };

export default async function HalamanFavorit() {
  const k = await muatKatalog();
  const butir = k.trip.map((trip) => ({ trip, jadwal: berikutnya(jadwalTrip(trip, k.jadwal)) }));
  return (
    <section className="min-h-[60svh] bg-kabut py-8 lg:py-14">
      <div className={cx(wadah)}>
        <p className="skrip text-[26px] leading-8 text-emas-700">Disimpan untuk nanti</p>
        <h1 className="text-[28px] font-extrabold leading-9 tracking-[-0.01em] text-navy-900 lg:text-[40px] lg:leading-[48px]">Trip favorit</h1>
        <p className="mt-1 max-w-xl text-[15px] leading-6 text-redup">Ketuk ikon hati di kartu trip untuk menyimpannya di sini. Daftar ini tersimpan di perangkatmu saja.</p>
        <DaftarFavorit butir={butir} />
      </div>
    </section>
  );
}
