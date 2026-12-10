import type { Metadata } from "next";
import Link from "next/link";

import { cx, tombol } from "@/components/situs/gaya";
import { IkonWa } from "@/components/situs/ikon";
import { LogoEmblem } from "@/components/situs/logo";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import {
  bisaDipesan,
  hargaDari,
  jadwalTrip,
  keadaanJadwal,
  satuHari,
} from "@/components/situs/util-trip";
import { atributLuar, tautanWa } from "@/components/situs/wa";
import {
  DaftarJadwal,
  type ButirJadwal,
} from "@/components/tautan/daftar-jadwal";
import { dariSah, denganDari } from "@/components/tautan/sumber";
import { bagianTanggal, kunciBulan } from "@/lib/format";

export const metadata: Metadata = {
  title: "Jadwal Open Trip",
  description:
    "Jadwal open trip Raja Ampat bersama Uwais. Pilih tanggal, isi data, lalu bayar DP untuk mengamankan kursi.",
  openGraph: {
    title: "Jadwal Open Trip Raja Ampat",
    description:
      "Pilih tanggal, isi data, lalu bayar DP untuk mengamankan kursi.",
  },
};

type Props = { searchParams: Promise<{ dari?: string | string[] }> };

/**
 * Tautan untuk bio media sosial: semua jadwal open trip, urut tanggal, tanpa menu dan
 * isi lain situs. Ketuk satu tanggal untuk langsung ke halaman pesan & bayar.
 */
export default async function JadwalTautan({ searchParams }: Props) {
  const [q, s, k] = await Promise.all([
    searchParams,
    muatSitus(),
    muatKatalog(),
  ]);
  const dari = dariSah(q.dari);
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya jadwal open trip.");

  const butir: ButirJadwal[] = k.trip
    .flatMap((t) =>
      jadwalTrip(t, k.jadwal)
        .filter((j) => j.status === "buka" || j.status === "tutup")
        .map((j) => {
          const sehari = satuHari(t);
          const akhir = bagianTanggal(j.selesai);
          return {
            id: j.id,
            href: denganDari(`/jadwal/${encodeURIComponent(j.id)}`, dari),
            bulan: kunciBulan(j.mulai),
            mulai: j.mulai,
            urutan: t.urutan,
            rinci: sehari
              ? [
                  `1 hari`,
                  t.jamKumpul ? `kumpul ${t.jamKumpul}` : "",
                  `dari ${t.titikKumpul}`,
                ]
                  .filter(Boolean)
                  .join(" · ")
              : `${t.hari} hari ${t.malam} malam · s.d. ${akhir.hari}, ${akhir.tgl} ${akhir.bulan}`,
            nama: t.nama,
            sehari,
            harga: hargaDari(t, j),
            keadaan: keadaanJadwal(t.minimal, j),
            bisa: bisaDipesan(j),
          };
        }),
    )
    .sort((a, b) => a.mulai.localeCompare(b.mulai) || a.urutan - b.urutan)
    .map(({ urutan: _u, ...b }) => b);

  return (
    <>
      <header className="relative isolate overflow-hidden bg-navy-900 text-white">
        <img
          src="/foto/piaynemo-panorama.jpg"
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_60%]"
        />
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(6_31_61/0.82)_0%,rgb(6_31_61/0.9)_60%,rgb(6_31_61/0.96)_100%)]" />
        <div className="mx-auto w-full max-w-[600px] px-5 pb-14 pt-5">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5"
              aria-label="Uwais Raja Ampat Trip, situs lengkap"
            >
              <LogoEmblem varian="gelap" className="h-11 w-auto" prioritas />
              <span className="text-[13px] font-semibold leading-4 text-di-navy">
                Uwais
                <span className="block">Raja Ampat Trip</span>
              </span>
            </Link>
            <a
              href={wa.href}
              {...atributLuar(wa.luar)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-[14px] font-semibold ring-1 ring-white/25 transition-colors hover:bg-white/20"
            >
              <IkonWa ukuran={18} />
              Tanya
            </a>
          </div>
          <h1 className="judul-display mt-7 text-[32px] leading-9">
            Jadwal Open Trip
          </h1>
          <p className="mt-2 max-w-[440px] text-[15px] leading-6 text-di-navy">
            Pilih tanggal, isi data, lalu bayar DP {s.dpPersen}% untuk
            mengamankan kursimu.
          </p>
        </div>
        <svg
          className="absolute inset-x-0 -bottom-px h-7 w-full text-kabut"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 34 C 200 10, 420 8, 660 28 C 860 44, 1040 50, 1210 36 C 1310 28, 1390 26, 1440 28 L1440 60 L0 60 Z"
            fill="currentColor"
            opacity="0.32"
          />
          <path
            d="M0 46 C 240 22, 480 24, 720 42 C 900 55, 1080 58, 1250 48 C 1340 43, 1400 41, 1440 41 L1440 60 L0 60 Z"
            fill="currentColor"
          />
        </svg>
      </header>

      <div className="mx-auto w-full max-w-[600px] px-5 pb-10 pt-4">
        {butir.length ? (
          <DaftarJadwal butir={butir} />
        ) : (
          <div className="rounded-2xl bg-white p-6 text-center shadow-kecil ring-1 ring-garis/70">
            <p className="font-bold text-navy-900">
              Jadwal berikutnya segera diumumkan
            </p>
            <p className="mt-1 text-[15px] leading-6 text-redup">
              Tanyakan tanggal yang kamu incar lewat WhatsApp.
            </p>
            <a
              href={wa.href}
              {...atributLuar(wa.luar)}
              className={cx(tombol.wa, "mt-4")}
            >
              <IkonWa ukuran={20} />
              Chat WhatsApp
            </a>
          </div>
        )}

        <p className="mt-8 text-center text-[14px] leading-6 text-redup">
          Mau tanggal dan rute sendiri?{" "}
          <Link
            href="/private-trip"
            className="font-semibold text-toska-700 underline underline-offset-4"
          >
            Private trip
          </Link>
        </p>
        <p className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-redup">
          <Link href="/" className="hover:text-navy-900 hover:underline">
            uwaistrip.com
          </Link>
          <Link
            href="/kebijakan-refund-reschedule"
            className="hover:text-navy-900 hover:underline"
          >
            Kebijakan refund
          </Link>
        </p>
      </div>
    </>
  );
}
