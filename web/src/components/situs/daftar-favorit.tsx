"use client";

import Link from "next/link";

import type { Keberangkatan, Trip } from "@/lib/tipe";
import { useFavorit } from "./favorit";
import { Ikon } from "./ikon";
import { KartuFoto } from "./kartu-trip";

export function DaftarFavorit({ butir }: { butir: { trip: Trip; jadwal: Keberangkatan | null }[] }) {
  const { daftar, siap } = useFavorit();
  if (!siap) return <div className="mt-8 h-40" aria-busy="true" />;
  const pilih = daftar.map((slug) => butir.find((b) => b.trip.slug === slug)).filter((b): b is (typeof butir)[number] => Boolean(b));
  if (!pilih.length)
    return (
      <div className="mt-8 flex flex-col items-center rounded-[26px] bg-white px-6 py-12 text-center shadow-kartu ring-1 ring-black/5">
        <span className="grid size-16 place-items-center rounded-full bg-toska-100 text-toska-700">
          <Ikon nama="heart" ukuran={28} />
        </span>
        <p className="mt-4 text-lg font-extrabold text-navy-900">Belum ada trip favorit</p>
        <p className="mt-1 max-w-sm text-[15px] text-redup">Lihat jadwal open trip, lalu ketuk ikon hati pada trip yang ingin kamu simpan.</p>
        <Link href="/open-trip" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-toska-600 px-6 text-[15px] font-bold text-white hover:bg-toska-700">
          Lihat jadwal open trip
          <Ikon nama="arrow" ukuran={18} />
        </Link>
      </div>
    );
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
      {pilih.map(({ trip, jadwal }) => (
        <li key={trip.id}>
          <KartuFoto trip={trip} jadwal={jadwal} tingkat="h2" />
        </li>
      ))}
    </ul>
  );
}
