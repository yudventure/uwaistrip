import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Foto } from "@/components/situs/foto";
import { cx, lencana } from "@/components/situs/gaya";
import { Ikon } from "@/components/situs/ikon";
import { ikonTopik } from "@/components/situs/ikon-topik";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import {
  batasKuota,
  bisaDipesan,
  durasiLencana,
  hargaDari,
  jadwalTrip,
  keadaanJadwal,
  satuHari,
  teksJoin,
  termasukUtama,
} from "@/components/situs/util-trip";
import { Checkout } from "@/components/tautan/checkout";
import { dariSah, denganDari } from "@/components/tautan/sumber";
import {
  bagianTanggal,
  rentangHari,
  rentangTanggal,
  rupiah,
  tanggalPanjang,
} from "@/lib/format";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dari?: string | string[] }>;
};

async function cari(id: string) {
  const k = await muatKatalog();
  const j = k.jadwal.find((x) => x.id === id);
  const t = j ? k.trip.find((x) => x.id === j.tripId) : undefined;
  if (!j || !t || !jadwalTrip(t, k.jadwal).some((x) => x.id === j.id))
    return null;
  return { j, t, k };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const h = await cari(decodeURIComponent(id));
  if (!h) return { title: "Jadwal tidak tersedia" };
  const judul = `${h.t.nama} · ${rentangTanggal(h.j.mulai, h.j.selesai)}`;
  const isi = `${rupiah(hargaDari(h.t, h.j))}/orang. ${keadaanJadwal(h.t.minimal, h.j).label}. Pesan dan bayar DP langsung di sini.`;
  return {
    title: judul,
    description: isi,
    openGraph: {
      title: judul,
      description: isi,
      ...(h.t.foto ? { images: [h.t.foto] } : {}),
    },
  };
}

/** Pesan & bayar satu tanggal keberangkatan, tujuan dari tautan /jadwal (atau tautan satu tanggal di story). */
export default async function PesanJadwal({ params, searchParams }: Props) {
  const [{ id }, q, s] = await Promise.all([params, searchParams, muatSitus()]);
  const h = await cari(decodeURIComponent(id));
  if (!h) notFound();
  const { j, t, k } = h;
  const dari = dariSah(q.dari);
  const keadaan = keadaanJadwal(t.minimal, j);
  const bisa = bisaDipesan(j);
  const tempat = t.tempatKumpul || t.titikKumpul;
  const batas = batasKuota(t, j.mulai);
  const termasuk = termasukUtama(t.termasuk, t.termasuk.length);
  const lain = jadwalTrip(t, k.jadwal)
    .filter((x) => x.id !== j.id && bisaDipesan(x))
    .slice(0, 8);

  const ringkasan = (
    <article className="rounded-3xl bg-white p-4 shadow-kecil ring-1 ring-garis/70">
      <div className="flex gap-3.5">
        <Foto
          src={t.foto}
          posisi={t.fotoPosisi}
          alt=""
          bingkai="bulat"
          rasio="1 / 1"
          className="w-[88px] shrink-0 self-start"
        />
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-toska-700">
            <Ikon nama={satuHari(t) ? "sun" : "moon"} ukuran={14} />
            {durasiLencana(t)}
          </span>
          <h1 className="mt-0.5 text-[19px] font-extrabold leading-6 text-navy-900">
            {t.nama}
          </h1>
          <p className="angka mt-1 flex items-center gap-1.5 text-[14.5px] font-semibold leading-5 text-tinta">
            <Ikon nama="calendar" ukuran={16} className="text-toska-600" />
            {rentangHari(j.mulai, j.selesai)}
          </p>
        </div>
      </div>
      <ul className="mt-3.5 grid gap-2 border-t border-garis pt-3.5 text-[14px] leading-5 text-tinta">
        <li className="flex gap-2.5">
          <Ikon nama="pin" ukuran={17} className="mt-px text-toska-600" />
          <span>
            {t.jamKumpul ? `Kumpul ${t.jamKumpul} · ` : ""}
            {tempat}
          </span>
        </li>
        <li className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Ikon nama="users" ukuran={17} className="text-toska-600" />
          <span className={lencana(keadaan.nada)}>{keadaan.label}</span>
          {t.minimal > 1 && (
            <span className="text-[13px] text-redup">{teksJoin(j.terisi)}</span>
          )}
        </li>
      </ul>
      {t.minimal > 1 && keadaan.kode === "cari" && (
        <p className="mt-3 rounded-xl bg-kabut px-3.5 py-2.5 text-[13px] leading-5 text-redup">
          {batas
            ? `Berangkat kalau ${t.minimal} peserta terkumpul paling lambat ${tanggalPanjang(batas)}. Kalau tidak terpenuhi, keberangkatan dibatalkan dan pembayaranmu dikembalikan penuh.`
            : `Berangkat kalau ${t.minimal} peserta terkumpul.`}
        </p>
      )}
      {t.termasuk.length > 0 && (
        <details className="group mt-3.5 rounded-xl bg-kabut">
          <summary className="flex min-h-11 items-center justify-between gap-3 px-3.5 text-[14px] font-semibold text-navy-900">
            Sudah termasuk ({t.termasuk.length})
            <Ikon
              nama="chevron"
              ukuran={18}
              className="putar text-redup transition-transform"
            />
          </summary>
          <ul className="grid gap-1.5 px-3.5 pb-3 text-[13.5px] leading-5 text-tinta sm:grid-cols-2 sm:gap-x-3">
            {termasuk.map((x) => (
              <li key={x} className="flex gap-2">
                <Ikon
                  nama={ikonTopik(x)}
                  ukuran={16}
                  className="mt-0.5 text-toska-600"
                />
                <span className="min-w-0">{x}</span>
              </li>
            ))}
          </ul>
          <Link
            href={`/open-trip/${t.slug}?jadwal=${encodeURIComponent(j.id)}`}
            className="mx-3.5 mb-3 inline-flex text-[13.5px] font-semibold text-toska-700 underline underline-offset-4"
          >
            Rute dan detail lengkap
          </Link>
        </details>
      )}
    </article>
  );
  const tanggalLain = lain.length > 0 && (
    <nav aria-label="Tanggal lain untuk trip ini" className="mt-4">
      <p className="px-1 text-[13px] font-semibold text-redup">Tanggal lain</p>
      <ul className="gulir-x -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:gap-1.5 sm:px-0">
        {lain.map((x) => {
          const b = bagianTanggal(x.mulai);
          const kx = keadaanJadwal(t.minimal, x);
          return (
            <li key={x.id} className="shrink-0">
              <Link
                href={denganDari(`/jadwal/${encodeURIComponent(x.id)}`, dari)}
                aria-label={`${tanggalPanjang(x.mulai)}, ${kx.label}`}
                className="grid w-[64px] justify-items-center rounded-2xl border border-garis bg-white px-1 py-2 text-center transition-colors hover:border-toska-500"
              >
                <span className="text-[11px] font-bold uppercase leading-4 tracking-[.06em] text-redup">
                  {b.hari}
                </span>
                <span className="angka text-[20px] font-extrabold leading-6 text-navy-900">
                  {b.tgl}
                </span>
                <span className="text-[11.5px] font-semibold leading-4 text-redup">
                  {b.bulan}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-garis bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[600px] items-center gap-2 px-2.5">
          <Link
            href={denganDari("/jadwal", dari)}
            aria-label="Kembali ke semua jadwal"
            className="grid size-11 place-items-center rounded-full text-navy-900 transition-colors hover:bg-kabut"
          >
            <Ikon nama="back" ukuran={22} />
          </Link>
          <p className="text-[16px] font-bold text-navy-900">
            Pesan &amp; bayar
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[600px] px-5 pb-6 pt-4">
        {bisa ? (
          <Checkout
            ringkasan={ringkasan}
            tanggalLain={tanggalLain}
            jadwal={{
              id: j.id,
              mulai: j.mulai,
              selesai: j.selesai,
              harga: hargaDari(t, j),
              sisa: j.sisa,
            }}
            tripNama={t.nama}
            dpPersen={s.dpPersen}
            pelunasanHari={s.pelunasanHari}
            waNomor={s.waNomor}
            rekening={s.rekening}
            dari={dari}
          />
        ) : (
          <>
            {ringkasan}
            {tanggalLain}
            <div
              className={cx(
                "mt-5 rounded-3xl bg-white p-5 text-center shadow-kecil ring-1 ring-garis/70",
              )}
            >
              <p className="font-bold text-navy-900">
                {keadaan.kode === "penuh"
                  ? "Tanggal ini sudah penuh"
                  : "Tanggal ini sudah ditutup"}
              </p>
              <p className="mt-1 text-[14.5px] leading-6 text-redup">
                {lain.length
                  ? "Pilih tanggal lain di atas, atau lihat semua jadwal."
                  : "Lihat jadwal lain yang masih tersedia."}
              </p>
              <Link
                href={denganDari("/jadwal", dari)}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-toska-600 px-5 text-[15px] font-semibold text-white hover:bg-toska-700"
              >
                Semua jadwal
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
