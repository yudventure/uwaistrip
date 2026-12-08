import type { Metadata } from "next";
import Link from "next/link";

import { DaftarTrip } from "@/components/situs/daftar-trip";
import { cx, tombol, wadah } from "@/components/situs/gaya";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { jadwalTrip } from "@/components/situs/util-trip";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jadwal Open Trip Raja Ampat",
  description: "Jadwal open trip Raja Ampat dari Sorong: Wayag, Piaynemo, Selat Dampier, dan Misool. Lihat sisa kursi, harga per orang, dan pesan lewat WhatsApp.",
};

export default async function HalamanOpenTrip({ searchParams }: { searchParams: Promise<{ bulan?: string; q?: string }> }) {
  const [s, k, q] = await Promise.all([muatSitus(), muatKatalog(), searchParams]);
  const butir = k.trip.map((trip) => ({ trip, jadwal: jadwalTrip(trip, k.jadwal) }));
  return (
    <>
      <section className="border-b border-garis bg-kabut">
        <div className={cx(wadah, "py-12 sm:py-14")}>
          <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
            <Link href="/" className="hover:text-navy-700 hover:underline">
              Beranda
            </Link>{" "}
            / <span className="text-tinta">Open Trip</span>
          </nav>
          <KepalaBagian
            tingkat="h1"
            eyebrow="Open Trip"
            judul="Jadwal open trip Raja Ampat"
            lead={`Gabung rombongan di tanggal yang sudah pasti. Harga per orang, berangkat dari Sorong. Kursi aman setelah DP ${s.dpPersen}% diterima.`}
          />
        </div>
      </section>
      <section className="bg-white py-10 sm:py-12">
        <div className={wadah}>
          <DaftarTrip butir={butir} demo={s.demo} bulanAwal={q.bulan} cariAwal={typeof q.q === "string" ? q.q : ""} />
        </div>
      </section>
      <section className="bg-white pb-16">
        <div className={cx(wadah)}>
          <div className="flex flex-col items-start gap-5 rounded-2xl bg-toska-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-xl font-bold text-navy-700">Tanggalnya belum cocok?</h2>
              <p className="mt-1 text-[15px] text-redup">Private trip berangkat di tanggal pilihanmu, dengan kapal dan pemandu khusus rombonganmu.</p>
            </div>
            <Link href="/private-trip" className={cx(tombol.utama, "shrink-0")}>
              Rancang private trip
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
