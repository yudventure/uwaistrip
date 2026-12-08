import Link from "next/link";

import { durasiPendek, keadaanKursi, rentangTanggal, rupiah } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { TombolFavorit } from "./favorit";
import { Foto } from "./foto";
import { cx, lencana } from "./gaya";
import { Ikon } from "./ikon";
import { hargaDari } from "./util-trip";

export const namaPendek = (nama: string) => nama.replace(/^(Open|Private) Trip /i, "");

/** Kartu open trip untuk daftar (foto, info singkat, jadwal terdekat, harga). */
export function KartuTrip({ trip, jadwal, demo, tingkat = "h3" }: { trip: Trip; jadwal: Keberangkatan | null; demo: boolean; tingkat?: "h2" | "h3" }) {
  const H = tingkat;
  const kursi = jadwal ? (jadwal.status === "tutup" ? { nada: "penuh" as const, label: "Ditutup" } : keadaanKursi(jadwal.sisa, jadwal.kuota)) : null;
  const href = `/open-trip/${trip.slug}${jadwal ? `?jadwal=${jadwal.id}` : ""}`;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[26px] bg-white shadow-kartu ring-1 ring-black/5 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-melayang">
      <div className="relative">
        <Foto src={trip.foto} posisi={trip.fotoPosisi} bingkai="tanpa" rasio="4 / 3" demo={demo} />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-bold text-toska-700 backdrop-blur">Open Trip</span>
            {trip.lencana && <span className="rounded-full bg-navy-900/75 px-2.5 py-1 text-[12px] font-bold text-white backdrop-blur">{trip.lencana}</span>}
          </div>
          <TombolFavorit slug={trip.slug} nama={trip.nama} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-[19px] font-extrabold leading-6 text-navy-900">
          <Link href={href} className="bentang focus-visible:outline-none">
            {namaPendek(trip.nama)}
          </Link>
        </H>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-redup">
          <li className="flex items-center gap-1.5">
            <Ikon nama="clock" ukuran={16} className="text-toska-600" />
            {durasiPendek(trip.hari, trip.malam)}
          </li>
          <li className="flex items-center gap-1.5">
            <Ikon nama="pin" ukuran={16} className="text-toska-600" />
            {trip.titikKumpul}
          </li>
          <li className="flex items-center gap-1.5">
            <Ikon nama="users" ukuran={16} className="text-toska-600" />
            Maks. {trip.kuota}
          </li>
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-kabut px-3.5 py-2.5 text-sm">
          {jadwal ? (
            <>
              <span className="flex items-center gap-1.5">
                <Ikon nama="calendar" ukuran={16} className="text-toska-600" />
                <strong className="angka font-semibold text-tinta">{rentangTanggal(jadwal.mulai, jadwal.selesai)}</strong>
              </span>
              {kursi && (
                <span className={lencana(kursi.nada)}>
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  {kursi.label}
                </span>
              )}
            </>
          ) : (
            <span className="text-redup">Jadwal berikutnya segera diumumkan</span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="text-sm text-redup">
            Mulai
            <span className="block whitespace-nowrap">
              <span className="angka text-[22px] font-extrabold leading-7 text-toska-700">{rupiah(hargaDari(trip, jadwal))}</span>
              <span> /orang</span>
            </span>
          </p>
          <span className={cx("grid size-11 shrink-0 place-items-center rounded-full bg-toska-600 text-white transition-colors group-hover:bg-navy-900")} aria-hidden="true">
            <Ikon nama="arrow" ukuran={20} />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Kartu foto tinggi ala aplikasi (rel "Trip populer" dan halaman favorit). */
export function KartuFoto({ trip, jadwal, tingkat = "h3" }: { trip: Trip; jadwal: Keberangkatan | null; tingkat?: "h2" | "h3" }) {
  const H = tingkat;
  const href = `/open-trip/${trip.slug}${jadwal ? `?jadwal=${jadwal.id}` : ""}`;
  return (
    <article className="group relative isolate aspect-[3/4] overflow-hidden rounded-[26px] bg-navy-900 shadow-kartu lg:aspect-[4/5]">
      {trip.foto ? (
        <Foto src={trip.foto} posisi={trip.fotoPosisi} bingkai="tanpa" rasio="auto" className="absolute! inset-0 transition-transform duration-500 group-hover:scale-105" />
      ) : (
        /* Belum ada foto: bidang gradasi laut dengan ikon, bukan potongan ilustrasi. */
        <div className="absolute inset-0 bg-linear-to-br from-toska-500 via-toska-700 to-navy-900" aria-hidden="true">
          <Ikon nama="wave" ukuran={180} className="absolute -right-8 top-10 text-white/10" />
          <Ikon nama="ship" ukuran={72} className="absolute left-5 top-16 text-white/25" />
        </div>
      )}
      <div className="absolute inset-0 bg-linear-to-t from-navy-900/95 via-navy-900/35 via-50% to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        {trip.lencana ? <span className="rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-bold text-toska-700">{trip.lencana}</span> : <span />}
        <TombolFavorit slug={trip.slug} nama={trip.nama} />
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4 text-white lg:p-5">
        <H className="text-[18px] font-extrabold leading-6 lg:text-[20px]">
          <Link href={href} className="bentang focus-visible:outline-none">
            {namaPendek(trip.nama)}
          </Link>
        </H>
        <p className="mt-1 flex items-center gap-1 text-[13px] text-white/80">
          <Ikon nama="pin" ukuran={14} />
          {durasiPendek(trip.hari, trip.malam)} · dari {trip.titikKumpul}
        </p>
        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-1">
          <span className="angka whitespace-nowrap text-[17px] font-extrabold text-toska-300 lg:text-[19px]">{rupiah(hargaDari(trip, jadwal))}</span>
          <span className="text-[12px] text-white/75">/orang</span>
        </p>
      </div>
    </article>
  );
}
