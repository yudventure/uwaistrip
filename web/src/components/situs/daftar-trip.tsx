"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { durasiPendek, kunciBulan, labelBulanPendek } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { cx } from "./gaya";
import { Ikon } from "./ikon";
import { KartuTrip } from "./kartu-trip";
import { berikutnya, bisaDipesan } from "./util-trip";

type Butir = { trip: Trip; jadwal: Keberangkatan[] };

const chip =
  "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors aria-pressed:border-toska-600 aria-pressed:bg-toska-600 aria-pressed:text-white border-garis bg-white text-tinta hover:border-toska-600";

/** Huruf kecil tanpa tanda baca/diakritik, untuk pencarian sederhana. */
const rata = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const teksTrip = (t: Trip) => rata([t.nama, t.ringkas, t.titikKumpul, t.lencana, ...t.sorotan, ...t.itinerary.map((h) => `${h.judul} ${h.teks}`)].join(" "));

/** Daftar open trip dengan saringan bulan dan durasi (di browser, tanpa memuat ulang). */
export function DaftarTrip({ butir, demo, bulanAwal, cariAwal = "" }: { butir: Butir[]; demo: boolean; bulanAwal?: string; cariAwal?: string }) {
  const semuaBulan = useMemo(() => [...new Set(butir.flatMap((b) => b.jadwal.filter(bisaDipesan).map((k) => kunciBulan(k.mulai))))].sort(), [butir]);
  const semuaDurasi = useMemo(() => [...new Set(butir.map((b) => `${b.trip.hari}-${b.trip.malam}`))].sort(), [butir]);
  const [bulan, setBulan] = useState(bulanAwal && semuaBulan.includes(bulanAwal) ? bulanAwal : "");
  const [durasi, setDurasi] = useState("");
  const [cari, setCari] = useState(cariAwal.slice(0, 60));
  const indeks = useMemo(() => new Map(butir.map((b) => [b.trip.id, teksTrip(b.trip)])), [butir]);
  const kataCari = rata(cari).split(" ").filter(Boolean);

  const hasil = butir
    .filter((b) => !durasi || `${b.trip.hari}-${b.trip.malam}` === durasi)
    .filter((b) => kataCari.every((k) => indeks.get(b.trip.id)!.includes(k)))
    .map((b) => {
      const cocok = bulan ? b.jadwal.filter((k) => kunciBulan(k.mulai) === bulan && bisaDipesan(k)) : b.jadwal;
      return { ...b, cocok, tampil: bulan ? (cocok[0] ?? null) : berikutnya(b.jadwal) };
    })
    .filter((b) => !bulan || b.cocok.length > 0);

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-[26px] bg-white p-4 shadow-kartu ring-1 ring-black/5 sm:p-5" role="group" aria-label="Saring open trip">
        <div className="flex items-center gap-2 rounded-full bg-kabut py-1 pl-4 pr-1 ring-1 ring-garis/70 focus-within:ring-2 focus-within:ring-toska-500">
          <Ikon nama="search" ukuran={20} className="text-redup" />
          <label htmlFor="cari-trip" className="sr-only">
            Cari trip
          </label>
          <input
            id="cari-trip"
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari trip atau pulau, misalnya Wayag"
            className="min-h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-redup/80"
            maxLength={60}
            autoComplete="off"
          />
          {cari && (
            <button type="button" onClick={() => setCari("")} className="grid size-10 place-items-center rounded-full text-redup hover:bg-white" aria-label="Hapus pencarian">
              <Ikon nama="x" ukuran={18} />
            </button>
          )}
        </div>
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
        {kataCari.length ? ` untuk “${cari.trim()}”` : ""}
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
        <div className="mt-4 rounded-[26px] border border-dashed border-garis-kuat/50 bg-kabut px-6 py-10 text-center">
          <p className="font-semibold text-navy-700">Belum ada open trip yang cocok.</p>
          <p className="mx-auto mt-1 max-w-md text-[15px] text-redup">
            Coba kata atau bulan lain, atau{" "}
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
