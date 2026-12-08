import type { Metadata } from "next";
import Link from "next/link";

import { cx, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, type NamaIkon } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatSitus } from "@/components/situs/muat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Uwais Raja Ampat Trip: operator open trip dan private trip Raja Ampat bersama pemandu lokal.",
};

const NILAI: { ikon: NamaIkon; judul: string; teks: string }[] = [
  { ikon: "compass", judul: "Lokal", teks: "Dipandu orang Raja Ampat, dengan homestay dan kapal milik warga setempat." },
  { ikon: "tag", judul: "Jujur", teks: "Harga, yang termasuk, dan sisa kursi ditulis apa adanya sejak awal." },
  { ikon: "shield", judul: "Aman", teks: "Pelampung untuk semua, rute menyesuaikan cuaca, tidak memaksakan perjalanan." },
  { ikon: "leaf", judul: "Lestari", teks: "Menjaga terumbu dan kampung yang kami kunjungi, untuk tamu berikutnya." },
];

export default async function HalamanTentang() {
  const s = await muatSitus();
  const paragraf = s.tentang.split(/\n{2,}|\r\n\r\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      <section className="border-b border-garis bg-gading">
        <div className={cx(wadah, "py-12 sm:py-14")}>
          <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
            <Link href="/" className="hover:text-navy-700 hover:underline">
              Beranda
            </Link>{" "}
            / <span className="text-tinta">Tentang Kami</span>
          </nav>
          <KepalaBagian tingkat="h1" eyebrow="Tentang kami" judul="Raja Ampat, bersama Uwais." lead={s.pendukung} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-16">
        <div className={cx(wadah, "grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]")}>
          <div className="grid gap-4 text-[17px] leading-8 text-tinta">
            {paragraf.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="rounded-3xl border border-garis bg-white p-6 shadow-kecil">
            <img src="/brand/uwais-logo-original.png" alt="Logo Uwais Raja Ampat Trip" width={1080} height={1080} className="mx-auto block h-auto w-full max-w-[340px]" />
          </div>
        </div>
      </section>
      <section className="bg-gading py-14 sm:py-16" aria-labelledby="judul-nilai">
        <div className={wadah}>
          <KepalaBagian eyebrow="Yang kami pegang" judul="Empat hal yang tidak kami tawar" id="judul-nilai" />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {NILAI.map((n) => (
              <li key={n.judul} className="rounded-2xl bg-white p-6">
                <span className="grid size-12 place-items-center rounded-xl bg-laguna-100 text-navy-700">
                  <Ikon nama={n.ikon} ukuran={24} />
                </span>
                <h3 className="judul-display mt-4 text-xl text-navy-700">{n.judul}</h3>
                <p className="mt-2 text-[15px] leading-6 text-redup">{n.teks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-white py-14">
        <div className={cx(wadah, "flex flex-col items-center text-center")}>
          <h2 className="judul-display text-[28px] leading-9 text-navy-700">Mau berangkat bersama kami?</h2>
          <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/open-trip" className={tombol.utama}>
              Lihat jadwal open trip
            </Link>
            <Link href="/private-trip" className={tombol.garis}>
              Rancang private trip
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
