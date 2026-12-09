"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { kunciBulan, labelBulanPendek } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { cx } from "./gaya";
import { Ikon, type NamaIkon } from "./ikon";
import { KartuBermalam, KartuOneDay } from "./kartu-trip";
import { satuHari } from "./util-trip";

type Butir = { trip: Trip; jadwal: Keberangkatan[] };

const chip =
  "inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors aria-pressed:border-toska-600 aria-pressed:bg-toska-600 aria-pressed:text-white border-garis bg-white text-tinta hover:border-toska-600";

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

/** Kelompok yang ada di katalog tetapi tidak punya jadwal di bulan terpilih. */
function KelompokKosong({ nama, bulan, semua }: { nama: string; bulan: string; semua: () => void }) {
  return (
    <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-dashed border-garis-kuat/50 bg-kabut px-5 py-4 text-[15px] leading-6 text-redup">
      Belum ada {nama} yang berangkat {labelBulanPendek(bulan)}.
      <button type="button" onClick={semua} className="relative font-semibold text-navy-700 underline underline-offset-4 after:absolute after:-inset-2.5">
        Lihat semua bulan
      </button>
    </p>
  );
}

/**
 * Daftar open trip dalam dua kelompok: One Day Trip (pulang hari) dan trip
 * bermalam. Saringan bulan berlaku untuk keduanya, di browser tanpa memuat ulang.
 */
export function DaftarTrip({ butir, demo, bulanAwal }: { butir: Butir[]; demo: boolean; bulanAwal?: string }) {
  const semuaBulan = useMemo(() => [...new Set(butir.flatMap((b) => b.jadwal.map((k) => kunciBulan(k.mulai))))].sort(), [butir]);
  const [bulan, setBulan] = useState(bulanAwal && semuaBulan.includes(bulanAwal) ? bulanAwal : "");

  const hasil = butir.map((b) => ({ ...b, tampil: bulan ? b.jadwal.filter((k) => kunciBulan(k.mulai) === bulan) : b.jadwal })).filter((b) => !bulan || b.tampil.length > 0);
  const sehari = hasil.filter((b) => satuHari(b.trip));
  const bermalam = hasil.filter((b) => !satuHari(b.trip));
  // Kelompok tetap ditampilkan (dengan catatan) selama katalognya punya trip jenis itu,
  // supaya pintasan #one-day dan #bermalam di kepala halaman selalu punya tujuan.
  const adaSehari = butir.some((b) => satuHari(b.trip));
  const adaBermalam = butir.some((b) => !satuHari(b.trip));
  const semua = () => setBulan("");

  return (
    <>
      {semuaBulan.length > 1 && (
        <div className="flex min-w-0 items-center gap-3" role="group" aria-label="Saring menurut bulan berangkat">
          <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-redup max-sm:sr-only">
            <Ikon nama="calendar" ukuran={17} className="text-toska-600" />
            Berangkat
          </span>
          <div className="rel-bulan -mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
            <button type="button" className={chip} aria-pressed={bulan === ""} onClick={() => setBulan("")}>
              Semua bulan
            </button>
            {semuaBulan.map((b) => (
              <button key={b} type="button" className={chip} aria-pressed={bulan === b} onClick={() => setBulan(b)}>
                {labelBulanPendek(b)}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {hasil.length} open trip{bulan ? ` berangkat ${labelBulanPendek(bulan)}` : ""}
      </p>

      {adaSehari && hasil.length > 0 && (
        <section id="one-day" aria-labelledby="judul-one-day" className={cx("scroll-mt-28", semuaBulan.length > 1 ? "mt-8 sm:mt-10" : "")}>
          <KepalaKelompok id="judul-one-day" ikon="sun" judul="One Day Trip" sub="Berangkat pagi dari Sorong, kembali sore di hari yang sama." jumlah={sehari.length} />
          {sehari.length > 0 ? (
            <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6">
              {sehari.map((b) => (
                <li key={b.trip.id}>
                  <KartuOneDay trip={b.trip} tampil={b.tampil} demo={demo} />
                </li>
              ))}
            </ul>
          ) : (
            <KelompokKosong nama="One Day Trip" bulan={bulan} semua={semua} />
          )}
        </section>
      )}

      {adaBermalam && hasil.length > 0 && (
        <section id="bermalam" aria-labelledby="judul-bermalam" className={cx("scroll-mt-28", adaSehari || semuaBulan.length > 1 ? "mt-12 sm:mt-14" : "")}>
          <KepalaKelompok id="judul-bermalam" ikon="moon" judul="Open Trip Bermalam" sub="Lebih lama di Raja Ampat, menginap di resort atau homestay." jumlah={bermalam.length} />
          {bermalam.length > 0 ? (
            <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5">
              {bermalam.map((b) => (
                <li key={b.trip.id}>
                  <KartuBermalam trip={b.trip} tampil={b.tampil} demo={demo} />
                </li>
              ))}
            </ul>
          ) : (
            <KelompokKosong nama="trip bermalam" bulan={bulan} semua={semua} />
          )}
        </section>
      )}

      {hasil.length === 0 && (
        <div className="mt-8 rounded-[26px] border border-dashed border-garis-kuat/50 bg-kabut px-6 py-10 text-center">
          <p className="font-semibold text-navy-700">Belum ada open trip{bulan ? ` di ${labelBulanPendek(bulan)}` : ""}.</p>
          <p className="mx-auto mt-1 max-w-md text-[15px] text-redup">
            Coba bulan lain, atau{" "}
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
