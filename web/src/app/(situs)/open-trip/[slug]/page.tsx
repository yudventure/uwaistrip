import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { cx, lencana, wadah } from "@/components/situs/gaya";
import { Ikon } from "@/components/situs/ikon";
import { cariIkonTopik, ikonTopik } from "@/components/situs/ikon-topik";
import { KartuFoto, namaPendek } from "@/components/situs/kartu-trip";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { BilahPesan, PanelPesan, type JadwalPanel } from "@/components/situs/panel-pesan";
import { Spanduk } from "@/components/situs/spanduk";
import { berikutnya, durasiLencana, hargaDari, jadwalTrip, keadaanJadwal, satuHari, teksJoin } from "@/components/situs/util-trip";
import { durasiPanjang, durasiPendek, rentangHari, rentangTanggal, rupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ jadwal?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const k = await muatKatalog();
  const t = k.trip.find((x) => x.slug === slug);
  if (!t) return { title: "Trip tidak ditemukan" };
  return {
    title: satuHari(t) ? t.nama : `${t.nama} ${durasiPendek(t.hari, t.malam)}`,
    description: `${t.ringkas} ${durasiPanjang(t.hari, t.malam)} dari ${t.titikKumpul}, mulai ${rupiah(t.harga)}/orang.`,
  };
}

/** Titik di garis waktu rute: jam (kumpul, berangkat, kembali), nomor perhentian, atau hari ke-n. */
function Titik({ isi, jenis }: { isi: string; jenis: "jam" | "nomor" | "hari" }) {
  return (
    <span
      className={cx(
        "angka z-10 grid h-11 w-[52px] shrink-0 place-items-center rounded-full text-sm font-bold",
        jenis === "jam" ? "bg-white text-toska-800 ring-[1.5px] ring-toska-500" : "bg-navy-700 text-white",
      )}
    >
      {isi}
    </span>
  );
}

const sekitar = (jam: string) => (/^\d/.test(jam) ? `±${jam}` : jam);

export default async function DetailTrip({ params, searchParams }: Props) {
  const [{ slug }, q, s, k] = await Promise.all([params, searchParams, muatSitus(), muatKatalog()]);
  const t = k.trip.find((x) => x.slug === slug);
  if (!t) notFound();
  const sehari = satuHari(t);
  const jadwal = jadwalTrip(t, k.jadwal);
  const panel: JadwalPanel[] = jadwal
    .filter((j) => j.status === "buka" || j.status === "tutup")
    .map((j) => ({ id: j.id, mulai: j.mulai, selesai: j.selesai, sisa: j.sisa, kuota: j.kuota, terisi: j.terisi, pasti: j.pasti, harga: hargaDari(t, j), status: j.status }));
  const hargaMulai = panel.length ? Math.min(...panel.map((j) => j.harga)) : t.harga;
  const dekat = berikutnya(jadwal);
  const keadaanDekat = dekat ? keadaanJadwal(t.minimal, dekat) : null;
  const url = s.url ? `${s.url}/open-trip/${t.slug}` : undefined;
  const tempat = t.tempatKumpul || t.titikKumpul;
  const berkuota = t.minimal > 1;
  const lain = k.trip
    .filter((x) => x.id !== t.id)
    .slice(0, 3)
    .map((x) => ({ trip: x, jadwal: berikutnya(jadwalTrip(x, k.jadwal)) }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: t.nama,
    description: t.ringkas,
    ...(url ? { url } : {}),
    touristType: ["Open trip", "Snorkeling"],
    itinerary: {
      "@type": "ItemList",
      itemListElement: t.itinerary.map((h, i) => ({ "@type": "ListItem", position: i + 1, name: sehari ? h.judul : `Hari ${i + 1}: ${h.judul}`, description: h.teks })),
    },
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
    { ikon: "clock" as const, label: "Durasi", isi: sehari && t.jamKumpul && t.jamKembali ? `1 hari, ${t.jamKumpul} – ${t.jamKembali} WIT` : durasiPanjang(t.hari, t.malam) },
    { ikon: "pin" as const, label: t.jamKumpul ? `Kumpul ${t.jamKumpul} WIT` : "Titik kumpul", isi: tempat },
    { ikon: "users" as const, label: "Peserta", isi: berkuota ? `Min. ${t.minimal}, maks. ${t.kuota} orang` : `Maks. ${t.kuota} orang` },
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

  const langkahKuota = [
    { judul: "Pilih tanggal, lalu pesan", teks: `Kursimu aman setelah DP ${s.dpPersen}% diterima.` },
    { judul: `${t.minimal} peserta terkumpul`, teks: t.batasHari > 0 ? `Paling lambat H-${t.batasHari} sebelum berangkat.` : "Kamu bisa melihat berapa orang yang sudah join." },
    { judul: "Trip berangkat", teks: `Satu keberangkatan paling banyak ${t.kuota} orang.` },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Spanduk
        tumpuk
        jejak={[{ href: "/open-trip", label: "Open Trip" }, { href: sehari ? "/open-trip#one-day" : "/open-trip#bermalam", label: sehari ? "One Day Trip" : "Bermalam" }]}
        atas={
          <>
            <span className={lencana("open")}>
              <Ikon nama={sehari ? "sun" : "moon"} ukuran={13} />
              {sehari ? "One Day Trip" : `Open Trip · ${durasiLencana(t)}`}
            </span>
            {t.lencana && <span className={lencana("emas")}>{t.lencana}</span>}
          </>
        }
        judul={t.nama}
        lead={t.ringkas}
        foto={t.foto}
        posisi={t.fotoPosisi || "center"}
        alt={t.foto ? `Foto ${namaPendek(t.nama)}` : ""}
        demo={s.demo}
      >
        {t.sorotan.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Sorotan">
            {t.sorotan.map((x) => (
              <li key={x} className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-white/12 px-3 text-[13.5px] font-semibold text-white ring-1 ring-inset ring-white/25">
                <Ikon nama={ikonTopik(x, "pin")} ukuran={15} className="text-toska-300" />
                {x}
              </li>
            ))}
          </ul>
        )}
      </Spanduk>

      <section className="bg-white pt-5 lg:pt-7" aria-label="Ringkasan trip">
        <div className={cx(wadah, "grid grid-cols-[minmax(0,1fr)] gap-3")}>
          <dl className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl bg-kabut ring-1 ring-garis min-[480px]:grid-cols-2 lg:grid-cols-4">
            {fakta.map((x) => (
              <div key={x.label} className="flex gap-3 border-garis p-3.5 max-lg:border-b lg:border-r lg:p-4 lg:last:border-r-0 max-lg:last:border-b-0 min-[480px]:max-lg:[&:nth-child(odd)]:border-r min-[480px]:max-lg:[&:nth-last-child(-n+2)]:border-b-0">
                <Ikon nama={x.ikon} ukuran={20} className="mt-0.5 text-laguna-600" />
                <div className="min-w-0">
                  <dt className="text-[13px] leading-5 text-redup">{x.label}</dt>
                  <dd className="angka text-[15px] font-semibold leading-5 text-tinta">{x.isi}</dd>
                </div>
              </div>
            ))}
          </dl>
          {dekat && keadaanDekat && (
            /* Pintasan ke panel pesan. Di desktop panel itu sudah terlihat di samping, jadi tidak perlu. */
            <a href="#pesan" className="flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-toska-500/50 transition-shadow hover:shadow-kecil lg:hidden">
              <Ikon nama="calendar" ukuran={20} className="text-toska-600" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] leading-5 text-redup">Berangkat terdekat</span>
                <span className="angka block text-[15px] font-semibold leading-5 text-tinta">{rentangHari(dekat.mulai, dekat.selesai)}</span>
                {berkuota && dekat.terisi > 0 && <span className="angka block text-[13px] leading-5 text-redup">{teksJoin(dekat.terisi)}</span>}
              </span>
              <span className={cx(lencana(keadaanDekat.nada), "shrink-0 max-[380px]:hidden")}>{keadaanDekat.label}</span>
            </a>
          )}
        </div>
      </section>

      <section className="bg-white pb-12 pt-9 lg:pb-16 lg:pt-12">
        <div className={cx(wadah, "grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12")}>
          <div className="min-w-0">
            {t.intro && (
              <section aria-labelledby="judul-tentang">
                <h2 id="judul-tentang" className="text-2xl font-bold text-navy-700">
                  Tentang trip ini
                </h2>
                <p className="mt-3 text-[17px] leading-7 text-tinta">{t.intro}</p>
              </section>
            )}

            {t.itinerary.length > 0 && (
              <section className={t.intro ? "mt-12" : ""} aria-labelledby="judul-itinerary">
                <h2 id="judul-itinerary" className="text-2xl font-bold text-navy-700">
                  {sehari ? "Rute hari itu" : "Rencana perjalanan"}
                </h2>
                <p className="mt-1 text-sm text-redup">Urutan bisa bergeser menyesuaikan cuaca dan pasang surut.</p>
                <ol className="garis-waktu garis-waktu--lebar mt-6 grid gap-6">
                  {sehari && t.jamKumpul && (
                    <li className="flex items-center gap-4">
                      <Titik isi={t.jamKumpul} jenis="jam" />
                      <p className="text-[16px] font-semibold leading-6 text-navy-700">Kumpul di {tempat}</p>
                    </li>
                  )}
                  {sehari && t.jamBerangkat && (
                    <li className="flex items-center gap-4">
                      <Titik isi={t.jamBerangkat} jenis="jam" />
                      <p className="text-[16px] font-semibold leading-6 text-navy-700">Berangkat dari {t.titikKumpul}</p>
                    </li>
                  )}
                  {t.itinerary.map((h, i) => (
                    <li key={i} className="flex gap-4">
                      <Titik isi={sehari ? String(i + 1) : `H${i + 1}`} jenis={sehari ? "nomor" : "hari"} />
                      <div className="min-w-0 pt-1.5">
                        <h3 className="text-[17px] font-bold leading-6 text-navy-700">
                          <span className="sr-only">{sehari ? `Perhentian ${i + 1}: ` : `Hari ${i + 1}: `}</span>
                          {h.judul}
                        </h3>
                        {!sehari && i === 0 && t.jamKumpul && (
                          <p className="angka mt-1 flex items-start gap-1.5 text-[13.5px] font-semibold leading-5 text-toska-700">
                            <Ikon nama="clock" ukuran={15} className="mt-[2.5px] shrink-0" />
                            <span>
                              Kumpul {t.jamKumpul} WIT di {tempat}
                              {t.jamBerangkat && `, berangkat ${t.jamBerangkat}`}
                            </span>
                          </p>
                        )}
                        <p className="mt-1.5 text-[15px] leading-6 text-tinta">{h.teks}</p>
                        {!sehari && i === t.itinerary.length - 1 && t.jamKembali && (
                          <p className="angka mt-1.5 flex items-start gap-1.5 text-[13.5px] font-semibold leading-5 text-toska-700">
                            <Ikon nama="clock" ukuran={15} className="mt-[2.5px] shrink-0" />
                            <span>
                              Tiba di {t.titikKumpul} sekitar pukul {t.jamKembali} WIT
                            </span>
                          </p>
                        )}
                        {h.tag.length > 0 && (
                          <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {h.tag.map((g) => {
                              const ikon = cariIkonTopik(g);
                              return (
                                <li key={g} className={lencana("netral")}>
                                  {ikon && <Ikon nama={ikon} ukuran={13} />}
                                  {g}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </li>
                  ))}
                  {sehari && t.jamKembali && (
                    <li className="flex items-center gap-4">
                      <Titik isi={sekitar(t.jamKembali)} jenis="jam" />
                      <p className="text-[16px] font-semibold leading-6 text-navy-700">Tiba kembali di {t.titikKumpul}</p>
                    </li>
                  )}
                </ol>
              </section>
            )}

            <section className="mt-12 grid gap-4" aria-label="Termasuk dan belum termasuk">
              <div className="rounded-2xl bg-toska-100/70 p-5 ring-1 ring-toska-500/25 sm:p-6">
                <h2 className="flex flex-wrap items-baseline gap-x-2 text-lg font-bold text-navy-700">
                  Sudah termasuk
                  <span className="text-[13px] font-semibold text-toska-700">{t.termasuk.length} hal</span>
                </h2>
                <ul className="mt-3.5 grid gap-2.5 text-[15px] leading-6 sm:grid-cols-2 sm:gap-x-6">
                  {t.termasuk.map((x) => (
                    <li key={x} className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-toska-700 ring-1 ring-toska-500/30">
                        <Ikon nama={ikonTopik(x)} ukuran={18} />
                      </span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-garis p-5 sm:p-6">
                <h2 className="text-lg font-bold text-navy-700">Belum termasuk</h2>
                <ul className="mt-3.5 grid gap-2.5 text-[15px] leading-6 text-redup sm:grid-cols-2 sm:gap-x-6">
                  {t.tidakTermasuk.map((x) => (
                    <li key={x} className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-kabut text-redup ring-1 ring-garis">
                        <Ikon nama={ikonTopik(x, "x")} ukuran={18} />
                      </span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {berkuota && (
              <section className="mt-12" aria-labelledby="judul-kuota">
                <h2 id="judul-kuota" className="text-2xl font-bold text-navy-700">
                  Kapan trip ini pasti berangkat?
                </h2>
                <p className="mt-2 text-[16px] leading-7 text-tinta">
                  Ini open trip: kamu berangkat bersama tamu lain, jadi biayanya dibagi. Trip berangkat setelah {t.minimal} peserta terkumpul, dan di tiap tanggal kamu bisa melihat berapa orang yang sudah join.
                </p>
                <ol className="mt-5 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                  {langkahKuota.map((l, i) => (
                    <li key={l.judul} className="flex gap-3.5 rounded-2xl border border-garis p-4 sm:block">
                      <span className="angka grid size-8 shrink-0 place-items-center rounded-full bg-navy-700 text-sm font-bold text-white">{i + 1}</span>
                      <div className="min-w-0">
                        <h3 className="text-[15.5px] font-bold leading-5 text-navy-900 max-sm:mt-0.5 sm:mt-3">{l.judul}</h3>
                        <p className="mt-1 text-[14px] leading-5 text-redup">{l.teks}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                {t.batasHari > 0 && (
                  <p className="mt-4 flex gap-2.5 rounded-xl bg-sukses-lembut px-4 py-3 text-[14.5px] leading-6 text-tinta">
                    <Ikon nama="shield" ukuran={20} className="mt-0.5 text-sukses" />
                    <span>
                      Kalau sampai H-{t.batasHari} belum ada {t.minimal} peserta, keberangkatan dibatalkan dan pembayaranmu dikembalikan penuh.
                    </span>
                  </p>
                )}
              </section>
            )}

            {t.catatan.length > 0 && (
              <section className="mt-12" aria-labelledby="judul-perlu">
                <h2 id="judul-perlu" className="text-2xl font-bold text-navy-700">
                  Perlu diketahui
                </h2>
                <ul className="mt-4 grid gap-3 text-[15px] leading-6 text-tinta">
                  {t.catatan.map((x) => (
                    <li key={x} className="flex gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-toska-100 text-toska-700">
                        <Ikon nama={ikonTopik(x, "info")} ukuran={18} />
                      </span>
                      <span className="min-w-0 pt-1.5">{x}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-12 rounded-2xl bg-toska-100 p-5 sm:p-6" aria-labelledby="judul-ketentuan">
              <h2 id="judul-ketentuan" className="flex items-center gap-2 text-lg font-bold text-navy-700">
                <Ikon nama="info" ukuran={20} />
                Ketentuan singkat
              </h2>
              <ul className="mt-3 grid gap-2.5 text-[15px] leading-6 text-tinta">
                <li className="flex gap-2.5">
                  <Ikon nama="wallet" ukuran={18} className="mt-[3px] text-navy-700" />
                  <span>
                    Kursi aman setelah DP {s.dpPersen}% diterima; pelunasan paling lambat H-{s.pelunasanHari}.
                  </span>
                </li>
                {s.kebijakanBatal && (
                  <li className="flex gap-2.5">
                    <Ikon nama="calendarX" ukuran={18} className="mt-[3px] text-navy-700" />
                    <span>{s.kebijakanBatal}</span>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <Ikon nama="rain" ukuran={18} className="mt-[3px] text-navy-700" />
                  <span>Rute bisa disesuaikan dengan cuaca demi keselamatan.</span>
                </li>
              </ul>
              <Link href="/cara-pesan" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-navy-700 underline underline-offset-4">
                Cara pesan dan pembayaran
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </section>
          </div>

          <aside id="pesan" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start" aria-label="Pemesanan">
            <PanelPesan tripNama={t.nama} jadwal={panel} awal={q.jadwal} waNomor={s.waNomor} dpPersen={s.dpPersen} pelunasanHari={s.pelunasanHari} minimal={t.minimal} batasHari={t.batasHari} />
          </aside>
        </div>
      </section>

      {lain.length > 0 && (
        <section className="border-t border-garis bg-kabut pb-28 pt-10 lg:pb-16 lg:pt-14" aria-labelledby="judul-lain">
          <div className={wadah}>
            <div className="flex items-end justify-between gap-4">
              <h2 id="judul-lain" className="text-2xl font-bold text-navy-700">
                Open trip lainnya
              </h2>
              <Link href="/open-trip" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[15px] font-semibold text-toska-700 hover:underline">
                Lihat semua
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </div>
          </div>
          <ul className={cx(wadah, "rel-kartu mt-4 flex gap-4 overflow-x-auto pb-4 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:pb-0")}>
            {lain.map(({ trip, jadwal: jd }) => (
              <li key={trip.id} className="w-[68%] max-w-[300px] shrink-0 sm:w-[40%] lg:w-auto lg:max-w-none">
                <KartuFoto trip={trip} jadwal={jd} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <BilahPesan hargaMulai={hargaMulai} />
    </>
  );
}
