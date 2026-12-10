"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";

import {
  hariIniWit,
  rentangHari,
  rupiah,
  tambahHari,
  tanggalPanjang,
  waLink,
} from "@/lib/format";
import type { Rekening } from "@/lib/tipe";
import { cx, label, masukan, penuh, tombol } from "../situs/gaya";
import { Ikon, IkonWa } from "../situs/ikon";
import { sumberDari } from "./sumber";

export type JadwalCheckout = {
  id: string;
  mulai: string;
  selesai: string;
  harga: number;
  sisa: number;
};

type Hasil = {
  kode: string | null;
  tersimpan: boolean;
  pax: number;
  nama: string;
  total: number;
  dp: number;
};

const kunciSimpan = (id: string) => `uwais:bayar:${id}`;

/** Salin ke papan klip, dengan cadangan untuk peramban di dalam aplikasi (Instagram, TikTok). */
async function salin(teks: string) {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = teks;
    t.setAttribute("readonly", "");
    t.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

function TombolSalin({ teks, label: lbl }: { teks: string; label: string }) {
  const [sudah, setSudah] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await salin(teks)) {
          setSudah(true);
          setTimeout(() => setSudah(false), 1800);
        }
      }}
      aria-label={sudah ? `${lbl} disalin` : `Salin ${lbl}`}
      className={cx(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold ring-1 transition-colors",
        sudah
          ? "bg-sukses-lembut text-sukses ring-sukses/30"
          : "bg-white text-toska-700 ring-toska-600/40 hover:bg-toska-100",
      )}
    >
      {sudah && <Ikon nama="check" ukuran={15} />}
      {sudah ? "Disalin" : "Salin"}
    </button>
  );
}

/**
 * Pesan & bayar satu keberangkatan, dua langkah:
 * 1. jumlah peserta dan data pemesan, dengan total dan DP yang selalu terlihat di bawah;
 * 2. pembayaran: kode pesanan, jumlah DP, rekening (dari dashboard → Website), lalu kirim
 *    bukti transfer lewat WhatsApp. Tanpa rekening, admin mengirimnya lewat WhatsApp.
 *
 * Pesanan dikirim ke /api/publik/pesan (sama dengan panel pesan di halaman trip).
 * Langkah pembayaran disimpan di sessionStorage, jadi tetap ada setelah pengunjung
 * kembali dari WhatsApp atau halaman dimuat ulang.
 */
export function Checkout({
  ringkasan,
  tanggalLain,
  jadwal,
  tripNama,
  dpPersen,
  pelunasanHari,
  waNomor,
  rekening,
  dari,
}: {
  /** Ringkasan trip dan tanggal lain (dari server); hanya tampil di langkah 1. */
  ringkasan: React.ReactNode;
  tanggalLain?: React.ReactNode;
  jadwal: JadwalCheckout;
  tripNama: string;
  dpPersen: number;
  pelunasanHari: number;
  waNomor: string;
  rekening: Rekening[];
  dari: string;
}) {
  const id = useId();
  const maks = Math.max(1, Math.min(jadwal.sisa, 10));
  const [pax, setPax] = useState(1);
  const [f, setF] = useState({
    nama: "",
    telepon: "",
    email: "",
    catatan: "",
    situs_web: "",
  });
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);

  useEffect(() => {
    try {
      const h = sessionStorage.getItem(kunciSimpan(jadwal.id));
      if (h) setHasil(JSON.parse(h) as Hasil);
    } catch {}
  }, [jadwal.id]);

  useEffect(() => {
    if (hasil) window.scrollTo({ top: 0, behavior: "instant" });
  }, [hasil]);

  const total = jadwal.harga * pax;
  const dp = Math.round((total * dpPersen) / 100);
  const tanggal = rentangHari(jadwal.mulai, jadwal.selesai);
  const batasLunas = tambahHari(jadwal.mulai, -pelunasanHari);
  const teksLunas = `Sisanya dibayar paling lambat H-${pelunasanHari}${batasLunas > hariIniWit() ? ` (${tanggalPanjang(batasLunas)})` : ""}.`;

  async function lanjut(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    if (!f.nama.trim()) return setGalat("Isi nama lengkap.");
    if (f.telepon.replace(/\D/g, "").length < 8)
      return setGalat("Isi nomor WhatsApp yang aktif.");
    setKirim(true);
    try {
      const r = await fetch("/api/publik/pesan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis: "open",
          keberangkatanId: jadwal.id,
          pax,
          ...f,
          sumber: sumberDari(dari),
        }),
      });
      const d = (await r.json().catch(() => ({}))) as {
        galat?: string;
        kode?: string | null;
        tersimpan?: boolean;
        total?: number | null;
      };
      if (!r.ok || d.galat)
        return setGalat(
          d.galat ||
            "Pesanan belum terkirim. Coba lagi, atau chat kami lewat WhatsApp.",
        );
      const t = typeof d.total === "number" && d.total > 0 ? d.total : total;
      const h: Hasil = {
        kode: d.kode ?? null,
        tersimpan: Boolean(d.tersimpan),
        pax,
        nama: f.nama.trim(),
        total: t,
        dp: Math.round((t * dpPersen) / 100),
      };
      try {
        sessionStorage.setItem(kunciSimpan(jadwal.id), JSON.stringify(h));
      } catch {}
      setHasil(h);
    } catch {
      setGalat("Koneksi terputus. Coba lagi sebentar lagi.");
    } finally {
      setKirim(false);
    }
  }

  if (hasil)
    return (
      <Bayar
        hasil={hasil}
        tripNama={tripNama}
        tanggal={tanggal}
        dpPersen={dpPersen}
        teksLunas={teksLunas}
        waNomor={waNomor}
        rekening={rekening}
        dari={dari}
        idJadwal={jadwal.id}
      />
    );

  return (
    <>
      {ringkasan}
      {tanggalLain}
      <form
        onSubmit={lanjut}
        noValidate
        aria-labelledby={`${id}-judul`}
        className="mt-5 pb-24"
      >
        <Langkah ke={1} />
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-kecil ring-1 ring-garis/70">
          <h2
            id={`${id}-judul`}
            className="text-[18px] font-bold text-navy-900"
          >
            Data pemesan
          </h2>

          <div className="mt-4">
            <span className={label} id={`${id}-pax`}>
              Jumlah peserta
            </span>
            <div
              className="flex items-center gap-3"
              role="group"
              aria-labelledby={`${id}-pax`}
            >
              <button
                type="button"
                onClick={() => setPax(Math.max(1, pax - 1))}
                disabled={pax <= 1}
                aria-label="Kurangi peserta"
                className="grid size-11 place-items-center rounded-full border border-garis text-navy-700 transition-colors hover:bg-toska-100 disabled:opacity-40"
              >
                <Ikon nama="minus" ukuran={18} />
              </button>
              <output
                className="angka w-10 text-center text-[22px] font-extrabold text-navy-900"
                aria-live="polite"
              >
                {pax}
              </output>
              <button
                type="button"
                onClick={() => setPax(Math.min(maks, pax + 1))}
                disabled={pax >= maks}
                aria-label="Tambah peserta"
                className="grid size-11 place-items-center rounded-full border border-garis text-navy-700 transition-colors hover:bg-toska-100 disabled:opacity-40"
              >
                <Ikon nama="plus" ukuran={18} />
              </button>
              <span className="text-[14px] text-redup">
                orang{jadwal.sisa <= 10 ? ` · sisa ${jadwal.sisa} kursi` : ""}
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            <div>
              <label htmlFor={`${id}-nama`} className={label}>
                Nama lengkap
              </label>
              <input
                id={`${id}-nama`}
                className={masukan}
                autoComplete="name"
                value={f.nama}
                onChange={(e) => setF({ ...f, nama: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor={`${id}-tel`} className={label}>
                Nomor WhatsApp
              </label>
              <input
                id={`${id}-tel`}
                className={masukan}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0812…"
                value={f.telepon}
                onChange={(e) => setF({ ...f, telepon: e.target.value })}
                required
              />
            </div>
            <details className="group rounded-xl border border-garis">
              <summary className="flex min-h-12 items-center justify-between px-3.5 text-[14px] font-semibold text-navy-700">
                Email dan catatan (opsional)
                <Ikon
                  nama="chevron"
                  ukuran={18}
                  className="putar transition-transform"
                />
              </summary>
              <div className="grid gap-4 px-3.5 pb-4">
                <div>
                  <label htmlFor={`${id}-email`} className={label}>
                    Email
                  </label>
                  <input
                    id={`${id}-email`}
                    className={masukan}
                    type="email"
                    autoComplete="email"
                    value={f.email}
                    onChange={(e) => setF({ ...f, email: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-catatan`} className={label}>
                    Catatan
                  </label>
                  <textarea
                    id={`${id}-catatan`}
                    className={cx(masukan, "min-h-24 py-3")}
                    placeholder="Contoh: 1 peserta vegetarian"
                    value={f.catatan}
                    onChange={(e) => setF({ ...f, catatan: e.target.value })}
                  />
                </div>
              </div>
            </details>
            <div className="hidden" aria-hidden="true">
              <label htmlFor={`${id}-web`}>Situs web</label>
              <input
                id={`${id}-web`}
                tabIndex={-1}
                autoComplete="off"
                value={f.situs_web}
                onChange={(e) => setF({ ...f, situs_web: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-3xl bg-white p-5 shadow-kecil ring-1 ring-garis/70">
          <h2 className="text-[18px] font-bold text-navy-900">Rincian harga</h2>
          <dl className="mt-3 grid gap-2 text-[15px]">
            <div className="flex justify-between gap-3">
              <dt className="text-redup">
                {rupiah(jadwal.harga)} × {pax} orang
              </dt>
              <dd className="angka font-semibold text-tinta">
                {rupiah(total)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-garis pt-2">
              <dt className="font-semibold text-navy-900">
                Bayar sekarang (DP {dpPersen}%)
              </dt>
              <dd className="angka font-extrabold text-toska-700">
                {rupiah(dp)}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-[13px] leading-5 text-redup">{teksLunas}</p>
        </div>

        {galat && (
          <p
            className="mt-4 flex gap-2 rounded-xl bg-bahaya-lembut px-4 py-3 text-sm font-medium text-bahaya"
            role="alert"
          >
            <Ikon nama="info" ukuran={18} className="mt-0.5" />
            {galat}
          </p>
        )}

        <p className="mt-4 px-1 text-center text-[13px] leading-5 text-redup">
          Dengan lanjut, kamu setuju dengan{" "}
          <a
            href="/kebijakan-refund-reschedule"
            target="_blank"
            rel="noopener"
            className="font-semibold text-toska-700 underline underline-offset-2"
          >
            kebijakan refund &amp; reschedule
          </a>
          .
        </p>

        {/* Bilah bawah: DP dan tombol lanjut selalu terlihat, sejak halaman dibuka. */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-white/95 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgb(6_31_61/0.18)] backdrop-blur">
          <div className="mx-auto flex w-full max-w-[600px] items-center justify-between gap-4 px-5">
            <p className="min-w-0 text-[12.5px] leading-4 text-redup">
              DP {dpPersen}%
              <span className="angka block text-[19px] font-extrabold leading-6 text-navy-900">
                {rupiah(dp)}
              </span>
              <span className="angka">Total {rupiah(total)}</span>
            </p>
            <button
              type="submit"
              disabled={kirim}
              className={cx(tombol.utama, "shrink-0 disabled:opacity-60")}
            >
              {kirim ? "Memproses…" : "Lanjut bayar"}
              {!kirim && <Ikon nama="arrow" ukuran={18} />}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}

function Langkah({ ke }: { ke: 1 | 2 }) {
  return (
    <ol
      className="grid grid-cols-2 gap-2 text-[13px] font-semibold"
      aria-label={`Langkah ${ke} dari 2`}
    >
      {["Data pemesan", "Pembayaran"].map((x, i) => (
        <li
          key={x}
          aria-current={i + 1 === ke ? "step" : undefined}
          className={cx(
            "flex items-center gap-2",
            i + 1 <= ke ? "text-navy-900" : "text-redup",
          )}
        >
          <span
            className={cx(
              "grid size-6 shrink-0 place-items-center rounded-full text-[12px]",
              i + 1 < ke
                ? "bg-sukses text-white"
                : i + 1 === ke
                  ? "bg-toska-600 text-white"
                  : "bg-garis/70 text-redup",
            )}
          >
            {i + 1 < ke ? <Ikon nama="check" ukuran={14} /> : i + 1}
          </span>
          {x}
          <span
            className={cx(
              "h-1 flex-1 rounded-full",
              i + 1 <= ke ? "bg-toska-500" : "bg-garis",
            )}
            aria-hidden="true"
          />
        </li>
      ))}
    </ol>
  );
}

function Bayar({
  hasil,
  tripNama,
  tanggal,
  dpPersen,
  teksLunas,
  waNomor,
  rekening,
  dari,
  idJadwal,
}: {
  hasil: Hasil;
  tripNama: string;
  tanggal: string;
  dpPersen: number;
  teksLunas: string;
  waNomor: string;
  rekening: Rekening[];
  dari: string;
  idJadwal: string;
}) {
  /* Pesanan yang tidak tercatat (jadwal contoh, atau database bermasalah) diteruskan lewat
     WhatsApp dulu: kursinya belum ditahan, jadi rekening belum ditampilkan. */
  const adaRek = hasil.tersimpan && rekening.length > 0;
  const pesan = [
    hasil.tersimpan
      ? "Halo Uwais, saya sudah pesan open trip lewat website."
      : "Halo Uwais, saya mau pesan open trip.",
    "",
    hasil.kode ? `Kode pesanan: ${hasil.kode}` : "",
    `Trip: ${tripNama}`,
    `Tanggal: ${tanggal}`,
    `Peserta: ${hasil.pax} orang`,
    `Nama: ${hasil.nama}`,
    `Total: ${rupiah(hasil.total)}`,
    `DP ${dpPersen}%: ${rupiah(hasil.dp)}`,
    "",
    adaRek
      ? "Berikut bukti transfer DP saya."
      : hasil.tersimpan
        ? "Mohon info rekening untuk pembayaran DP. Terima kasih."
        : "Mohon konfirmasi kursi dan info pembayaran DP. Terima kasih.",
  ]
    .filter((x, i, a) => x !== "" || (i > 0 && a[i - 1] !== ""))
    .join("\n");
  const waUrl = waNomor ? waLink(waNomor, pesan) : "/cara-pesan#kontak";
  const teksWa = adaRek
    ? "Kirim bukti transfer"
    : hasil.tersimpan
      ? "Minta nomor rekening"
      : "Kirim pesanan lewat WhatsApp";

  return (
    <div className="mt-1" role="status">
      <Langkah ke={2} />

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-kecil ring-1 ring-garis/70">
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sukses-lembut text-sukses">
            <Ikon nama="check" ukuran={24} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[19px] font-bold leading-6 text-navy-900">
              {hasil.tersimpan ? "Pesananmu tercatat" : "Satu langkah lagi"}
            </h2>
            <p className="mt-1 text-[14px] leading-5 text-redup">
              {hasil.tersimpan
                ? `Kursi aman setelah DP ${dpPersen}% diterima dan dikonfirmasi admin.`
                : "Kirim pesananmu lewat WhatsApp. Admin mengonfirmasi kursi dan mengirim rincian pembayaran."}
            </p>
          </div>
        </div>
        {hasil.kode && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-kabut px-4 py-3">
            <p className="text-[13px] text-redup">
              Kode pesanan
              <span className="angka block text-[22px] font-extrabold tracking-wider text-navy-900">
                {hasil.kode}
              </span>
            </p>
            <TombolSalin teks={hasil.kode} label="kode pesanan" />
          </div>
        )}
      </div>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-kecil ring-1 ring-garis/70">
        <div className="flex items-end justify-between gap-3">
          <p className="text-[14px] font-semibold text-navy-900">
            {hasil.tersimpan ? `Bayar DP ${dpPersen}%` : `DP ${dpPersen}%`}
            <span className="angka block text-[28px] font-extrabold leading-9 text-toska-700">
              {rupiah(hasil.dp)}
            </span>
          </p>
          {adaRek && <TombolSalin teks={String(hasil.dp)} label="jumlah DP" />}
        </div>
        <p className="mt-1 text-[13px] leading-5 text-redup">
          Total {rupiah(hasil.total)} untuk {hasil.pax} orang. {teksLunas}
        </p>

        {adaRek && (
          <>
            <h3 className="mt-5 text-[14px] font-bold text-navy-900">
              Transfer ke salah satu rekening
            </h3>
            <ul className="mt-2 grid gap-2">
              {rekening.map((r) => (
                <li
                  key={`${r.bank}-${r.nomor}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-garis px-4 py-3"
                >
                  <p className="min-w-0 text-[13px] leading-5 text-redup">
                    <span className="font-bold text-navy-900">{r.bank}</span>
                    <span className="angka block text-[17px] font-bold tracking-wide text-tinta">
                      {r.nomor}
                    </span>
                    {r.nama && <span className="block">a.n. {r.nama}</span>}
                  </p>
                  {r.nomor && (
                    <TombolSalin
                      teks={r.nomor.replace(/[^\d]/g, "") || r.nomor}
                      label={`nomor rekening ${r.bank}`}
                    />
                  )}
                </li>
              ))}
            </ul>
            <ol className="mt-4 grid gap-1.5 text-[14px] leading-5 text-tinta">
              <li className="flex gap-2.5">
                <span className="angka grid size-5 shrink-0 place-items-center rounded-full bg-toska-100 text-[12px] font-bold text-toska-700">
                  1
                </span>
                Transfer {rupiah(hasil.dp)} ke salah satu rekening di atas.
              </li>
              <li className="flex gap-2.5">
                <span className="angka grid size-5 shrink-0 place-items-center rounded-full bg-toska-100 text-[12px] font-bold text-toska-700">
                  2
                </span>
                Kirim foto bukti transfer lewat WhatsApp.
              </li>
              <li className="flex gap-2.5">
                <span className="angka grid size-5 shrink-0 place-items-center rounded-full bg-toska-100 text-[12px] font-bold text-toska-700">
                  3
                </span>
                Admin mengonfirmasi kursimu.
              </li>
            </ol>
          </>
        )}
        {hasil.tersimpan && !adaRek && (
          <p className="mt-4 rounded-2xl bg-toska-100 px-4 py-3 text-[14px] leading-5 text-navy-700">
            Admin mengirim nomor rekening lewat WhatsApp. Ketuk tombol di bawah
            supaya pesananmu langsung diproses.
          </p>
        )}

        <a
          href={waUrl}
          target={waNomor ? "_blank" : undefined}
          rel={waNomor ? "noopener" : undefined}
          className={cx(tombol.wa, penuh, "mt-5")}
        >
          <IkonWa ukuran={20} />
          {teksWa}
        </a>
        <p className="mt-3 text-center text-[12.5px] leading-5 text-redup">
          Transfer hanya ke rekening yang tertulis di sini atau yang dikirim
          nomor WhatsApp resmi Uwais.
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-3xl bg-white p-5 text-[14px] shadow-kecil ring-1 ring-garis/70">
        <dt className="text-redup">Trip</dt>
        <dd className="font-semibold text-tinta">{tripNama}</dd>
        <dt className="text-redup">Tanggal</dt>
        <dd className="font-semibold text-tinta">{tanggal}</dd>
        <dt className="text-redup">Peserta</dt>
        <dd className="font-semibold text-tinta">{hasil.pax} orang</dd>
        <dt className="text-redup">Pemesan</dt>
        <dd className="font-semibold text-tinta">{hasil.nama}</dd>
      </dl>

      <p className="mt-5 text-center text-[14px]">
        <Link
          href={dari ? `/jadwal?dari=${dari}` : "/jadwal"}
          onClick={() => {
            try {
              sessionStorage.removeItem(kunciSimpan(idJadwal));
            } catch {}
          }}
          className="font-semibold text-toska-700 underline underline-offset-4"
        >
          Pesan tanggal lain
        </Link>
      </p>
    </div>
  );
}
