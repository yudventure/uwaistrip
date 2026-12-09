import type { Metadata } from "next";
import Link from "next/link";

import { cx, tombol, wadah } from "@/components/situs/gaya";
import { Ikon, IkonWa } from "@/components/situs/ikon";
import { KepalaBagian } from "@/components/situs/kepala-bagian";
import { muatSitus } from "@/components/situs/muat";
import { akunSosial } from "@/components/situs/sosial";
import { atributLuar, tautanWa } from "@/components/situs/wa";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cara Pesan & Pembayaran",
  description: "Cara memesan open trip dan private trip Raja Ampat di Uwais: pilih jadwal, kirim lewat WhatsApp, bayar uang muka, lalu lunasi sebelum berangkat.",
};

export default async function HalamanCaraPesan() {
  const s = await muatSitus();
  const wa = tautanWa(s, "Halo Uwais, saya mau tanya cara pesan trip.");
  const langkah = [
    { judul: "Pilih trip dan tanggal", teks: "Untuk open trip, pilih jadwal dan jumlah peserta di halaman trip. Untuk private trip, isi formulir rancangan perjalanan." },
    { judul: "Kirim lewat WhatsApp", teks: "Pesananmu tercatat dengan kode pesanan, lalu WhatsApp terbuka dengan pesan yang sudah terisi. Tinggal tekan kirim." },
    { judul: "Terima rincian dari admin", teks: "Admin membalas dengan konfirmasi kursi (open trip) atau penawaran tertulis (private trip), beserta nomor rekening." },
    { judul: `Bayar DP ${s.dpPersen}%`, teks: "Kirim bukti transfer di chat yang sama. Kursi atau tanggalmu aman setelah DP diterima." },
    { judul: "Lunasi dan siapkan perjalanan", teks: `Pelunasan paling lambat ${s.pelunasanHari} hari sebelum berangkat. Kami kirim daftar persiapan dan titik kumpul.` },
  ];
  const kontak = [
    s.waNomor && { ikon: <IkonWa ukuran={20} />, label: "WhatsApp", isi: s.waTampil, href: wa.href, luar: true },
    s.email && { ikon: <Ikon nama="mail" ukuran={20} />, label: "Email", isi: s.email, href: `mailto:${s.email}`, luar: false },
    ...akunSosial(s)
      .filter((a) => a.href)
      .map((a) => ({ ikon: <Ikon nama={a.ikon} ukuran={20} />, label: a.label, isi: a.tampil, href: a.href, luar: true })),
    (s.alamat || s.area) && { ikon: <Ikon nama="pin" ukuran={20} />, label: "Lokasi", isi: s.alamat || s.area, href: "", luar: false },
    s.jam && { ikon: <Ikon nama="clock" ukuran={20} />, label: "Jam layanan", isi: s.jam, href: "", luar: false },
  ].filter(Boolean) as { ikon: React.ReactNode; label: string; isi: string; href: string; luar: boolean }[];

  return (
    <>
      <section className="border-b border-garis bg-kabut">
        <div className={cx(wadah, "py-12 sm:py-14")}>
          <nav aria-label="Lokasi halaman" className="mb-5 text-sm text-redup">
            <Link href="/" className="hover:text-navy-700 hover:underline">
              Beranda
            </Link>{" "}
            / <span className="text-tinta">Cara Pesan</span>
          </nav>
          <KepalaBagian tingkat="h1" eyebrow="Cara pesan" judul="Pesan dalam lima langkah" lead="Semua lewat WhatsApp, dengan kode pesanan yang tercatat. Tidak ada pembayaran sebelum kamu menerima rincian dari admin." />
        </div>
      </section>

      <section className="bg-white py-14" aria-label="Langkah pemesanan">
        <div className={cx(wadah, "max-w-[880px]")}>
          <ol className="nomor-langkah grid gap-4">
            {langkah.map((l) => (
              <li key={l.judul} className="flex gap-4 rounded-2xl border border-garis p-5 sm:p-6">
                <span className="angka-langkah judul-display grid size-11 shrink-0 place-items-center rounded-full bg-navy-700 text-lg text-white" aria-hidden="true" />
                <div>
                  <h2 className="text-[17px] font-bold text-navy-700">{l.judul}</h2>
                  <p className="mt-1.5 text-[15px] leading-6 text-redup">{l.teks}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-kabut py-14" aria-labelledby="judul-bayar">
        <div className={cx(wadah, "grid gap-6 lg:grid-cols-2")}>
          <div className="rounded-2xl bg-white p-6 sm:p-8">
            <h2 id="judul-bayar" className="flex items-center gap-2.5 text-xl font-bold text-navy-700">
              <Ikon nama="wallet" ukuran={22} />
              Pembayaran
            </h2>
            <dl className="mt-5 grid gap-4 text-[15px]">
              <div className="flex justify-between gap-4 border-b border-garis pb-3">
                <dt className="text-redup">Uang muka (DP)</dt>
                <dd className="font-bold text-tinta">{s.dpPersen}% dari total</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-garis pb-3">
                <dt className="text-redup">Pelunasan</dt>
                <dd className="text-right font-bold text-tinta">Paling lambat H-{s.pelunasanHari}</dd>
              </div>
            </dl>
            <h3 className="mt-6 text-sm font-bold uppercase tracking-[.12em] text-emas-700">Rekening</h3>
            {s.rekening.length ? (
              <ul className="mt-3 grid gap-3">
                {s.rekening.map((r) => (
                  <li key={`${r.bank}${r.nomor}`} className="flex gap-3 rounded-xl bg-kabut p-4">
                    <Ikon nama="bank" ukuran={20} className="mt-0.5 text-navy-700" />
                    <div className="text-[15px]">
                      <p className="font-bold text-tinta">{r.bank}</p>
                      <p className="angka text-lg font-extrabold tracking-wide text-navy-700">{r.nomor}</p>
                      {r.nama && <p className="text-redup">a.n. {r.nama}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[15px] leading-6 text-redup">Nomor rekening dikirim admin lewat WhatsApp bersama rincian pesananmu.</p>
            )}
            <p className="mt-4 text-[13px] leading-5 text-redup">Transfer hanya ke rekening atas nama yang disebutkan admin resmi Uwais. Kalau ragu, tanyakan lewat nomor WhatsApp di halaman ini.</p>
          </div>
          <div className="rounded-2xl bg-white p-6 sm:p-8">
            <h2 className="flex items-center gap-2.5 text-xl font-bold text-navy-700">
              <Ikon nama="calendar" ukuran={22} />
              Pembatalan & cuaca
            </h2>
            {s.kebijakanBatal && <p className="mt-5 text-[15px] leading-6 text-tinta">{s.kebijakanBatal}</p>}
            <p className="mt-4 text-[15px] leading-6 text-tinta">
              Bila laut terlalu berombak, kami memindahkan rute ke sisi yang lebih tenang atau menggeser urutan kunjungan. Keselamatan peserta selalu didahulukan.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6">
              <Link href="/kebijakan-refund-reschedule" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-700 underline underline-offset-4">
                Kebijakan refund & reschedule
                <Ikon nama="arrow" ukuran={16} />
              </Link>
              <Link href="/faq" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-700 underline underline-offset-4">
                Pertanyaan lain
                <Ikon nama="arrow" ukuran={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="kontak" className="scroll-mt-24 bg-white py-14" aria-labelledby="judul-kontak">
        <div className={wadah}>
          <KepalaBagian eyebrow="Kontak" judul="Hubungi kami" id="judul-kontak" lead={s.jam ? `Admin membalas ${s.jam.charAt(0).toLowerCase()}${s.jam.slice(1)}.` : undefined} />
          {kontak.length ? (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {kontak.map((k) => (
                <li key={k.label} className="flex gap-3 rounded-2xl border border-garis p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-toska-100 text-navy-700">{k.ikon}</span>
                  <div className="min-w-0">
                    <p className="text-sm text-redup">{k.label}</p>
                    {k.href ? (
                      <a href={k.href} {...atributLuar(k.luar)} className="break-words text-[16px] font-bold text-navy-700 hover:underline">
                        {k.isi}
                      </a>
                    ) : (
                      <p className="text-[16px] font-bold text-tinta">{k.isi}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          {!s.waNomor && <p className="mt-6 rounded-2xl bg-kabut px-5 py-4 text-[15px] text-redup">Nomor WhatsApp resmi segera diumumkan di halaman ini.</p>}
          {s.waNomor && (
            <a href={wa.href} {...atributLuar(wa.luar)} className={cx(tombol.wa, "mt-8")}>
              <IkonWa ukuran={20} />
              Chat WhatsApp sekarang
            </a>
          )}
        </div>
      </section>
    </>
  );
}
