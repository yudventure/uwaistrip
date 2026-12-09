import Link from "next/link";

import { cx, lencana, wadah } from "@/components/situs/gaya";
import { Ikon, IkonWa, type NamaIkon } from "@/components/situs/ikon";
import { KartuFoto, namaPendek } from "@/components/situs/kartu-trip";
import { LogoLengkap } from "@/components/situs/logo";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { berikutnya, bisaDipesan, hargaDari, jadwalMingguDepan, jadwalTrip, kapanBerangkat } from "@/components/situs/util-trip";
import { atributLuar, tautanWa } from "@/components/situs/wa";
import { durasiPendek, hariIniWit, keadaanKursi, rentangTanggal, rupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Empat pintasan berwarna di bawah hero (seperti kategori di aplikasi perjalanan). */
const KATEGORI: { href: string; label: string; teks: string; ikon: NamaIkon; warna: string }[] = [
  { href: "/open-trip", label: "Open Trip", teks: "Jadwal & sisa kursi", ikon: "users", warna: "bg-[#f08a3e] shadow-[0_10px_20px_-8px_#f08a3e]" },
  { href: "/private-trip", label: "Private Trip", teks: "Kapal untukmu", ikon: "ship", warna: "bg-[#2f7fd8] shadow-[0_10px_20px_-8px_#2f7fd8]" },
  { href: "/panduan", label: "Panduan", teks: "Musim & persiapan", ikon: "compass", warna: "bg-toska-500 shadow-[0_10px_20px_-8px_var(--color-toska-500)]" },
  { href: "/cara-pesan", label: "Cara Pesan", teks: "DP & pelunasan", ikon: "wallet", warna: "bg-[#7c5cd6] shadow-[0_10px_20px_-8px_#7c5cd6]" },
];

function JudulBagian({ id, judul, sub, href, tautan }: { id: string; judul: string; sub?: string; href?: string; tautan?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className="text-[21px] font-extrabold leading-7 tracking-[-0.01em] text-navy-900 lg:text-[30px] lg:leading-9">
          {judul}
        </h2>
        {sub && <p className="mt-1 text-[14px] leading-5 text-redup lg:text-base">{sub}</p>}
      </div>
      {href && tautan && (
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-[14px] font-bold text-toska-700 hover:text-toska-800 lg:text-[15px]">
          {tautan}
          <Ikon nama="arrow" ukuran={16} />
        </Link>
      )}
    </div>
  );
}

export default async function Beranda() {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya soal trip Raja Ampat.");
  const tripById = new Map(k.trip.map((t) => [t.id, t]));
  const populer = k.trip.map((t) => ({ trip: t, jadwal: berikutnya(jadwalTrip(t, k.jadwal)) }));
  const semuaJadwal = k.trip.flatMap((t) => jadwalTrip(t, k.jadwal));
  const terdekat = semuaJadwal
    .filter(bisaDipesan)
    .sort((a, b) => a.mulai.localeCompare(b.mulai))
    .slice(0, 6);
  /* Pintasan di hero: keberangkatan terdekat mulai minggu depan (lihat jadwalMingguDepan). */
  const hariIni = hariIniWit();
  const jadwalHero = jadwalMingguDepan(semuaJadwal, hariIni);
  const tripHero = jadwalHero ? tripById.get(jadwalHero.tripId) : undefined;
  const hargaPrivateTermurah = k.paket.length ? Math.min(...k.paket.map((p) => p.hargaDari)) : null;

  /* Judul hero: kata terakhir diberi warna aksen (mis. "Raja Ampat / Seutuhnya"). */
  const kata = s.heroJudul.trim().split(/\s+/);
  const akhir = kata.length > 1 ? kata.pop()! : "";

  const alasan: { ikon: NamaIkon; judul: string; teks: string; warna: string }[] = [
    { ikon: "compass", judul: "Pemandu lokal", teks: "Dipandu orang yang tumbuh di Raja Ampat: tahu titik snorkeling terbaik dan jam air surut.", warna: "bg-toska-100 text-toska-700" },
    { ikon: "tag", judul: "Harga jelas di awal", teks: "Yang termasuk dan tidak termasuk tertulis di setiap trip. Tanpa biaya kejutan di Sorong.", warna: "bg-[#fdeee2] text-[#b65a17]" },
    { ikon: "calendar", judul: "Jadwal pasti", teks: "Tanggal diumumkan jauh hari, lengkap dengan sisa kursi, supaya tiket pesawat aman dipesan.", warna: "bg-[#e6effb] text-[#2463ad]" },
    { ikon: "shield", judul: "Keselamatan dulu", teks: "Pelampung untuk semua peserta, rute menyesuaikan cuaca. Kami tidak memaksakan laut berombak.", warna: "bg-[#efeafb] text-[#5b3fb0]" },
  ];

  const langkah = [
    { judul: "Pilih trip & tanggal", teks: "Lihat jadwal open trip atau ceritakan rencana private trip-mu." },
    { judul: "Kirim lewat WhatsApp", teks: "Pesananmu tercatat dan admin membalas dengan rincian." },
    { judul: `Bayar DP ${s.dpPersen}%`, teks: "Kursi aman setelah uang muka diterima." },
    { judul: "Lunasi & berangkat", teks: `Pelunasan paling lambat ${s.pelunasanHari} hari sebelum berangkat.` },
  ];

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section aria-labelledby="judul-hero" className="lg:mx-auto lg:max-w-[1280px] lg:px-8 lg:pt-2">
        <div className="relative isolate overflow-hidden bg-kabut lg:rounded-[36px]">
          <picture>
            <source media="(min-width: 1024px)" srcSet="/foto/piaynemo-panorama.jpg" />
            <img
              src="/foto/piaynemo-karst.jpg"
              alt="Gugusan pulau karst dan laguna toska Piaynemo, Raja Ampat"
              width={1200}
              height={900}
              fetchPriority="high"
              className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_100%] lg:object-[50%_60%]"
            />
          </picture>
          <div
            className="absolute inset-0 -z-10 bg-linear-to-b from-white from-15% via-white/80 via-50% to-white/0 to-80% lg:bg-linear-to-r lg:from-white/95 lg:from-0% lg:via-white/80 lg:via-45% lg:to-white/0 lg:to-75%"
            aria-hidden="true"
          />
          <div className="flex min-h-[620px] flex-col px-5 pb-20 pt-5 sm:px-8 lg:min-h-[580px] lg:max-w-[700px] lg:justify-center lg:px-16 lg:pb-28 lg:pt-12">
            <p className="skrip text-[30px] leading-9 text-emas-700 lg:text-[40px] lg:leading-[48px]">Jelajahi pesona</p>
            <h1
              id="judul-hero"
              className="mt-1 text-[clamp(40px,12.4vw,60px)] font-extrabold uppercase leading-[0.98] tracking-[-0.025em] text-navy-900 lg:text-[64px] xl:text-[76px]"
            >
              {kata.map((x, i) => (
                <span key={i} className="block lg:inline">
                  {x}
                  {i < kata.length - 1 ? " " : ""}
                </span>
              ))}
              {akhir && <span className="block text-toska-600">{akhir}</span>}
            </h1>
            <p className="mt-4 max-w-[36ch] text-[15px] leading-6 text-tinta/85 lg:max-w-[46ch] lg:text-[18px] lg:leading-7">{s.heroLead}</p>

            <Link
              href={jadwalHero && tripHero ? `/open-trip/${tripHero.slug}?jadwal=${jadwalHero.id}` : "/open-trip"}
              className="group mt-6 flex max-w-[520px] items-center gap-3 rounded-full bg-white py-1.5 pl-5 pr-1.5 shadow-melayang ring-1 ring-black/5 transition-shadow hover:ring-toska-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-toska-500"
            >
              <Ikon nama="calendar" ukuran={20} className="shrink-0 text-toska-600" />
              <span className="min-w-0 flex-1 py-1">
                {jadwalHero && tripHero ? (
                  <>
                    <span className="block truncate text-[12px] font-bold leading-4 text-toska-700">Open trip {kapanBerangkat(jadwalHero.mulai, hariIni)}</span>
                    <span className="block truncate text-[15px] font-bold leading-5 text-navy-900">
                      {rentangTanggal(jadwalHero.mulai, jadwalHero.selesai).replace(` ${hariIni.slice(0, 4)}`, "")}
                      <span className="font-medium text-redup"> · {namaPendek(tripHero.nama)}</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block truncate text-[12px] font-bold leading-4 text-toska-700">Jadwal open trip</span>
                    <span className="block truncate text-[15px] font-bold leading-5 text-navy-900">Segera diumumkan · lihat semua trip</span>
                  </>
                )}
              </span>
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-toska-600 text-white transition-colors group-hover:bg-toska-700" aria-hidden="true">
                <Ikon nama="arrow" ukuran={22} />
              </span>
            </Link>
          </div>
        </div>

        {/* Kategori: lembar putih di ponsel, kartu melayang di desktop */}
        <nav aria-label="Pintasan" className="relative z-10 -mt-9 rounded-t-[32px] bg-white px-4 pt-7 lg:mx-auto lg:-mt-16 lg:max-w-[1040px] lg:rounded-[28px] lg:p-5 lg:shadow-melayang lg:ring-1 lg:ring-black/5">
          <ul className="grid grid-cols-4 gap-1 lg:gap-3">
            {KATEGORI.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group flex flex-col items-center gap-2.5 rounded-2xl py-1 text-center lg:flex-row lg:gap-4 lg:p-3 lg:text-left lg:hover:bg-kabut">
                  <span className={cx("grid size-[60px] shrink-0 place-items-center rounded-full text-white transition-transform group-hover:-translate-y-0.5 lg:size-14", c.warna)}>
                    <Ikon nama={c.ikon} ukuran={26} />
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold leading-4 text-navy-900 lg:text-[16px] lg:leading-5">{c.label}</span>
                    <span className="hidden text-[13px] text-redup lg:block">{c.teks}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* ───────── Trip populer ───────── */}
      {populer.length > 0 && (
        <section aria-labelledby="judul-populer" className="pb-4 pt-9 lg:pt-16">
          <div className={wadah}>
            <JudulBagian id="judul-populer" judul="Trip populer" sub="Open trip dari Sorong, berangkat bareng rombongan kecil." href="/open-trip" tautan="Lihat semua" />
          </div>
          <ul className={cx(wadah, "rel-kartu mt-5 flex gap-4 overflow-x-auto pb-6 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible")}>
            {populer.map(({ trip, jadwal }) => (
              <li key={trip.id} className="w-[68%] max-w-[300px] shrink-0 sm:w-[40%] lg:w-auto lg:max-w-none">
                <KartuFoto trip={trip} jadwal={jadwal} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────── Banner private trip ───────── */}
      <section aria-labelledby="judul-private" className={cx(wadah, "pb-10 pt-2 lg:pb-16")}>
        <div className="relative isolate overflow-hidden rounded-[28px] bg-navy-900 text-white shadow-kartu">
          <img src="/foto/piaynemo-panorama.jpg" alt="" width={2000} height={766} loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center]" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-900/95 via-navy-900/70 via-45% to-navy-900/5" aria-hidden="true" />
          <div className="max-w-[68%] p-6 sm:max-w-[60%] lg:max-w-[560px] lg:p-12">
            <p className="skrip text-[24px] leading-7 text-emas-300 lg:text-[32px] lg:leading-9">Private trip</p>
            <h2 id="judul-private" className="mt-1 text-[24px] font-extrabold uppercase leading-[1.05] tracking-[-0.01em] lg:text-[42px]">
              Kapal sendiri, <span className="text-toska-300">jadwal sendiri</span>
            </h2>
            <p className="mt-2 hidden text-[16px] leading-6 text-white/80 sm:block">Untuk keluarga, bulan madu, kantor, dan komunitas. Rute dan tempo diatur sesuai rombonganmu.</p>
            {hargaPrivateTermurah != null && (
              <p className="mt-2 text-[13px] text-white/80 lg:text-[15px]">
                Mulai <strong className="angka text-[17px] font-extrabold text-white lg:text-[22px]">{rupiah(hargaPrivateTermurah)}</strong> /orang
              </p>
            )}
            <Link href="/private-trip" className="mt-4 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-[14px] font-bold text-navy-900 transition-colors hover:bg-toska-300 lg:mt-6 lg:min-h-12 lg:px-6 lg:text-[15px]">
              Rancang sekarang
              <Ikon nama="arrow" ukuran={18} className="shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── Jadwal terdekat ───────── */}
      <section aria-labelledby="judul-jadwal" className="bg-kabut py-10 lg:py-16">
        <div className={wadah}>
          <JudulBagian id="judul-jadwal" judul="Jadwal terdekat" sub="Sisa kursi diperbarui saat uang muka diterima." href="/open-trip" tautan="Semua jadwal" />
          {terdekat.length ? (
            <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:mt-7 lg:grid-cols-3 lg:gap-4">
              {terdekat.map((j, i) => {
                const t = tripById.get(j.tripId)!;
                const kursi = keadaanKursi(j.sisa, j.kuota);
                const [y, m, d] = j.mulai.split("-").map(Number);
                return (
                  <li key={j.id} className={cx(i >= 4 && "max-md:hidden", "relative flex items-center gap-4 rounded-[22px] bg-white p-3 pr-4 shadow-kartu ring-1 ring-black/5 transition-transform hover:-translate-y-0.5")}>
                    <div className="grid w-[62px] shrink-0 content-center rounded-2xl bg-toska-100 py-2.5 text-center text-toska-800">
                      <span className="angka text-[24px] font-extrabold leading-6">{d}</span>
                      <span className="text-[12px] font-bold uppercase tracking-wide">{BULAN[m - 1]}</span>
                      <span className="angka text-[11px] text-toska-700/80">{y}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[15px] font-extrabold leading-5 text-navy-900">
                        <Link href={`/open-trip/${t.slug}?jadwal=${j.id}`} className="bentang">
                          {namaPendek(t.nama)}
                        </Link>
                      </h3>
                      <p className="mt-0.5 text-[13px] text-redup">{durasiPendek(t.hari, t.malam)} · dari {t.titikKumpul}</p>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <span className={lencana(kursi.nada)}>
                          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                          {kursi.label}
                        </span>
                        <span className="angka text-[15px] font-extrabold text-toska-700">{rupiah(hargaDari(t, j))}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-5 rounded-[22px] bg-white px-5 py-6 text-[15px] text-redup shadow-kartu">
              Jadwal open trip berikutnya segera diumumkan.{" "}
              <a href={wa.href} {...atributLuar(wa.luar)} className="font-semibold text-toska-700 underline underline-offset-4">
                Tanya lewat WhatsApp
              </a>{" "}
              atau rancang private trip dengan tanggal pilihanmu.
            </p>
          )}
        </div>
      </section>

      {/* ───────── Kenapa Uwais ───────── */}
      <section aria-labelledby="judul-alasan" className="py-10 lg:py-16">
        <div className={wadah}>
          <JudulBagian id="judul-alasan" judul="Kenapa jalan bareng Uwais" sub={s.pendukung} />
          <ul className="mt-5 grid grid-cols-2 gap-3 lg:mt-7 lg:grid-cols-4 lg:gap-5">
            {alasan.map((a) => (
              <li key={a.judul} className="rounded-[22px] bg-white p-4 shadow-kartu ring-1 ring-black/5 lg:p-6">
                <span className={cx("grid size-11 place-items-center rounded-2xl lg:size-12", a.warna)}>
                  <Ikon nama={a.ikon} ukuran={22} />
                </span>
                <h3 className="mt-3 text-[15px] font-extrabold leading-5 text-navy-900 lg:mt-4 lg:text-[17px]">{a.judul}</h3>
                <p className="mt-1.5 text-[13px] leading-5 text-redup lg:text-[15px] lg:leading-6">{a.teks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Cara pesan ───────── */}
      <section aria-labelledby="judul-langkah" className="pb-10 lg:pb-16">
        <div className={wadah}>
          <div className="rounded-[28px] bg-linear-to-br from-toska-800 via-toska-700 to-navy-900 p-5 text-white shadow-kartu lg:p-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="skrip text-[22px] leading-7 text-toska-300 lg:text-[28px]">Mudah saja</p>
                <h2 id="judul-langkah" className="text-[21px] font-extrabold leading-7 lg:text-[30px] lg:leading-9">
                  Empat langkah ke Raja Ampat
                </h2>
              </div>
              <Link href="/cara-pesan" className="hidden min-h-11 shrink-0 items-center gap-1 text-[15px] font-bold text-toska-300 hover:text-white sm:inline-flex">
                Rincian pembayaran
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </div>
            <ol className="nomor-langkah mt-5 grid gap-3 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4 lg:gap-5">
              {langkah.map((l) => (
                <li key={l.judul} className="flex gap-3 rounded-[20px] bg-white/10 p-4 ring-1 ring-white/15 lg:flex-col lg:p-5">
                  <span className="angka-langkah grid size-10 shrink-0 place-items-center rounded-full bg-white text-[16px] font-extrabold text-toska-700" aria-hidden="true" />
                  <div>
                    <h3 className="text-[15px] font-bold leading-5 lg:text-[17px]">{l.judul}</h3>
                    <p className="mt-1 text-[13px] leading-5 text-white/75 lg:text-[15px] lg:leading-6">{l.teks}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/cara-pesan" className="mt-4 inline-flex min-h-11 items-center gap-1 text-[14px] font-bold text-toska-300 sm:hidden">
              Rincian pembayaran dan pembatalan
              <Ikon nama="arrow" ukuran={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── FAQ singkat ───────── */}
      {s.faq.length > 0 && (
        <section aria-labelledby="judul-faq" className="bg-kabut py-10 lg:py-16">
          <div className={cx(wadah, "grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-12")}>
            <div>
              <JudulBagian id="judul-faq" judul="Yang sering ditanyakan" sub="Belum terjawab? Admin kami membalas setiap hari." />
              <Link href="/faq" className="mt-4 hidden min-h-11 items-center gap-1 text-[15px] font-bold text-toska-700 hover:text-toska-800 lg:inline-flex">
                Semua pertanyaan
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </div>
            <div className="grid gap-3">
              {s.faq.slice(0, 4).map((f) => (
                <details key={f.t} className="group rounded-[20px] bg-white shadow-kecil ring-1 ring-black/5">
                  <summary className="flex min-h-14 items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-navy-900 lg:text-[16px]">
                    {f.t}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-toska-100 text-toska-700">
                      <Ikon nama="chevron" ukuran={18} className="putar transition-transform" />
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-6 text-redup">{f.j}</p>
                </details>
              ))}
              <Link href="/faq" className="inline-flex min-h-11 items-center gap-1 text-[14px] font-bold text-toska-700 lg:hidden">
                Semua pertanyaan
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ───────── Ajakan ───────── */}
      <section className="py-10 lg:py-16">
        <div className={wadah}>
          <div className="flex flex-col items-center rounded-[28px] bg-white px-5 py-8 text-center shadow-kartu ring-1 ring-black/5 lg:flex-row lg:gap-10 lg:px-12 lg:py-10 lg:text-left">
            <LogoLengkap className="h-32 w-auto lg:h-40" />
            <div className="mt-4 flex-1 lg:mt-0">
              <h2 className="text-[24px] font-extrabold leading-8 text-navy-900 lg:text-[32px] lg:leading-10">
                Raja Ampat, <span className="text-toska-600">bersama Uwais.</span>
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-[15px] leading-6 text-redup lg:mx-0 lg:text-[17px] lg:leading-7">
                Ceritakan rencanamu — tanggal, jumlah peserta, dan apa yang ingin kamu lihat. Kami bantu atur sisanya.
              </p>
            </div>
            <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:mt-0 lg:flex-col">
              <a href={wa.href} {...atributLuar(wa.luar)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-wa px-6 text-[15px] font-bold text-white transition-colors hover:bg-navy-900">
                <IkonWa ukuran={20} />
                Chat WhatsApp
              </a>
              <Link href="/open-trip" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-toska-100 px-6 text-[15px] font-bold text-toska-800 transition-colors hover:bg-toska-300">
                Lihat jadwal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
