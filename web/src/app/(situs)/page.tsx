import Link from "next/link";

import { cx, lencana, wadah } from "@/components/situs/gaya";
import { Ikon, type NamaIkon } from "@/components/situs/ikon";
import { KartuFoto, namaPendek } from "@/components/situs/kartu-trip";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { Pantai } from "@/components/situs/pantai";
import { berikutnya, bisaDipesan, hargaDari, jadwalMingguDepan, jadwalTrip, kapanBerangkat, keadaanJadwal, teksJoin } from "@/components/situs/util-trip";
import { atributLuar, tautanWa } from "@/components/situs/wa";
import { durasiPendek, hariIniWit, rentangTanggal, rupiah, rupiahRingkas } from "@/lib/format";

export const dynamic = "force-dynamic";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Empat foto mozaik hero: tinggi di kiri, tengah atas, tengah bawah, kanan. Berkasnya di public/foto. */
const MOZAIK = [
  { src: "/foto/hero-1.jpg", w: 600, h: 789, posisi: "18% 60%" },
  { src: "/foto/hero-2.jpg", w: 500, h: 703, posisi: "50% 45%" },
  { src: "/foto/hero-3.jpg", w: 560, h: 446, posisi: "50% 50%" },
  { src: "/foto/hero-4.jpg", w: 500, h: 684, posisi: "50% 60%" },
];

/** Empat pintasan di pita navy di bawah ombak hero. */
const KATEGORI: { href: string; label: string; teks: string; ikon: NamaIkon }[] = [
  { href: "/open-trip", label: "Open Trip", teks: "Jadwal & sisa kursi", ikon: "users" },
  { href: "/private-trip", label: "Private Trip", teks: "Kapal untukmu", ikon: "ship" },
  { href: "/panduan", label: "Panduan", teks: "Musim & persiapan", ikon: "compass" },
  { href: "/cara-pesan", label: "Cara Pesan", teks: "DP & pelunasan", ikon: "wallet" },
];

/** Judul bagian. `gelap`: dipakai di atas latar navy (teks terang). */
function JudulBagian({ id, judul, sub, href, tautan, gelap = false }: { id: string; judul: string; sub?: string; href?: string; tautan?: string; gelap?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className={cx("text-[21px] font-extrabold leading-7 tracking-[-0.01em] lg:text-[30px] lg:leading-9", gelap ? "text-white" : "text-navy-900")}>
          {judul}
        </h2>
        {sub && <p className={cx("mt-1 text-[14px] leading-5 lg:text-base", gelap ? "text-white/75" : "text-redup")}>{sub}</p>}
      </div>
      {href && tautan && (
        <Link
          href={href}
          className={cx("inline-flex min-h-11 shrink-0 items-center gap-1 text-[14px] font-bold lg:text-[15px]", gelap ? "text-toska-300 hover:text-white" : "text-toska-700 hover:text-toska-800")}
        >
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
  /* Jadwal terdekat: keberangkatan terdekat tiap trip dulu, supaya trip mingguan
     (One Day Trip) tidak memenuhi daftar, lalu sisanya diisi tanggal berikutnya. */
  const bisa = semuaJadwal.filter(bisaDipesan).sort((a, b) => a.mulai.localeCompare(b.mulai));
  const pertama = k.trip.map((t) => bisa.find((j) => j.tripId === t.id)).filter((j) => j != null);
  const terdekat = [...pertama, ...bisa.filter((j) => !pertama.includes(j))].slice(0, 6).sort((a, b) => a.mulai.localeCompare(b.mulai));
  /* Pintasan di hero: keberangkatan terdekat mulai minggu depan (lihat jadwalMingguDepan). */
  const hariIni = hariIniWit();
  const jadwalHero = jadwalMingguDepan(semuaJadwal, hariIni);
  const tripHero = jadwalHero ? tripById.get(jadwalHero.tripId) : undefined;
  const kursi = jadwalHero && tripHero ? keadaanJadwal(tripHero.minimal, jadwalHero) : null;
  const kursiHero =
    kursi?.kode === "sedikit" || kursi?.kode === "pasti"
      ? kursi.label.toLowerCase()
      : kursi?.kode === "cari" && jadwalHero && jadwalHero.terisi > 0
        ? teksJoin(jadwalHero.terisi)
        : "kursi masih tersedia";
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
      {/* ───────── Hero: teks dan bilah jadwal di kiri, mozaik foto di kanan, ombak di dasar ───────── */}
      <div className="lipatan">
        <section aria-labelledby="judul-hero" className="hero">
          <div className={cx(wadah, "hero__isi")}>
            <div className="hero__teks">
              <p className="skrip text-[30px] leading-9 text-emas-700 lg:text-[38px] lg:leading-[46px]">Jelajahi pesona</p>
              <h1 id="judul-hero" className="hero__judul mt-1 font-extrabold uppercase text-navy-900">
                {kata.join(" ")}
                {akhir && <span className="block text-toska-600">{akhir}</span>}
              </h1>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-6 text-tinta/85 lg:max-w-[44ch] lg:text-[17px] lg:leading-7">{s.heroLead}</p>
            </div>

            <div className="mozaik" role="img" aria-label="Laguna toska dan gugusan pulau karst Piaynemo, Raja Ampat">
              <span className="mozaik__noda" />
              {MOZAIK.map((f, i) => (
                <span key={f.src} className={`mozaik__ubin m${i + 1}`}>
                  <img src={f.src} alt="" width={f.w} height={f.h} fetchPriority={i === 0 ? "high" : undefined} style={{ objectPosition: f.posisi }} />
                </span>
              ))}
            </div>

            {/* Bilah jadwal: keberangkatan open trip terdekat, seluruh kartunya satu tautan */}
            <Link href={jadwalHero && tripHero ? `/open-trip/${tripHero.slug}?jadwal=${jadwalHero.id}` : "/open-trip"} className="bilah-trip">
              <span className="bilah-trip__baris">
                <span className="bilah-trip__f bilah-trip__f--tgl">
                  <span className="bilah-trip__label">
                    <Ikon nama="calendar" ukuran={15} />
                    Berangkat
                  </span>
                  <span className="bilah-trip__nilai">{jadwalHero ? rentangTanggal(jadwalHero.mulai, jadwalHero.selesai).replace(/ \d{4}/g, "") : "Segera diumumkan"}</span>
                </span>
                <span className="bilah-trip__f bilah-trip__f--trip">
                  <span className="bilah-trip__label">
                    <Ikon nama="compass" ukuran={15} />
                    Open trip
                  </span>
                  <span className="bilah-trip__nilai">{tripHero ? namaPendek(tripHero.nama) : "Raja Ampat"}</span>
                </span>
                {jadwalHero && tripHero && (
                  <span className="bilah-trip__f bilah-trip__f--harga">
                    <span className="bilah-trip__label">
                      <Ikon nama="tag" ukuran={15} />
                      Per orang
                    </span>
                    <span className="bilah-trip__nilai angka">Rp {rupiahRingkas(hargaDari(tripHero, jadwalHero))}</span>
                  </span>
                )}
              </span>
              <span className="bilah-trip__kaki">
                <span className="bilah-trip__catatan">
                  {jadwalHero && tripHero
                    ? `Open trip terdekat · berangkat ${kapanBerangkat(jadwalHero.mulai, hariIni)} · ${kursiHero}`
                    : "Jadwal open trip berikutnya sedang disusun."}
                </span>
                <span className="bilah-trip__aksi">
                  Lihat trip
                  <Ikon nama="arrow" ukuran={18} />
                </span>
              </span>
            </Link>
          </div>

          <Pantai />
        </section>

        {/* Pintasan: pita navy tempat ombak hero berakhir */}
        <nav aria-label="Pintasan" className="di-navy bg-navy-900 text-white">
          <ul className={cx(wadah, "grid grid-cols-4 gap-1 pb-7 pt-3 lg:gap-6 lg:pb-9 lg:pt-4")}>
            {KATEGORI.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group flex flex-col items-center gap-2.5 rounded-2xl py-1 text-center lg:flex-row lg:gap-4 lg:text-left">
                  <span className="grid size-[54px] shrink-0 place-items-center rounded-full bg-white/[.07] text-emas-300 ring-1 ring-inset ring-emas-300/35 transition-colors group-hover:bg-emas-300 group-hover:text-navy-900">
                    <Ikon nama={c.ikon} ukuran={25} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold leading-4 text-white lg:text-[17px] lg:leading-6">{c.label}</span>
                    <span className="hidden text-[13.5px] leading-5 text-white/65 lg:block">{c.teks}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* ───────── Trip populer ───────── */}
      {populer.length > 0 && (
        <section aria-labelledby="judul-populer" className="latar-populer pb-4">
          {/* Latar menyambung dari pita navy di atasnya, lalu memudar ke putih seperti bagian di bawahnya. */}
          <div className={wadah}>
            <div className="border-t border-white/10 pt-7 lg:pt-10">
              <JudulBagian id="judul-populer" judul="Trip populer" sub="Open trip dari Sorong: pulang hari atau bermalam." href="/open-trip" tautan="Lihat semua" gelap />
            </div>
          </div>
          <ul className={cx(wadah, "rel-kartu mt-5 flex gap-4 overflow-x-auto pb-6 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible")}>
            {populer.map(({ trip, jadwal }, i) => (
              <li key={trip.id} className={cx("w-[68%] max-w-[300px] shrink-0 sm:w-[40%] lg:w-auto lg:max-w-none", i >= 3 && "lg:hidden")}>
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
      <section aria-labelledby="judul-jadwal" className="pb-10 lg:pb-16">
        <div className={wadah}>
          <JudulBagian id="judul-jadwal" judul="Jadwal terdekat" sub="Jumlah yang sudah join diperbarui saat uang muka diterima." href="/open-trip" tautan="Semua jadwal" />
          {terdekat.length ? (
            <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:mt-7 lg:grid-cols-3 lg:gap-4">
              {terdekat.map((j, i) => {
                const t = tripById.get(j.tripId)!;
                const kursi = keadaanJadwal(t.minimal, j);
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
      <section aria-labelledby="judul-alasan" className="pb-10 lg:pb-16">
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
    </>
  );
}
