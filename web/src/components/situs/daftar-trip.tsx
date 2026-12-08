"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { durasiPendek, kunciBulan, labelBulanPendek } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { cx } from "./gaya";
import { KartuTrip } from "./kartu-trip";
import { berikutnya, bisaDipesan } from "./util-trip";

type Butir = { trip: Trip; jadwal: Keberangkatan[] };

const chip =
  "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors aria-pressed:border-navy-700 aria-pressed:bg-navy-700 aria-pressed:text-white border-garis bg-white text-tinta hover:border-navy-700";

/** Daftar open trip dengan saringan bulan dan durasi (di browser, tanpa memuat ulang). */
export function DaftarTrip({ butir, demo, bulanAwal }: { butir: Butir[]; demo: boolean; bulanAwal?: string }) {
  const semuaBulan = useMemo(() => [...new Set(butir.flatMap((b) => b.jadwal.filter(bisaDipesan).map((k) => kunciBulan(k.mulai))))].sort(), [butir]);
  const semuaDurasi = useMemo(() => [...new Set(butir.map((b) => `${b.trip.hari}-${b.trip.malam}`))].sort(), [butir]);
  const [bulan, setBulan] = useState(bulanAwal && semuaBulan.includes(bulanAwal) ? bulanAwal : "");
  const [durasi, setDurasi] = useState("");

  const hasil = butir
    .filter((b) => !durasi || `${b.trip.hari}-${b.trip.malam}` === durasi)
    .map((b) => {
      const cocok = bulan ? b.jadwal.filter((k) => kunciBulan(k.mulai) === bulan && bisaDipesan(k)) : b.jadwal;
      return { ...b, cocok, tampil: bulan ? (cocok[0] ?? null) : berikutnya(b.jadwal) };
    })
    .filter((b) => !bulan || b.cocok.length > 0);

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-2xl border border-garis bg-white p-4 sm:p-5" role="group" aria-label="Saring open trip">
        {semuaBulan.length > 0 && (
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <span className="w-24 shrink-0 text-sm font-semibold text-redup">Bulan</span>
            <div className="gulir-x -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1">
              <button type="button" className={chip} aria-pressed={bulan === ""} onClick={() => setBulan("")}>
                Semua
              </button>
              {semuaBulan.map((b) => (
                <button key={b} type="button" className={cx(chip, "shrink-0")} aria-pressed={bulan === b} onClick={() => setBulan(b)}>
                  {labelBulanPendek(b)}
                </button>
              ))}
            </div>
          </div>
        )}
        {semuaDurasi.length > 1 && (
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <span className="w-24 shrink-0 text-sm font-semibold text-redup">Durasi</span>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={chip} aria-pressed={durasi === ""} onClick={() => setDurasi("")}>
                Semua
              </button>
              {semuaDurasi.map((d) => {
                const [h, m] = d.split("-").map(Number);
                return (
                  <button key={d} type="button" className={chip} aria-pressed={durasi === d} onClick={() => setDurasi(d)}>
                    {durasiPendek(h, m)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-sm text-redup" aria-live="polite">
        {hasil.length} trip{bulan ? ` berangkat ${labelBulanPendek(bulan)}` : ""}
      </p>
      {hasil.length ? (
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hasil.map((b) => (
            <li key={b.trip.id} className="flex">
              <div className="flex w-full flex-col [&>article]:flex-1">
                <KartuTrip trip={b.trip} jadwal={b.tampil} demo={demo} tingkat="h2" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-garis-kuat/50 bg-gading px-6 py-10 text-center">
          <p className="font-semibold text-navy-700">Belum ada open trip yang cocok.</p>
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
