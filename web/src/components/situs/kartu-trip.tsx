import Link from "next/link";

import { durasiPendek, rentangTanggal, rupiah } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";
import { TombolFavorit } from "./favorit";
import { Foto } from "./foto";
import { cx, lencana, tombol, tombolKecil } from "./gaya";
import { Ikon } from "./ikon";
import { ikonTopik } from "./ikon-topik";
import { IsiKotakTanggal, kotakTanggal, labelKotak } from "./kotak-tanggal";
import { berikutnya, bisaDipesan, durasiLencana, hargaDari, keadaanJadwal, rentangJam, satuHari, teksJoin, termasukUtama } from "./util-trip";

export const namaPendek = (nama: string) => nama.replace(/^(Open|Private) Trip /i, "");

const judulKecil = "text-[12px] font-bold uppercase leading-4 tracking-[.08em] text-redup";
const diAtasTautan = "relative z-[2]";

/** Lencana jenis di pojok foto: matahari untuk One Day Trip, bulan untuk trip bermalam. */
function LencanaJenis({ trip }: { trip: Trip }) {
  const sehari = satuHari(trip);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[12.5px] font-bold text-navy-900 shadow-kecil">
      <Ikon nama={sehari ? "sun" : "moon"} ukuran={14} className={sehari ? "text-emas-500" : "text-toska-600"} />
      {sehari ? "One Day Trip" : durasiLencana(trip)}
    </span>
  );
}

/** Foto kartu dengan lencana jenis dan tombol favorit di atasnya. */
function FotoKartu({ trip, demo, className }: { trip: Trip; demo: boolean; className?: string }) {
  return (
    <div className={cx("relative overflow-hidden bg-navy-900", className)}>
      <Foto src={trip.foto} posisi={trip.fotoPosisi} bingkai="tanpa" rasio="auto" demo={demo} className="absolute! inset-0 transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <LencanaJenis trip={trip} />
          {trip.lencana && <span className="rounded-full bg-navy-900/80 px-3 py-1 text-[12.5px] font-bold text-white backdrop-blur">{trip.lencana}</span>}
        </div>
        <TombolFavorit slug={trip.slug} nama={trip.nama} />
      </div>
    </div>
  );
}

function Harga({ trip, jadwal, besar = false }: { trip: Trip; jadwal: Keberangkatan | null; besar?: boolean }) {
  return (
    <p className="text-[13px] leading-5 text-redup">
      Mulai
      <span className="block whitespace-nowrap">
        <span className={cx("angka font-extrabold text-toska-700", besar ? "text-[26px] leading-8" : "text-[22px] leading-7")}>{rupiah(hargaDari(trip, jadwal))}</span>
        <span className="text-[13px]"> /orang</span>
      </span>
    </p>
  );
}

/**
 * Kartu One Day Trip, lebar penuh. Isinya mengikuti kartu paket open trip di
 * DAMPIER: rute hari itu, butir "termasuk" dengan ikon sesuai isinya, peserta minimal, dan
 * kotak tanggal dengan jumlah yang sudah join. `tampil` adalah jadwal yang
 * lolos saringan bulan.
 */
export function KartuOneDay({ trip, tampil, demo, tingkat = "h3" }: { trip: Trip; tampil: Keberangkatan[]; demo: boolean; tingkat?: "h2" | "h3" }) {
  const H = tingkat;
  const dekat = berikutnya(tampil);
  const href = `/open-trip/${trip.slug}`;
  const kotak = tampil.slice(0, 5);
  const sisa = tampil.length - kotak.length;
  const jam = rentangJam(trip);
  return (
    <article className="group relative isolate overflow-hidden rounded-[28px] bg-white shadow-kartu ring-1 ring-black/5 transition-shadow duration-200 hover:shadow-melayang lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <FotoKartu trip={trip} demo={demo} className="aspect-[16/10] lg:aspect-auto lg:min-h-full" />
      <div className="flex min-w-0 flex-col p-5 sm:p-7">
        <H className="text-[23px] font-extrabold leading-7 text-navy-900 sm:text-[27px] sm:leading-8">
          <Link href={dekat ? `${href}?jadwal=${dekat.id}` : href} className="bentang focus-visible:outline-none">
            {namaPendek(trip.nama)}
          </Link>
        </H>
        <p className="mt-2 text-[15px] leading-6 text-redup">{trip.ringkas}</p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px] leading-5 text-tinta">
          {jam && (
            <li className="flex items-center gap-1.5">
              <Ikon nama="clock" ukuran={16} className="text-toska-600" />
              <span className="angka">{jam} WIT</span>
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <Ikon nama="pin" ukuran={16} className="text-toska-600" />
            {trip.tempatKumpul || trip.titikKumpul}
          </li>
          <li className="flex items-center gap-1.5">
            <Ikon nama="users" ukuran={16} className="text-toska-600" />
            {trip.minimal > 1 ? `Min. ${trip.minimal}, maks. ${trip.kuota} orang` : `Maks. ${trip.kuota} orang`}
          </li>
        </ul>

        {trip.itinerary.length > 0 && (
          <div className="mt-5">
            <p className={judulKecil}>Rute hari itu</p>
            <ol className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-2">
              {trip.itinerary.map((h, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  {i > 0 && <Ikon nama="arrow" ukuran={14} className="text-garis-kuat/70" />}
                  <span className="rounded-full bg-toska-100 px-3 py-1 text-[13px] font-semibold leading-5 text-toska-800">{h.judul}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {trip.termasuk.length > 0 && (
          <div className="mt-5">
            <p className={judulKecil}>Sudah termasuk</p>
            <ul className="mt-2 grid gap-x-5 gap-y-1.5 text-[14px] leading-5 text-tinta sm:grid-cols-2">
              {trip.termasuk.map((x) => (
                <li key={x} className="flex gap-2">
                  <Ikon nama={ikonTopik(x)} ukuran={16} className="mt-0.5 text-toska-600" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 rounded-2xl bg-kabut p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className={judulKecil}>Keberangkatan terdekat</p>
            {trip.minimal > 1 && kotak.length > 0 && <p className="text-[12.5px] leading-4 text-redup">Angka: yang sudah join dari minimal {trip.minimal}</p>}
          </div>
          {kotak.length ? (
            <ul className={cx(diAtasTautan, "gulir-x mt-2.5 flex gap-2 overflow-x-auto pb-0.5")}>
              {kotak.map((k) => {
                const keadaan = keadaanJadwal(trip.minimal, k);
                return (
                  <li key={k.id} className="shrink-0">
                    <Link
                      href={`${href}?jadwal=${k.id}`}
                      aria-label={labelKotak(k.mulai, keadaan, trip.minimal, k.terisi)}
                      className={cx(kotakTanggal, "w-[66px] border-garis bg-white hover:border-toska-600", !bisaDipesan(k) && "opacity-60")}
                    >
                      <IsiKotakTanggal iso={k.mulai} keadaan={keadaan} />
                    </Link>
                  </li>
                );
              })}
              {sisa > 0 && (
                <li className="shrink-0">
                  <Link href={`${href}#pesan`} className={cx(kotakTanggal, "h-full w-[66px] content-center border-dashed border-garis-kuat/50 bg-transparent text-toska-700 hover:border-toska-600")}>
                    <span className="angka text-[18px] font-extrabold leading-6">+{sisa}</span>
                    <span className="text-[11.5px] font-semibold leading-4">tanggal</span>
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <p className="mt-2 text-[14px] text-redup">Jadwal berikutnya segera diumumkan.</p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-5">
          <Harga trip={trip} jadwal={dekat} besar />
          <span className={cx(tombol.utama, "max-sm:w-full group-hover:bg-toska-700")} aria-hidden="true">
            Lihat detail &amp; pesan
            <Ikon nama="arrow" ukuran={18} />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Paling banyak hari yang ditulis di kartu bermalam; sisanya diringkas. */
const HARI_TAMPIL = 4;

/**
 * Kartu open trip bermalam, satu baris penuh: foto, rute hari demi hari,
 * butir "termasuk" yang paling membedakan, lalu keberangkatan terdekat dan
 * harganya di sisi kanan supaya antartrip mudah dibandingkan.
 */
export function KartuBermalam({ trip, tampil, demo, tingkat = "h3" }: { trip: Trip; tampil: Keberangkatan[]; demo: boolean; tingkat?: "h2" | "h3" }) {
  const H = tingkat;
  const dekat = berikutnya(tampil);
  const keadaan = dekat ? keadaanJadwal(trip.minimal, dekat) : null;
  const href = `/open-trip/${trip.slug}${dekat ? `?jadwal=${dekat.id}` : ""}`;
  const hari = trip.itinerary.slice(0, HARI_TAMPIL);
  const utama = termasukUtama(trip.termasuk, 3);
  const lain = tampil.filter((k) => k.id !== dekat?.id && bisaDipesan(k)).length;
  return (
    <article className="group relative isolate overflow-hidden rounded-[26px] bg-white shadow-kartu ring-1 ring-black/5 transition-shadow duration-200 hover:shadow-melayang md:grid md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)_256px]">
      <FotoKartu trip={trip} demo={demo} className="aspect-[16/9] md:row-span-2 md:aspect-auto lg:row-span-1" />
      <div className="min-w-0 p-5 lg:py-6">
        <H className="text-[20px] font-extrabold leading-7 text-navy-900">
          <Link href={href} className="bentang focus-visible:outline-none">
            {namaPendek(trip.nama)}
          </Link>
        </H>
        <p className="mt-1.5 text-[14.5px] leading-6 text-redup">{trip.ringkas}</p>
        {hari.length > 0 && (
          <ol className="mt-3.5 grid gap-1.5">
            {hari.map((h, i) => (
              <li key={i} className="flex gap-2.5 text-[14px] leading-6 text-tinta">
                <span className="angka mt-0.5 grid h-5 w-8 shrink-0 place-items-center rounded-md bg-navy-700 text-[11px] font-bold leading-none text-white">H{i + 1}</span>
                <span className="min-w-0">{h.judul}</span>
              </li>
            ))}
            {trip.itinerary.length > hari.length && <li className="pl-[42px] text-[13px] text-redup">+{trip.itinerary.length - hari.length} hari lagi</li>}
          </ol>
        )}
        {utama.length > 0 && (
          <ul className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] leading-5 text-tinta">
            {utama.map((x) => (
              <li key={x} className="flex gap-1.5">
                <Ikon nama={ikonTopik(x)} ukuran={15} className="mt-0.5 text-toska-600" />
                {x}
              </li>
            ))}
            {trip.termasuk.length > utama.length && <li className="text-redup">+{trip.termasuk.length - utama.length} lainnya</li>}
          </ul>
        )}
      </div>
      <div className="flex flex-col gap-4 border-t border-garis p-5 sm:flex-row sm:items-end sm:justify-between md:col-start-2 lg:col-start-3 lg:flex-col lg:items-stretch lg:justify-start lg:border-l lg:border-t-0 lg:py-6">
        <div className="min-w-0">
          <p className={judulKecil}>Berangkat terdekat</p>
          {dekat && keadaan ? (
            <>
              <p className="angka mt-1.5 text-[16px] font-extrabold leading-6 text-navy-900">{rentangTanggal(dekat.mulai, dekat.selesai)}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={lencana(keadaan.nada)}>
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  {keadaan.label}
                </span>
                {trip.minimal > 1 && dekat.terisi > 0 && <span className="text-[13px] text-redup">{teksJoin(dekat.terisi)}</span>}
              </p>
              {lain > 0 && <p className="mt-1.5 text-[13px] text-redup">+{lain} tanggal lain</p>}
            </>
          ) : (
            <p className="mt-1.5 text-[14px] text-redup">Jadwal berikutnya segera diumumkan</p>
          )}
        </div>
        <div className="flex items-end justify-between gap-3 sm:shrink-0 sm:gap-5 lg:mt-auto lg:flex-col lg:items-stretch lg:gap-3">
          <Harga trip={trip} jadwal={dekat} />
          <span className={cx(tombolKecil.utama, "shrink-0 group-hover:bg-toska-700")} aria-hidden="true">
            Lihat trip
            <Ikon nama="arrow" ukuran={17} />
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
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-white/80">
          <span className="inline-flex items-center gap-1">
            <Ikon nama={satuHari(trip) ? "sun" : "moon"} ukuran={14} />
            {durasiPendek(trip.hari, trip.malam)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Ikon nama="pin" ukuran={14} />
            dari {trip.titikKumpul}
          </span>
        </p>
        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-1">
          <span className="angka whitespace-nowrap text-[17px] font-extrabold text-toska-300 lg:text-[19px]">{rupiah(hargaDari(trip, jadwal))}</span>
          <span className="text-[12px] text-white/75">/orang</span>
        </p>
      </div>
    </article>
  );
}
