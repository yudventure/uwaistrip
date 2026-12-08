import Link from "next/link";

import { durasiPendek, keadaanKursi, rentangTanggal, rupiah } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { Foto } from "./foto";
import { cx, lencana, tombolKecil } from "./gaya";
import { Ikon } from "./ikon";
import { hargaDari } from "./util-trip";

export function KartuTrip({ trip, jadwal, demo, tingkat = "h3" }: { trip: Trip; jadwal: Keberangkatan | null; demo: boolean; tingkat?: "h2" | "h3" }) {
  const H = tingkat;
  const kursi = jadwal ? (jadwal.status === "tutup" ? { nada: "penuh" as const, label: "Ditutup" } : keadaanKursi(jadwal.sisa, jadwal.kuota)) : null;
  const href = `/open-trip/${trip.slug}${jadwal ? `?jadwal=${jadwal.id}` : ""}`;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-garis bg-white shadow-kecil transition-shadow hover:shadow-sedang">
      <div className="relative">
        <Foto src={trip.foto} posisi={trip.fotoPosisi} bingkai="tanpa" demo={demo} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={lencana("open")}>Open Trip</span>
          {trip.lencana && <span className={lencana("emas")}>{trip.lencana}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-[19px] font-bold leading-6 text-navy-700">
          <Link href={href} className="bentang focus-visible:outline-none">
            {trip.nama}
          </Link>
        </H>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-redup">
          <li className="flex items-center gap-1.5">
            <Ikon nama="clock" ukuran={16} className="text-laguna-600" />
            {durasiPendek(trip.hari, trip.malam)}
          </li>
          <li className="flex items-center gap-1.5">
            <Ikon nama="pin" ukuran={16} className="text-laguna-600" />
            {trip.titikKumpul}
          </li>
          <li className="flex items-center gap-1.5">
            <Ikon nama="users" ukuran={16} className="text-laguna-600" />
            Maks. {trip.kuota} orang
          </li>
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gading px-3.5 py-2.5 text-sm">
          {jadwal ? (
            <>
              <span>
                Berangkat <strong className="angka text-tinta">{rentangTanggal(jadwal.mulai, jadwal.selesai)}</strong>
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
          <div>
            <span className="block text-sm text-redup">Harga</span>
            <span className="whitespace-nowrap">
              <span className="angka text-[22px] font-extrabold leading-7 text-navy-700">{rupiah(hargaDari(trip, jadwal))}</span>
              <span className="text-sm text-redup"> /orang</span>
            </span>
          </div>
          <span className={cx(tombolKecil.utama, "relative z-0")} aria-hidden="true">
            Lihat trip
          </span>
        </div>
      </div>
    </article>
  );
}
