import type { Metadata } from "next";
import Link from "next/link";

import { Foto } from "@/components/situs/foto";
import { FormPrivate } from "@/components/situs/form-private";
import { cx, lencana, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, type NamaIkon } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { rupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private Trip Raja Ampat",
  description: "Private trip Raja Ampat untuk keluarga, pasangan, kantor, dan komunitas. Tanggal bebas, rute disesuaikan, satu kapal dan pemandu lokal khusus rombonganmu.",
};

const ATUR: { ikon: NamaIkon; judul: string; teks: string }[] = [
  { ikon: "calendar", judul: "Tanggal bebas", teks: "Berangkat kapan saja, tidak menunggu jadwal open trip." },
  { ikon: "route", judul: "Rute disesuaikan", teks: "Wayag, Piaynemo, Selat Dampier, Misool — pilih yang paling ingin kamu lihat." },
  { ikon: "heart", judul: "Tempo santai", teks: "Lebih lama di tempat favorit, istirahat saat anak atau orang tua butuh jeda." },
  { ikon: "home", judul: "Penginapan & menu", teks: "Homestay tepi laut atau resort, menu bisa disesuaikan dengan pantangan." },
];

export default async function HalamanPrivate() {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  return (
    <>
      <section className="border-b border-garis bg-kabut">
        <div className={cx(wadah, "grid items-center gap-8 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-14")}>
          <div>
            <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
              <Link href="/" className="hover:text-navy-700 hover:underline">
                Beranda
              </Link>{" "}
              / <span className="text-tinta">Private Trip</span>
            </nav>
            <KepalaBagian
              tingkat="h1"
              eyebrow="Private Trip"
              judul="Raja Ampat, dengan caramu."
              lead="Satu kapal dan pemandu lokal hanya untuk rombonganmu. Ceritakan tanggal, jumlah peserta, dan yang ingin kamu lihat — kami kirim penawaran tertulis sebelum kamu membayar apa pun."
            />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#rancang" className={tombol.utama}>
                Rancang private trip
              </a>
              <a href="#harga" className={tombol.garis}>
                Lihat kisaran harga
              </a>
            </div>
          </div>
          <Foto src="/foto/piaynemo-karst.jpg" posisi="center 70%" bingkai="u" rasio="4 / 3" demo={s.demo} alt="Laguna dan pulau karst Piaynemo, Raja Ampat" />
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-labelledby="judul-atur">
        <div className={wadah}>
          <KepalaBagian eyebrow="Yang bisa diatur" judul="Semua menyesuaikan rombonganmu" id="judul-atur" />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ATUR.map((a) => (
              <li key={a.judul} className="rounded-2xl border border-garis p-6">
                <span className="grid size-12 place-items-center rounded-xl bg-emas-100 text-emas-700">
                  <Ikon nama={a.ikon} ukuran={24} />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-navy-700">{a.judul}</h3>
                <p className="mt-2 text-[15px] leading-6 text-redup">{a.teks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {k.paket.length > 0 && (
        <section className="bg-kabut py-14 sm:py-16" aria-labelledby="judul-paket">
          <div className={wadah}>
            <KepalaBagian eyebrow="Paket" judul="Titik awal untuk rencanamu" id="judul-paket" lead="Pilih yang paling mendekati, lalu sesuaikan di formulir di bawah." />
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {k.paket.map((p) => (
                <li key={p.id} className="flex flex-col rounded-2xl border border-garis bg-white p-6 shadow-kecil">
                  <span className={lencana("private")}>Private Trip</span>
                  <h3 className="mt-4 text-xl font-bold leading-7 text-navy-700">{p.nama}</h3>
                  <p className="mt-1 text-sm font-semibold text-emas-700">
                    {p.untuk}
                    {p.durasi ? ` · ${p.durasi}` : ""}
                  </p>
                  <p className="mt-3 text-[15px] leading-6 text-redup">{p.teks}</p>
                  {p.poin.length > 0 && (
                    <ul className="mt-4 grid gap-2 text-[15px]">
                      {p.poin.map((x) => (
                        <li key={x} className="flex gap-2.5">
                          <Ikon nama="check" ukuran={18} className="mt-0.5 text-sukses" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-6">
                    <p className="text-sm text-redup">
                      Mulai{" "}
                      <span className="angka block text-[22px] font-extrabold text-navy-700">
                        {rupiah(p.hargaDari)}
                        <span className="text-sm font-normal text-redup"> {p.satuan}</span>
                      </span>
                    </p>
                    <a href="#rancang" className={cx(tombol.garis, "mt-4 w-full")}>
                      Rancang dari paket ini
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {k.tarif.length > 0 && (
        <section id="harga" className="scroll-mt-24 bg-white py-14 sm:py-16" aria-labelledby="judul-harga">
          <div className={cx(wadah, "grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start")}>
            <KepalaBagian
              eyebrow="Kisaran harga"
              judul="Makin ramai, makin ringan"
              id="judul-harga"
              lead="Harga per orang untuk private trip 4 hari 3 malam dari Sorong, menurut jumlah peserta. Harga final ada di penawaran, menyesuaikan musim, rute, dan penginapan."
            />
            <div className="overflow-hidden rounded-2xl border border-garis">
              <table className="w-full text-left text-[15px]">
                <caption className="sr-only">Harga private trip per orang menurut jumlah peserta</caption>
                <thead className="bg-navy-700 text-sm text-white">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Jumlah peserta
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                      Harga /orang
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {k.tarif.map((t, i) => (
                    <tr key={t.id} className={cx("border-t border-garis", i % 2 === 1 && "bg-kabut/60")}>
                      <th scope="row" className="px-5 py-3.5 font-semibold text-tinta">
                        {t.label}
                      </th>
                      <td className="angka px-5 py-3.5 text-right font-bold text-navy-700">{t.harga != null ? rupiah(t.harga) : <span className="font-semibold text-redup">Tanya admin</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <section id="rancang" className="scroll-mt-20 bg-toska-100 py-14 sm:py-16" aria-labelledby="judul-rancang">
        <div className={cx(wadah, "grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-start")}>
          <div>
            <KepalaBagian eyebrow="Rancang private trip" judul="Ceritakan rencanamu" id="judul-rancang" lead="Empat langkah singkat. Permintaanmu tercatat dan admin membalas dengan penawaran lewat WhatsApp." />
            <ul className="mt-6 grid gap-3 text-[15px] text-tinta">
              {["Gratis dan tanpa kewajiban memesan", "Penawaran tertulis: rute, harga, termasuk/tidak termasuk", `Tanggal aman setelah DP ${s.dpPersen}% diterima`].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Ikon nama="check" ukuran={18} className="mt-0.5 text-sukses" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <FormPrivate paket={k.paket.map((p) => ({ id: p.id, nama: p.nama, durasi: p.durasi }))} waNomor={s.waNomor} dpPersen={s.dpPersen} />
        </div>
      </section>
    </>
  );
}
