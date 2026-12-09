"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { kunciBulan, labelBulan, labelBulanPendek } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { Pilih } from "../pilih";
import { cx } from "./gaya";
import { Ikon, type NamaIkon } from "./ikon";
import { KartuBermalam, KartuOneDay, namaPendek } from "./kartu-trip";
import { satuHari } from "./util-trip";

type Butir = { trip: Trip; jadwal: Keberangkatan[] };

function KepalaKelompok({ id, ikon, judul, sub, jumlah }: { id: string; ikon: NamaIkon; judul: string; sub: string; jumlah: number }) {
  return (
    <header className="flex items-start gap-3.5">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-toska-100 text-toska-700">
        <Ikon nama={ikon} ukuran={24} />
      </span>
      <div className="min-w-0">
        <h2 id={id} className="judul-display flex flex-wrap items-baseline gap-x-2.5 text-[24px] leading-8 text-navy-900 sm:text-[28px] sm:leading-9">
          {judul}
          <span className="font-sans text-[14px] font-semibold leading-5 tracking-normal text-redup">{jumlah} trip</span>
        </h2>
        <p className="mt-0.5 text-[15px] leading-6 text-redup">{sub}</p>
      </div>
    </header>
  );
}

/**
 * Satu kartu trip beserta pilihan bulannya sendiri. Bulan yang ditawarkan
 * (dropdown) hanya bulan yang memang punya jadwal trip itu; memilih satu bulan mengganti
 * kotak tanggal, harga, dan tujuan tautan kartu, di browser tanpa memuat ulang.
 */
function KartuBerbulan({ trip, jadwal, demo, bulanAwal }: Butir & { demo: boolean; bulanAwal?: string }) {
  const daftarBulan = useMemo(() => [...new Set(jadwal.map((k) => kunciBulan(k.mulai)))].sort(), [jadwal]);
  const [pilihan, setPilihan] = useState(bulanAwal ?? "");
  // Bulan yang sudah tidak punya jadwal (data berubah) dianggap "semua bulan".
  const bulan = daftarBulan.includes(pilihan) ? pilihan : "";
  const tampil = bulan ? jadwal.filter((k) => kunciBulan(k.mulai) === bulan) : jadwal;

  const jumlah = (n: number) => `${n} tanggal`;
  // "relative z-[2]": tombolnya harus di atas tautan yang membentang ke seluruh kartu.
  const pilihBulan = daftarBulan.length > 1 && (
    <>
      <Pilih
        nilai={bulan}
        ubah={setPilihan}
        aria-label={`Bulan berangkat ${namaPendek(trip.nama)}`}
        lebarMin={248}
        pilihan={[
          { nilai: "", label: "Semua bulan", ket: jumlah(jadwal.length), garis: true },
          ...daftarBulan.map((b) => ({ nilai: b, label: labelBulan(b), pendek: labelBulanPendek(b), ket: jumlah(jadwal.filter((k) => kunciBulan(k.mulai) === b).length) })),
        ]}
        className={cx(
          "relative z-[2] h-10 min-w-[9.25rem] rounded-full border bg-white pl-4 pr-3 text-[14px] font-semibold transition-[border-color,box-shadow] hover:border-toska-600 data-[buka]:border-toska-600 data-[buka]:ring-4 data-[buka]:ring-toska-500/15 lg:h-9",
          bulan ? "border-toska-600 text-toska-700" : "border-garis text-tinta",
        )}
      />
      <p className="sr-only" aria-live="polite">
        {bulan ? `${tampil.length} tanggal berangkat di ${labelBulan(bulan)}` : `${tampil.length} tanggal berangkat`}
      </p>
    </>
  );

  const Kartu = satuHari(trip) ? KartuOneDay : KartuBermalam;
  return <Kartu trip={trip} tampil={tampil} demo={demo} bulan={bulan} pilihBulan={pilihBulan} />;
}

/**
 * Daftar open trip dalam dua kelompok: One Day Trip (pulang hari) dan trip
 * bermalam. Pilihan bulan ada di tiap kartu, bukan satu saringan untuk semua.
 * `bulanAwal` (dari ?bulan=2027-01) langsung memilih bulan itu di kartu yang punya jadwalnya.
 */
export function DaftarTrip({ butir, demo, bulanAwal }: { butir: Butir[]; demo: boolean; bulanAwal?: string }) {
  const sehari = butir.filter((b) => satuHari(b.trip));
  const bermalam = butir.filter((b) => !satuHari(b.trip));

  return (
    <>
      {sehari.length > 0 && (
        <section id="one-day" aria-labelledby="judul-one-day" className="scroll-mt-28">
          <KepalaKelompok id="judul-one-day" ikon="sun" judul="One Day Trip" sub="Berangkat pagi dari Sorong, kembali sore di hari yang sama." jumlah={sehari.length} />
          <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6">
            {sehari.map((b) => (
              <li key={b.trip.id}>
                <KartuBerbulan trip={b.trip} jadwal={b.jadwal} demo={demo} bulanAwal={bulanAwal} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {bermalam.length > 0 && (
        <section id="bermalam" aria-labelledby="judul-bermalam" className={cx("scroll-mt-28", sehari.length > 0 && "mt-12 sm:mt-14")}>
          <KepalaKelompok id="judul-bermalam" ikon="moon" judul="Open Trip Bermalam" sub="Lebih lama di Raja Ampat, menginap di resort atau homestay." jumlah={bermalam.length} />
          <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5">
            {bermalam.map((b) => (
              <li key={b.trip.id}>
                <KartuBerbulan trip={b.trip} jadwal={b.jadwal} demo={demo} bulanAwal={bulanAwal} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {butir.length === 0 && (
        <div className="rounded-[26px] border border-dashed border-garis-kuat/50 bg-kabut px-6 py-10 text-center">
          <p className="font-semibold text-navy-700">Belum ada open trip yang dibuka.</p>
          <p className="mx-auto mt-1 max-w-md text-[15px] text-redup">
            Jadwal berikutnya segera diumumkan. Sementara itu,{" "}
            <Link href="/private-trip" className="font-semibold text-navy-700 underline underline-offset-4">
              rancang private trip
            </Link>{" "}
            dengan tanggal pilihanmu.
          </p>
        </div>
      )}
    </>
  );
}
