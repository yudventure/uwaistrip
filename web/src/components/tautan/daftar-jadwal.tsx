"use client";

import Link from "next/link";
import { useState } from "react";

import { bagianTanggal, labelBulan, rupiah } from "@/lib/format";
import { cx, lencana } from "../situs/gaya";
import { Ikon } from "../situs/ikon";
import type { KeadaanJadwal } from "../situs/util-trip";

export type ButirJadwal = {
  id: string;
  href: string;
  bulan: string;
  mulai: string;
  /** "1 hari · kumpul 07.00 di Sorong" atau "3 hari 2 malam · s.d. Min, 14 Mar". */
  rinci: string;
  nama: string;
  sehari: boolean;
  harga: number;
  keadaan: KeadaanJadwal;
  bisa: boolean;
};

type Jenis = "semua" | "sehari" | "bermalam";

/**
 * Daftar jadwal tautan media sosial: semua keberangkatan urut tanggal, dikelompokkan
 * per bulan. Satu ketukan membuka halaman pesan & bayar untuk tanggal itu.
 */
export function DaftarJadwal({ butir }: { butir: ButirJadwal[] }) {
  const [jenis, setJenis] = useState<Jenis>("semua");
  const nSehari = butir.filter((b) => b.sehari).length;
  const dua = nSehari > 0 && nSehari < butir.length;
  const tampil = butir.filter(
    (b) => jenis === "semua" || (jenis === "sehari") === b.sehari,
  );
  const bulan = [...new Set(tampil.map((b) => b.bulan))];

  const pilihan: { id: Jenis; label: string; n: number }[] = [
    { id: "semua", label: "Semua", n: butir.length },
    { id: "sehari", label: "One Day", n: nSehari },
    { id: "bermalam", label: "Bermalam", n: butir.length - nSehari },
  ];

  return (
    <>
      {dua && (
        <div
          role="tablist"
          aria-label="Jenis trip"
          className="mb-5 grid grid-cols-3 gap-1 rounded-full bg-white p-1 shadow-kecil ring-1 ring-garis/70"
        >
          {pilihan.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={jenis === p.id}
              onClick={() => setJenis(p.id)}
              className={cx(
                "min-h-10 rounded-full px-2 text-[14px] font-semibold transition-colors",
                jenis === p.id
                  ? "bg-toska-600 text-white"
                  : "text-redup hover:text-navy-900",
              )}
            >
              {p.label}
              <span
                className={cx(
                  "ml-1 text-[12.5px] font-medium",
                  jenis === p.id ? "text-white/75" : "text-redup/80",
                )}
              >
                {p.n}
              </span>
            </button>
          ))}
        </div>
      )}

      {bulan.map((b) => {
        const isi = tampil.filter((x) => x.bulan === b);
        return (
          <section
            key={b}
            aria-labelledby={`bulan-${b}`}
            className="mb-6 last:mb-0"
          >
            <h2
              id={`bulan-${b}`}
              className="sticky top-0 z-10 -mx-5 mb-2 flex items-baseline gap-2 bg-kabut/95 px-5 py-2 backdrop-blur"
            >
              <span className="text-[15px] font-bold text-navy-900">
                {labelBulan(b)}
              </span>
              <span className="text-[13px] text-redup">
                {isi.length} tanggal
              </span>
            </h2>
            <ul className="grid gap-2.5">
              {isi.map((x) => (
                <li key={x.id}>
                  <Baris x={x} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

function Baris({ x }: { x: ButirJadwal }) {
  const t = bagianTanggal(x.mulai);
  const isi = (
    <>
      <span
        className={cx(
          "grid w-[58px] shrink-0 justify-items-center rounded-xl py-2 text-center",
          x.bisa ? "bg-toska-100/70" : "bg-kabut",
        )}
      >
        <span className="text-[11px] font-bold uppercase leading-4 tracking-[.06em] text-redup">
          {t.hari}
        </span>
        <span
          className={cx(
            "angka text-[24px] font-extrabold leading-7",
            x.bisa ? "text-toska-700" : "text-redup",
          )}
        >
          {t.tgl}
        </span>
        <span className="text-[11.5px] font-semibold leading-4 text-redup">
          {t.bulan}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-bold leading-5 text-navy-900">
          {x.nama}
        </span>
        <span className="mt-0.5 block text-[13px] leading-5 text-redup">
          {x.rinci}
        </span>
        <span className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className={lencana(x.keadaan.nada)}>{x.keadaan.label}</span>
          <span className="angka whitespace-nowrap text-[15px] font-extrabold text-navy-900">
            {rupiah(x.harga)}
            <span className="text-[12px] font-medium text-redup"> /orang</span>
          </span>
        </span>
      </span>
      {x.bisa && (
        <Ikon
          nama="chevron"
          ukuran={20}
          className="-rotate-90 self-center text-toska-600 transition-transform group-hover:translate-x-0.5"
        />
      )}
    </>
  );
  const kelas =
    "group flex items-start gap-3.5 rounded-2xl bg-white p-3 shadow-kecil ring-1 ring-garis/70";
  if (!x.bisa)
    return (
      <div
        className={cx(kelas, "opacity-70")}
        aria-label={`${x.nama}, ${x.keadaan.label}`}
      >
        {isi}
      </div>
    );
  return (
    <Link
      href={x.href}
      className={cx(
        kelas,
        "transition-shadow hover:shadow-sedang hover:ring-toska-500 focus-visible:ring-2 focus-visible:ring-toska-500",
      )}
    >
      {isi}
    </Link>
  );
}
