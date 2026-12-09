import type { Metadata } from "next";

import { DaftarFavorit } from "@/components/situs/daftar-favorit";
import { wadah } from "@/components/situs/gaya";
import { muatKatalog } from "@/components/situs/muat";
import { FOTO_SPANDUK, Spanduk } from "@/components/situs/spanduk";
import { berikutnya, jadwalTrip } from "@/components/situs/util-trip";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Trip favorit", robots: { index: false } };

export default async function HalamanFavorit() {
  const k = await muatKatalog();
  const butir = k.trip.map((trip) => ({ trip, jadwal: berikutnya(jadwalTrip(trip, k.jadwal)) }));
  return (
    <>
      <Spanduk
        jejak={[{ label: "Favorit" }]}
        eyebrow="Disimpan untuk nanti"
        judul="Trip favorit"
        lead="Ketuk ikon hati di kartu trip untuk menyimpannya di sini. Daftar ini tersimpan di perangkatmu saja."
        tepi="kabut"
        {...FOTO_SPANDUK.favorit}
      />
      <section className="min-h-[40svh] bg-kabut pb-10 pt-2 lg:pb-14">
        <div className={wadah}>
          <DaftarFavorit butir={butir} />
        </div>
      </section>
    </>
  );
}
