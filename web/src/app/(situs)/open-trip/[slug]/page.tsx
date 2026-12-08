import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Foto } from "@/components/situs/foto";
import { cx, lencana, wadah } from "@/components/situs/gaya";
import { Ikon } from "@/components/situs/ikon";
import { namaPendek } from "@/components/situs/kartu-trip";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { BilahPesan, PanelPesan, type JadwalPanel } from "@/components/situs/panel-pesan";
import { hargaDari, jadwalTrip } from "@/components/situs/util-trip";
import { durasiPanjang, durasiPendek, keadaanKursi, rentangTanggal, rupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ jadwal?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const k = await muatKatalog();
  const t = k.trip.find((x) => x.slug === slug);
  if (!t) return { title: "Trip tidak ditemukan" };
  return {
    title: `${t.nama} ${durasiPendek(t.hari, t.malam)}`,
    description: `${t.ringkas} ${durasiPanjang(t.hari, t.malam)} dari ${t.titikKumpul}, mulai ${rupiah(t.harga)}/orang.`,
  };
}

export default async function DetailTrip({ params, searchParams }: Props) {
  const [{ slug }, q, s, k] = await Promise.all([params, searchParams, muatSitus(), muatKatalog()]);
  const t = k.trip.find((x) => x.slug === slug);
  if (!t) notFound();
  const jadwal = jadwalTrip(t, k.jadwal);
  const panel: JadwalPanel[] = jadwal
    .filter((j) => j.status === "buka" || j.status === "tutup")
    .map((j) => ({ id: j.id, mulai: j.mulai, selesai: j.selesai, sisa: j.sisa, kuota: j.kuota, harga: hargaDari(t, j), status: j.status }));
  const hargaMulai = panel.length ? Math.min(...panel.map((j) => j.harga)) : t.harga;
  const url = s.url ? `${s.url}/open-trip/${t.slug}` : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: t.nama,
    description: t.ringkas,
    ...(url ? { url } : {}),
    touristType: ["Open trip", "Snorkeling"],
    itinerary: { "@type": "ItemList", itemListElement: t.itinerary.map((h, i) => ({ "@type": "ListItem", position: i + 1, name: `Hari ${i + 1}: ${h.judul}`, description: h.teks })) },
    provider: { "@type": "TravelAgency", name: s.nama, ...(s.url ? { url: s.url } : {}) },
    offers: panel.map((j) => ({
      "@type": "Offer",
      name: rentangTanggal(j.mulai, j.selesai),
      price: j.harga,
      priceCurrency: "IDR",
      availability: j.status === "buka" && j.sisa > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      validThrough: j.mulai,
      ...(url ? { url } : {}),
    })),
  };

  const fakta = [
    { ikon: "clock" as const, label: "Durasi", isi: durasiPanjang(t.hari, t.malam) },
    { ikon: "pin" as const, label: "Titik kumpul", isi: t.titikKumpul },
    { ikon: "users" as const, label: "Rombongan", isi: `Maks. ${t.kuota} orang` },
    {
      ikon: "tag" as const,
      label: "Harga mulai",
      isi: (
        <>
          <span className="whitespace-nowrap">{rupiah(hargaMulai)}</span> <span className="text-[13px] font-normal text-redup">/orang</span>
        </>
      ),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="border-b border-garis bg-kabut">
        <div className={cx(wadah, "grid grid-cols-[minmax(0,1fr)] items-center gap-8 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-14")}>
          <div>
            <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
              <Link href="/" className="hover:text-navy-700 hover:underline">
                Beranda
              </Link>{" "}
              /{" "}
              <Link href="/open-trip" className="hover:text-navy-700 hover:underline">
                Open Trip
              </Link>
            </nav>
            <div className="flex flex-wrap gap-1.5">
              <span className={lencana("open")}>Open Trip</span>
              {t.lencana && <span className={lencana("emas")}>{t.lencana}</span>}
            </div>
            <h1 className="judul-display mt-4 text-[32px] leading-[38px] text-navy-700 sm:text-[42px] sm:leading-[48px]">{t.nama}</h1>
            <p className="mt-4 max-w-xl text-[17px] leading-7 text-redup">{t.ringkas}</p>
            <dl className="mt-7 grid grid-cols-2 gap-3 sm:max-w-xl">
              {fakta.map((x) => (
                <div key={x.label} className="flex gap-3 rounded-xl bg-white p-3.5">
                  <Ikon nama={x.ikon} ukuran={20} className="mt-0.5 text-laguna-600" />
                  <div className="min-w-0">
                    <dt className="text-[13px] text-redup">{x.label}</dt>
                    <dd className="text-[15px] font-semibold leading-5 text-tinta">{x.isi}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <Foto src={t.foto} posisi={t.fotoPosisi} bingkai="u" rasio="4 / 3" demo={s.demo} alt={t.foto ? `Foto ${namaPendek(t.nama)}` : `Ilustrasi ${t.nama}`} />
        </div>
      </section>

      <section className="bg-white pb-28 pt-10 lg:pb-20 lg:pt-14">
        <div className={cx(wadah, "grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12")}>
          <div className="min-w-0">
            {t.sorotan.length > 0 && (
              <section aria-labelledby="judul-sorotan">
                <h2 id="judul-sorotan" className="eyebrow">
                  Sorotan
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {t.sorotan.map((x) => (
                    <li key={x} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-toska-100 px-3.5 text-sm font-semibold text-navy-700">
                      <Ikon nama="check" ukuran={16} />
                      {x}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {t.intro && (
              <section className="mt-10" aria-labelledby="judul-tentang">
                <h2 id="judul-tentang" className="text-2xl font-bold text-navy-700">
                  Tentang trip ini
                </h2>
                <p className="mt-3 text-[17px] leading-7 text-tinta">{t.intro}</p>
              </section>
            )}

            {t.itinerary.length > 0 && (
              <section className="mt-12" aria-labelledby="judul-itinerary">
                <h2 id="judul-itinerary" className="text-2xl font-bold text-navy-700">
                  Rencana perjalanan
                </h2>
                <p className="mt-1 text-sm text-redup">Urutan bisa bergeser menyesuaikan cuaca dan pasang surut.</p>
                <ol className="garis-waktu mt-6 grid gap-6">
                  {t.itinerary.map((h, i) => (
                    <li key={i} className="flex gap-4">
                      <span className="z-10 grid size-11 shrink-0 place-items-center rounded-full bg-navy-700 text-sm font-bold text-white">H{i + 1}</span>
                      <div className="min-w-0 pt-1.5">
                        <h3 className="text-[17px] font-bold leading-6 text-navy-700">
                          <span className="sr-only">Hari {i + 1}: </span>
                          {h.judul}
                        </h3>
                        <p className="mt-1.5 text-[15px] leading-6 text-tinta">{h.teks}</p>
                        {h.tag.length > 0 && (
                          <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {h.tag.map((g) => (
                              <li key={g} className={lencana("netral")}>
                                {g}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="mt-12 grid gap-5 sm:grid-cols-2" aria-label="Termasuk dan tidak termasuk">
              <div className="rounded-2xl border border-garis p-5">
                <h2 className="text-lg font-bold text-navy-700">Sudah termasuk</h2>
                <ul className="mt-3 grid gap-2 text-[15px]">
                  {t.termasuk.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Ikon nama="check" ukuran={18} className="mt-0.5 text-sukses" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-garis p-5">
                <h2 className="text-lg font-bold text-navy-700">Belum termasuk</h2>
                <ul className="mt-3 grid gap-2 text-[15px]">
                  {t.tidakTermasuk.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <Ikon nama="x" ukuran={18} className="mt-0.5 text-bahaya" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="mt-12" aria-labelledby="judul-jadwal-trip">
              <h2 id="judul-jadwal-trip" className="text-2xl font-bold text-navy-700">
                Semua jadwal
              </h2>
              {panel.length ? (
                <div className="mt-4 overflow-x-auto rounded-2xl border border-garis">
                  <table className="w-full text-left text-[14px] sm:text-[15px]">
                    <thead className="bg-kabut text-[13px] text-redup">
                      <tr>
                        <th scope="col" className="px-3 py-3 font-semibold sm:px-4">
                          Tanggal
                        </th>
                        <th scope="col" className="px-3 py-3 font-semibold max-sm:hidden sm:px-4">
                          Harga /orang
                        </th>
                        <th scope="col" className="px-3 py-3 font-semibold sm:px-4">
                          Kursi
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {panel.map((j) => {
                        const kursi = j.status === "tutup" ? { nada: "penuh" as const, label: "Ditutup" } : keadaanKursi(j.sisa, j.kuota);
                        return (
                          <tr key={j.id} className="border-t border-garis">
                            <td className="angka px-3 py-3 sm:px-4">
                              <span className="font-semibold">{rentangTanggal(j.mulai, j.selesai)}</span>
                              <span className="block text-[13px] text-redup sm:hidden">{rupiah(j.harga)} /orang</span>
                            </td>
                            <td className="angka whitespace-nowrap px-3 py-3 max-sm:hidden sm:px-4">{rupiah(j.harga)}</td>
                            <td className="px-3 py-3 sm:px-4">
                              <span className={lencana(kursi.nada)}>{kursi.label}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="mt-3 text-[15px] text-redup">Jadwal berikutnya segera diumumkan.</p>
              )}
            </section>

            <section className="mt-12 rounded-2xl bg-toska-100 p-5 sm:p-6" aria-labelledby="judul-ketentuan">
              <h2 id="judul-ketentuan" className="flex items-center gap-2 text-lg font-bold text-navy-700">
                <Ikon nama="info" ukuran={20} />
                Ketentuan singkat
              </h2>
              <ul className="mt-3 grid gap-2 text-[15px] leading-6 text-tinta">
                <li>Kursi aman setelah DP {s.dpPersen}% diterima; pelunasan paling lambat H-{s.pelunasanHari}.</li>
                {s.kebijakanBatal && <li>{s.kebijakanBatal}</li>}
                <li>Rute bisa disesuaikan dengan cuaca demi keselamatan.</li>
              </ul>
              <Link href="/cara-pesan" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-navy-700 underline underline-offset-4">
                Cara pesan dan pembayaran
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </section>
          </div>

          <aside id="pesan" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start" aria-label="Pemesanan">
            <PanelPesan tripNama={t.nama} jadwal={panel} awal={q.jadwal} waNomor={s.waNomor} dpPersen={s.dpPersen} pelunasanHari={s.pelunasanHari} />
          </aside>
        </div>
      </section>
      <BilahPesan hargaMulai={hargaMulai} />
    </>
  );
}
