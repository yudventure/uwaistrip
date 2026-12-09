import type { Metadata } from "next";
import Link from "next/link";

import { DaftarTrip } from "@/components/situs/daftar-trip";
import { cx, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, type NamaIkon } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { jadwalTrip, satuHari } from "@/components/situs/util-trip";
import { rupiah } from "@/lib/format";
import type { Trip } from "@/lib/tipe";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Open Trip Raja Ampat: One Day Trip dan Trip Bermalam",
  description: "Open trip Raja Ampat dari Sorong: One Day Trip pulang hari dan trip bermalam 2 sampai 5 hari. Lihat tanggal, jumlah yang sudah join, harga per orang, dan pesan lewat WhatsApp.",
};

/** Pintasan ke satu kelompok trip: jumlah pilihan dan harga termurahnya. */
function PintasJenis({ href, ikon, judul, sub, trip }: { href: string; ikon: NamaIkon; judul: string; sub: string; trip: Trip[] }) {
  if (!trip.length) return null;
  return (
    <a
      href={href}
      className="group flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-kecil ring-1 ring-garis transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-kartu hover:ring-toska-500 sm:gap-4 sm:p-4"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-toska-100 text-toska-700 sm:size-12">
        <Ikon nama={ikon} ukuran={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-extrabold leading-5 text-navy-900 sm:text-[17px]">{judul}</span>
        <span className="mt-0.5 block text-[13px] leading-5 text-redup">{sub}</span>
        <span className="angka mt-0.5 block text-[13.5px] font-semibold leading-5 text-toska-700">mulai {rupiah(Math.min(...trip.map((t) => t.harga)))}</span>
      </span>
      <Ikon nama="chevron" ukuran={20} className="text-redup transition-transform group-hover:translate-y-0.5 max-sm:hidden" />
    </a>
  );
}

export default async function HalamanOpenTrip({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const [s, k, q] = await Promise.all([muatSitus(), muatKatalog(), searchParams]);
  const butir = k.trip.map((trip) => ({ trip, jadwal: jadwalTrip(trip, k.jadwal) }));
  const sehari = k.trip.filter(satuHari);
  const bermalam = k.trip.filter((t) => !satuHari(t));
  const hariBermalam = bermalam.map((t) => t.hari);
  const adaMinimal = k.trip.some((t) => t.minimal > 1);
  const langkah = [
    { ikon: "calendar" as const, judul: "Pilih trip dan tanggal", teks: "Di tiap tanggal terlihat berapa orang yang sudah join dan berapa kursi yang tersisa." },
    { ikon: "wallet" as const, judul: `Amankan kursi dengan DP ${s.dpPersen}%`, teks: "Kirim pesanan lewat WhatsApp. Admin membalas dengan rincian dan nomor rekening." },
    {
      ikon: "ship" as const,
      judul: "Berangkat bareng rombongan",
      teks: adaMinimal
        ? "Trip dengan peserta minimal berangkat setelah kuotanya terpenuhi. Kalau sampai batasnya tidak terpenuhi, pembayaranmu dikembalikan penuh."
        : "Kumpul di titik kumpul pada jam yang tertulis di halaman trip, lalu berangkat bersama.",
    },
  ];
  return (
    <>
      <section className="border-b border-garis bg-kabut">
        <div className={cx(wadah, "py-9 sm:py-12")}>
          <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
            <Link href="/" className="hover:text-navy-700 hover:underline">
              Beranda
            </Link>{" "}
            / <span className="text-tinta">Open Trip</span>
          </nav>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-end lg:gap-12">
            <KepalaBagian
              tingkat="h1"
              eyebrow="Open Trip"
              judul="Open trip Raja Ampat dari Sorong"
              lead="Gabung rombongan di tanggal yang sudah ada, bayar per orang. Pilih pulang hari atau bermalam."
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <PintasJenis href="#one-day" ikon="sun" judul="One Day Trip" sub={`Pulang hari · ${sehari.length} pilihan`} trip={sehari} />
              <PintasJenis
                href="#bermalam"
                ikon="moon"
                judul="Trip Bermalam"
                sub={`${hariBermalam.length ? `${Math.min(...hariBermalam)} sampai ${Math.max(...hariBermalam)} hari` : "Menginap"} · ${bermalam.length} pilihan`}
                trip={bermalam}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-8 sm:py-10">
        <div className={wadah}>
          <DaftarTrip butir={butir} demo={s.demo} bulanAwal={q.bulan} />
        </div>
      </section>

      <section className="bg-white pb-12 sm:pb-14" aria-labelledby="judul-cara-open">
        <div className={wadah}>
          <div className="rounded-[26px] bg-kabut p-5 sm:p-8">
            <h2 id="judul-cara-open" className="text-xl font-bold text-navy-700">
              Cara kerja open trip
            </h2>
            <ol className="mt-5 grid gap-5 md:grid-cols-3 md:gap-6">
              {langkah.map((l, i) => (
                <li key={l.judul} className="flex gap-3.5">
                  <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-white text-toska-700 shadow-kecil ring-1 ring-garis">
                    <Ikon nama={l.ikon} ukuran={20} />
                    <span className="angka absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-navy-700 text-[11px] font-bold text-white">{i + 1}</span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold leading-6 text-navy-900">{l.judul}</h3>
                    <p className="mt-0.5 text-[14.5px] leading-6 text-redup">{l.teks}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/cara-pesan" className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-navy-700 underline underline-offset-4">
              Cara pesan dan pembayaran
              <Ikon nama="arrow" ukuran={16} />
            </Link>
          </div>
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
