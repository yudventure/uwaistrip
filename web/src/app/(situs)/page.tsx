import Link from "next/link";

import { DESTINASI } from "@/data/contoh";
import { Foto } from "@/components/situs/foto";
import { cx, lencana, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, IkonWa, type NamaIkon } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatKatalog, muatSitus } from "@/components/situs/muat";
import { bisaDipesan, hargaDari, jadwalTrip } from "@/components/situs/util-trip";
import { atributLuar, tautanWa } from "@/components/situs/wa";
import { durasiPendek, keadaanKursi, rupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default async function Beranda() {
  const [s, k] = await Promise.all([muatSitus(), muatKatalog()]);
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya soal trip Raja Ampat.");
  const tripById = new Map(k.trip.map((t) => [t.id, t]));
  const terdekat = k.trip
    .flatMap((t) => jadwalTrip(t, k.jadwal))
    .filter(bisaDipesan)
    .sort((a, b) => a.mulai.localeCompare(b.mulai))
    .slice(0, 6);
  const hargaOpenTermurah = k.trip.length ? Math.min(...k.trip.map((t) => t.harga)) : null;
  const hargaPrivateTermurah = k.paket.length ? Math.min(...k.paket.map((p) => p.hargaDari)) : null;
  const kuotaMaks = k.trip.length ? Math.max(...k.trip.map((t) => t.kuota)) : 12;

  const alasan: { ikon: NamaIkon; judul: string; teks: string }[] = [
    { ikon: "compass", judul: "Pemandu lokal", teks: "Trip dipandu orang yang tumbuh di Raja Ampat: tahu titik snorkeling terbaik, jam air surut, dan kampung yang ramah dikunjungi." },
    { ikon: "tag", judul: "Harga jelas di awal", teks: "Yang termasuk dan tidak termasuk tertulis di setiap trip. Tidak ada biaya kejutan saat sudah di Sorong." },
    { ikon: "calendar", judul: "Jadwal pasti", teks: "Tanggal open trip diumumkan jauh hari, lengkap dengan sisa kursi, supaya kamu bisa memesan tiket pesawat dengan tenang." },
    { ikon: "shield", judul: "Keselamatan dulu", teks: "Pelampung untuk semua peserta, dan rute disesuaikan dengan cuaca. Kami tidak memaksakan perjalanan saat laut berombak." },
  ];

  const langkah = [
    { judul: "Pilih trip dan tanggal", teks: "Lihat jadwal open trip atau ceritakan rencana private trip-mu." },
    { judul: "Kirim pesanan lewat WhatsApp", teks: "Pesanmu langsung tercatat dan admin membalas dengan rincian." },
    { judul: `Bayar DP ${s.dpPersen}%`, teks: "Kursi aman setelah uang muka diterima. Bukti bayar dikirim lewat chat." },
    { judul: "Lunasi, lalu berangkat", teks: `Pelunasan paling lambat ${s.pelunasanHari} hari sebelum berangkat. Sampai jumpa di Sorong!` },
  ];

  return (
    <>
      {/* Hero: logo utama asli, tanpa diubah */}
      <section className="bg-white">
        <div className={cx(wadah, "grid max-w-[1280px] items-center gap-6 pb-10 pt-6 lg:grid-cols-[minmax(0,500px)_1fr] lg:gap-14 lg:pb-14 lg:pt-8")}>
          <img
            src="/brand/uwais-logo-original.png"
            alt="Logo Uwais Raja Ampat Trip"
            width={1080}
            height={1080}
            fetchPriority="high"
            className="mx-auto block h-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[500px]"
          />
          <div className="text-center lg:text-left">
            <p className="eyebrow">Open Trip · Private Trip</p>
            <h1 className="judul-display mt-3 text-[40px] leading-[46px] text-navy-700 sm:text-[56px] sm:leading-[62px] xl:text-[64px] xl:leading-[70px]">{s.heroJudul}</h1>
            <img src="/brand/ornament-divider.svg" alt="" width={220} height={16} className="mx-auto my-5 h-4 w-[200px] lg:mx-0" />
            <p className="mx-auto max-w-xl text-[17px] leading-7 text-redup sm:text-[19px] sm:leading-[30px] lg:mx-0">{s.heroLead}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/open-trip" className={tombol.utama}>
                Lihat jadwal open trip
              </Link>
              <Link href="/private-trip" className={tombol.garis}>
                Rancang private trip
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[15px] font-semibold text-tinta lg:justify-start">
              <li className="flex items-center gap-2">
                <Ikon nama="users" ukuran={18} className="text-laguna-600" />
                Pemandu lokal
              </li>
              <li className="flex items-center gap-2">
                <Ikon nama="tag" ukuran={18} className="text-laguna-600" />
                Harga jelas di awal
              </li>
              <li className="flex items-center gap-2">
                <Ikon nama="shield" ukuran={18} className="text-laguna-600" />
                Pasti berangkat
              </li>
            </ul>
          </div>
        </div>
      </section>

      <img src="/brand/wave-divider.svg" alt="" width={1440} height={120} className="ombak -mb-px h-14 sm:h-20" />

      {/* Jadwal terdekat */}
      <section className="di-navy bg-navy-700 py-14 sm:py-16" aria-labelledby="judul-jadwal">
        <div className={wadah}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <KepalaBagian eyebrow="Jadwal terdekat" judul="Berangkat bareng di open trip" id="judul-jadwal" gelap lead="Kursi terbatas di setiap keberangkatan. Sisa kursi di bawah diperbarui saat uang muka diterima." />
            <Link href="/open-trip" className={cx(tombol.hantu, "shrink-0")}>
              Semua jadwal
              <Ikon nama="arrow" ukuran={18} />
            </Link>
          </div>
          {terdekat.length ? (
            <ul className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {terdekat.map((j) => {
                const t = tripById.get(j.tripId)!;
                const kursi = keadaanKursi(j.sisa, j.kuota);
                const [y, m, d] = j.mulai.split("-").map(Number);
                return (
                  <li key={j.id} className="relative flex gap-4 rounded-2xl bg-white p-4 text-tinta shadow-sedang transition-transform hover:-translate-y-0.5">
                    <div className="grid w-16 shrink-0 content-center rounded-xl bg-laguna-100 py-2 text-center text-navy-700">
                      <span className="angka text-[26px] font-extrabold leading-7">{d}</span>
                      <span className="text-[13px] font-semibold uppercase tracking-wide">{BULAN[m - 1]}</span>
                      <span className="angka text-[11px] text-redup">{y}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold leading-6 text-navy-700">
                        <Link href={`/open-trip/${t.slug}?jadwal=${j.id}`} className="bentang">
                          {t.nama.replace(/^Open Trip /, "")}
                        </Link>
                      </h3>
                      <p className="mt-0.5 text-sm text-redup">
                        {durasiPendek(t.hari, t.malam)} · dari {t.titikKumpul}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className={lencana(kursi.nada)}>
                          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                          {kursi.label}
                        </span>
                        <span className="angka text-[15px] font-extrabold text-navy-700">{rupiah(hargaDari(t, j))}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-8 rounded-2xl bg-navy-900/50 px-5 py-6 text-[15px] text-di-navy">
              Jadwal open trip berikutnya segera diumumkan.{" "}
              <a href={wa.href} {...atributLuar(wa.luar)} className="font-semibold text-emas-300 underline underline-offset-4">
                Tanya lewat WhatsApp
              </a>{" "}
              atau rancang private trip dengan tanggal pilihanmu.
            </p>
          )}
        </div>
      </section>

      {/* Open vs private */}
      <section className="bg-gading py-16 sm:py-20" aria-labelledby="judul-pilih">
        <div className={wadah}>
          <KepalaBagian eyebrow="Dua cara berangkat" judul="Open trip atau private trip?" id="judul-pilih" tengah ornamen />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <article className="flex flex-col rounded-2xl border border-garis bg-white p-6 shadow-kecil sm:p-8">
              <span className={lencana("open")}>Open Trip</span>
              <h3 className="mt-4 text-2xl font-bold text-navy-700">Satu kapal, banyak cerita.</h3>
              <p className="mt-2 text-[15px] leading-6 text-redup">Bergabung dengan peserta lain di jadwal tetap. Cocok untuk solo traveler, pasangan, dan rombongan kecil.</p>
              <ul className="mt-5 grid gap-2.5 text-[15px]">
                {["Tanggal dan rute sudah ditentukan", `Rombongan maksimal ${kuotaMaks} orang`, "Biaya per orang lebih ringan", "Kamar berbagi sesama peserta"].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <Ikon nama="check" ukuran={18} className="mt-0.5 text-sukses" />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-7">
                {hargaOpenTermurah != null && (
                  <p className="text-sm text-redup">
                    Mulai
                    <span className="block whitespace-nowrap">
                      <span className="angka text-[22px] font-extrabold text-navy-700">{rupiah(hargaOpenTermurah)}</span> /orang
                    </span>
                  </p>
                )}
                <Link href="/open-trip" className={tombol.utama}>
                  Lihat jadwal
                </Link>
              </div>
            </article>
            <article className="flex flex-col rounded-2xl border border-garis bg-white p-6 shadow-kecil sm:p-8">
              <span className={lencana("private")}>Private Trip</span>
              <h3 className="mt-4 text-2xl font-bold text-navy-700">Raja Ampat, dengan caramu.</h3>
              <p className="mt-2 text-[15px] leading-6 text-redup">Satu kapal dan pemandu hanya untuk rombonganmu. Untuk keluarga, bulan madu, kantor, dan komunitas.</p>
              <ul className="mt-5 grid gap-2.5 text-[15px]">
                {["Tanggal bebas, rute disesuaikan", "Tempo santai, aman untuk anak dan orang tua", "Menu dan penginapan bisa diatur", "Penawaran tertulis sebelum membayar"].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <Ikon nama="check" ukuran={18} className="mt-0.5 text-sukses" />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-7">
                {hargaPrivateTermurah != null && (
                  <p className="text-sm text-redup">
                    Mulai
                    <span className="block whitespace-nowrap">
                      <span className="angka text-[22px] font-extrabold text-navy-700">{rupiah(hargaPrivateTermurah)}</span> /orang
                    </span>
                  </p>
                )}
                <Link href="/private-trip" className={tombol.garis}>
                  Rancang private trip
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Kenapa Uwais */}
      <section className="bg-white py-16 sm:py-20" aria-labelledby="judul-alasan">
        <div className={wadah}>
          <KepalaBagian eyebrow="Kenapa Uwais" judul="Perjalanan yang jujur sejak awal" id="judul-alasan" lead={s.pendukung} />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {alasan.map((a) => (
              <li key={a.judul} className="rounded-2xl border border-garis p-6">
                <span className="grid size-12 place-items-center rounded-xl bg-laguna-100 text-navy-700">
                  <Ikon nama={a.ikon} ukuran={24} />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-navy-700">{a.judul}</h3>
                <p className="mt-2 text-[15px] leading-6 text-redup">{a.teks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Destinasi */}
      <section className="bg-gading py-16 sm:py-20" aria-labelledby="judul-destinasi">
        <div className={wadah}>
          <KepalaBagian eyebrow="Destinasi" judul="Dari puncak karst hingga dasar laut" id="judul-destinasi" lead="Empat wilayah yang paling sering kami datangi. Rute tiap trip menyesuaikan musim dan cuaca." />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DESTINASI.map((d) => (
              <li key={d.nama}>
                <Foto posisi={d.posisi} bingkai="u" rasio="1 / 1" demo={s.demo} alt={`Ilustrasi ${d.nama}`} />
                <h3 className="judul-display mt-4 text-xl text-navy-700">{d.nama}</h3>
                <p className="mt-1.5 text-[15px] leading-6 text-redup">{d.teks}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cara pesan */}
      <section className="bg-white py-16 sm:py-20" aria-labelledby="judul-langkah">
        <div className={wadah}>
          <KepalaBagian eyebrow="Cara pesan" judul="Empat langkah ke Raja Ampat" id="judul-langkah" tengah ornamen />
          <ol className="nomor-langkah mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {langkah.map((l) => (
              <li key={l.judul} className="rounded-2xl bg-gading p-6">
                <span className="angka-langkah judul-display grid size-11 place-items-center rounded-full bg-navy-700 text-lg text-white" aria-hidden="true" />
                <h3 className="mt-4 text-[17px] font-bold text-navy-700">{l.judul}</h3>
                <p className="mt-2 text-[15px] leading-6 text-redup">{l.teks}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center">
            <Link href="/cara-pesan" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-700 underline decoration-emas-500 decoration-2 underline-offset-4">
              Rincian pembayaran dan pembatalan
              <Ikon nama="arrow" ukuran={18} />
            </Link>
          </p>
        </div>
      </section>

      {/* FAQ singkat */}
      {s.faq.length > 0 && (
        <section className="bg-gading py-16 sm:py-20" aria-labelledby="judul-faq">
          <div className={cx(wadah, "grid gap-10 lg:grid-cols-[1fr_1.4fr]")}>
            <KepalaBagian eyebrow="Pertanyaan" judul="Yang sering ditanyakan" id="judul-faq" lead="Belum terjawab? Admin kami membalas setiap hari.">
              <Link href="/faq" className={cx(tombol.garis, "mt-6")}>
                Semua pertanyaan
              </Link>
            </KepalaBagian>
            <div className="grid gap-3">
              {s.faq.slice(0, 4).map((f) => (
                <details key={f.t} className="group rounded-2xl border border-garis bg-white">
                  <summary className="flex min-h-14 items-center justify-between gap-4 px-5 py-4 text-left text-[16px] font-semibold text-navy-700">
                    {f.t}
                    <Ikon nama="chevron" ukuran={20} className="putar text-emas-500 transition-transform" />
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-6 text-redup">{f.j}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ajakan */}
      <section className="di-navy bg-navy-700 py-16">
        <div className={cx(wadah, "flex flex-col items-center text-center")}>
          <img src="/brand/uwais-monogram-ivory.svg" alt="" width={64} height={64} className="size-16" />
          <h2 className="judul-display mt-5 text-[30px] leading-9 text-white sm:text-[38px] sm:leading-[46px]">Raja Ampat, bersama Uwais.</h2>
          <p className="mt-3 max-w-xl text-[17px] leading-7 text-di-navy">Ceritakan rencanamu — tanggal, jumlah peserta, dan apa yang ingin kamu lihat. Kami bantu atur sisanya.</p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a href={wa.href} {...atributLuar(wa.luar)} className={tombol.wa}>
              <IkonWa ukuran={20} />
              Chat WhatsApp
            </a>
            <Link href="/open-trip" className={tombol.emas}>
              Lihat jadwal open trip
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
