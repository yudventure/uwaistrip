"use client";

import { useId, useState } from "react";

import { keadaanKursi, rentangTanggal, rupiah, waLink } from "@/lib/format";
import { cx, label, lencana, masukan, penuh, tombol } from "./gaya";
import { Ikon, IkonWa } from "./ikon";

export type JadwalPanel = { id: string; mulai: string; selesai: string; sisa: number; kuota: number; harga: number; status: string };

type Hasil = { kode: string | null; tersimpan: boolean; waUrl: string | null; total: number; jadwal: JadwalPanel; pax: number };

const bisa = (j: JadwalPanel) => j.status === "buka" && j.sisa > 0;

/**
 * Panel pemesanan open trip: pilih jadwal, jumlah peserta, data pemesan,
 * kirim ke /api/publik/pesan (tercatat di dashboard bila database aktif),
 * lalu lanjut ke WhatsApp dengan pesan berisi kode pesanan.
 */
export function PanelPesan({
  tripNama,
  jadwal,
  awal,
  waNomor,
  dpPersen,
  pelunasanHari,
}: {
  tripNama: string;
  jadwal: JadwalPanel[];
  awal?: string;
  waNomor: string;
  dpPersen: number;
  pelunasanHari: number;
}) {
  const id = useId();
  const pertama = jadwal.find((j) => j.id === awal && bisa(j)) ?? jadwal.find(bisa) ?? null;
  const [pilih, setPilih] = useState<string | null>(pertama?.id ?? null);
  const [pax, setPax] = useState(1);
  const [f, setF] = useState({ nama: "", telepon: "", email: "", asal: "", catatan: "", situs_web: "" });
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);

  const j = jadwal.find((x) => x.id === pilih) ?? null;
  const maks = j ? Math.max(1, Math.min(j.sisa, 10)) : 10;
  const paxSah = Math.min(pax, maks);
  const total = j ? j.harga * paxSah : 0;
  const dp = Math.round((total * dpPersen) / 100);

  async function kirimPesanan(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    if (!j) return setGalat("Pilih tanggal keberangkatan dulu.");
    if (!f.nama.trim()) return setGalat("Isi nama lengkap.");
    if (f.telepon.replace(/\D/g, "").length < 8) return setGalat("Isi nomor WhatsApp yang aktif.");
    setKirim(true);
    /* Jendela dibuka saat tombol ditekan supaya tidak diblokir peramban, lalu diarahkan ke WhatsApp. */
    const jendela = waNomor ? window.open("about:blank", "_blank") : null;
    try {
      const r = await fetch("/api/publik/pesan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jenis: "open", keberangkatanId: j.id, pax: paxSah, ...f }),
      });
      const d = (await r.json().catch(() => ({}))) as { galat?: string; kode?: string | null; tersimpan?: boolean };
      if (!r.ok || d.galat) {
        jendela?.close();
        setGalat(d.galat || "Pesanan belum terkirim. Coba lagi, atau chat kami lewat WhatsApp.");
        return;
      }
      const pesan = [
        "Halo Uwais, saya mau pesan open trip.",
        "",
        d.kode ? `Kode pesanan: ${d.kode}` : "",
        `Trip: ${tripNama}`,
        `Tanggal: ${rentangTanggal(j.mulai, j.selesai)}`,
        `Peserta: ${paxSah} orang`,
        `Nama: ${f.nama.trim()}`,
        `Perkiraan total: ${rupiah(total)}`,
        f.catatan.trim() ? `Catatan: ${f.catatan.trim()}` : "",
        "",
        `Mohon info pembayaran DP ${dpPersen}%. Terima kasih.`,
      ]
        .filter((x, i, a) => x !== "" || (i > 0 && a[i - 1] !== ""))
        .join("\n");
      const waUrl = waNomor ? waLink(waNomor, pesan) : null;
      if (waUrl) {
        if (jendela) {
          jendela.opener = null;
          jendela.location.href = waUrl;
        } else window.open(waUrl, "_blank", "noopener");
      }
      setHasil({ kode: d.kode ?? null, tersimpan: Boolean(d.tersimpan), waUrl, total, jadwal: j, pax: paxSah });
    } catch {
      jendela?.close();
      setGalat("Koneksi terputus. Coba lagi sebentar lagi.");
    } finally {
      setKirim(false);
    }
  }

  if (hasil)
    return (
      <div className="rounded-2xl border border-garis bg-white p-5 shadow-sedang sm:p-6" role="status">
        <span className="grid size-12 place-items-center rounded-full bg-sukses-lembut text-sukses">
          <Ikon nama="check" ukuran={26} />
        </span>
        <h2 className="mt-4 text-xl font-bold text-navy-700">{hasil.tersimpan ? "Pesananmu sudah tercatat" : hasil.waUrl ? "Tinggal kirim lewat WhatsApp" : "Hampir selesai"}</h2>
        {hasil.kode && (
          <p className="mt-3 rounded-xl bg-gading px-4 py-3 text-sm text-redup">
            Kode pesanan
            <span className="angka mt-0.5 block text-2xl font-extrabold tracking-wider text-navy-700">{hasil.kode}</span>
          </p>
        )}
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-redup">Tanggal</dt>
          <dd className="font-semibold">{rentangTanggal(hasil.jadwal.mulai, hasil.jadwal.selesai)}</dd>
          <dt className="text-redup">Peserta</dt>
          <dd className="font-semibold">{hasil.pax} orang</dd>
          <dt className="text-redup">Perkiraan total</dt>
          <dd className="angka font-semibold">{rupiah(hasil.total)}</dd>
        </dl>
        <p className="mt-4 rounded-xl bg-laguna-100 px-4 py-3 text-sm leading-6 text-navy-700">
          Kursi aman setelah DP {dpPersen}% diterima. Admin mengirim nomor rekening dan rincian lewat WhatsApp.
        </p>
        {hasil.waUrl ? (
          <a href={hasil.waUrl} target="_blank" rel="noopener" className={cx(tombol.wa, penuh, "mt-5")}>
            <IkonWa ukuran={20} />
            Buka WhatsApp
          </a>
        ) : (
          <p className="mt-5 text-sm leading-6 text-redup">
            {hasil.tersimpan ? "Admin kami akan menghubungimu lewat nomor yang kamu isi." : "Nomor WhatsApp kami belum tersedia di situs."}{" "}
            <a href="/cara-pesan#kontak" className="font-semibold text-navy-700 underline underline-offset-4">
              Lihat kontak
            </a>
          </p>
        )}
        <button type="button" onClick={() => setHasil(null)} className="mt-3 min-h-11 w-full text-sm font-semibold text-redup underline underline-offset-4 hover:text-navy-700">
          Ubah pesanan
        </button>
      </div>
    );

  return (
    <form onSubmit={kirimPesanan} noValidate className="rounded-2xl border border-garis bg-white p-5 shadow-sedang sm:p-6" aria-labelledby={`${id}-judul`}>
      <h2 id={`${id}-judul`} className="text-xl font-bold text-navy-700">
        Pesan trip ini
      </h2>
      <fieldset className="mt-5">
        <legend className={label}>Tanggal keberangkatan</legend>
        {jadwal.length ? (
          <div className="grid max-h-[320px] gap-2 overflow-y-auto pr-0.5">
            {jadwal.map((x) => {
              const aktif = bisa(x);
              const kursi = x.status === "tutup" ? { nada: "penuh" as const, label: "Ditutup" } : keadaanKursi(x.sisa, x.kuota);
              return (
                <label
                  key={x.id}
                  className={cx(
                    "flex min-h-14 items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors",
                    aktif ? "cursor-pointer border-garis hover:border-navy-700 has-[:checked]:border-navy-700 has-[:checked]:bg-laguna-100" : "cursor-not-allowed border-garis bg-gading opacity-70",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-jadwal`}
                    value={x.id}
                    checked={pilih === x.id}
                    disabled={!aktif}
                    onChange={() => setPilih(x.id)}
                    className="size-4 accent-navy-700"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="angka block text-[15px] font-semibold text-tinta">{rentangTanggal(x.mulai, x.selesai)}</span>
                    <span className="angka text-[13px] text-redup">{rupiah(x.harga)} /orang</span>
                  </span>
                  <span className={lencana(kursi.nada)}>{kursi.label}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-gading px-4 py-3 text-sm text-redup">Jadwal berikutnya segera diumumkan. Tanyakan lewat WhatsApp.</p>
        )}
      </fieldset>

      <div className="mt-5">
        <span className={label} id={`${id}-pax`}>
          Jumlah peserta
        </span>
        <div className="flex items-center gap-3" role="group" aria-labelledby={`${id}-pax`}>
          <button
            type="button"
            onClick={() => setPax(Math.max(1, paxSah - 1))}
            disabled={paxSah <= 1}
            className="grid size-11 place-items-center rounded-[10px] border border-garis text-navy-700 hover:bg-laguna-100 disabled:opacity-40"
            aria-label="Kurangi peserta"
          >
            <Ikon nama="minus" ukuran={18} />
          </button>
          <output className="angka w-10 text-center text-xl font-bold" aria-live="polite">
            {paxSah}
          </output>
          <button
            type="button"
            onClick={() => setPax(Math.min(maks, paxSah + 1))}
            disabled={paxSah >= maks}
            className="grid size-11 place-items-center rounded-[10px] border border-garis text-navy-700 hover:bg-laguna-100 disabled:opacity-40"
            aria-label="Tambah peserta"
          >
            <Ikon nama="plus" ukuran={18} />
          </button>
          <span className="text-sm text-redup">orang{j && j.sisa <= 10 ? ` · maks. ${maks}` : ""}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor={`${id}-nama`} className={label}>
            Nama lengkap
          </label>
          <input id={`${id}-nama`} className={masukan} autoComplete="name" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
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
          <summary className="flex min-h-12 items-center justify-between px-3.5 text-sm font-semibold text-navy-700">
            Email, kota asal, dan catatan (opsional)
            <Ikon nama="chevron" ukuran={18} className="putar transition-transform" />
          </summary>
          <div className="grid gap-4 px-3.5 pb-4">
            <div>
              <label htmlFor={`${id}-email`} className={label}>
                Email
              </label>
              <input id={`${id}-email`} className={masukan} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </div>
            <div>
              <label htmlFor={`${id}-asal`} className={label}>
                Kota asal
              </label>
              <input id={`${id}-asal`} className={masukan} autoComplete="address-level2" value={f.asal} onChange={(e) => setF({ ...f, asal: e.target.value })} />
            </div>
            <div>
              <label htmlFor={`${id}-catatan`} className={label}>
                Catatan
              </label>
              <textarea
                id={`${id}-catatan`}
                className={cx(masukan, "min-h-24 py-3")}
                placeholder="Contoh: 1 peserta vegetarian, butuh kamar pasangan"
                value={f.catatan}
                onChange={(e) => setF({ ...f, catatan: e.target.value })}
              />
            </div>
          </div>
        </details>
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${id}-web`}>Situs web</label>
          <input id={`${id}-web`} tabIndex={-1} autoComplete="off" value={f.situs_web} onChange={(e) => setF({ ...f, situs_web: e.target.value })} />
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-gading p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm text-redup">
            Total {paxSah} orang
          </span>
          <span className="angka whitespace-nowrap text-[22px] font-extrabold text-navy-700">{rupiah(total)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-3 text-sm">
          <span className="text-redup">DP {dpPersen}% untuk mengamankan kursi</span>
          <span className="angka shrink-0 whitespace-nowrap font-semibold text-tinta">{rupiah(dp)}</span>
        </div>
        <p className="mt-2 text-[13px] leading-5 text-redup">Pelunasan paling lambat H-{pelunasanHari} sebelum berangkat.</p>
      </div>

      {galat && (
        <p className="mt-4 flex gap-2 rounded-xl bg-bahaya-lembut px-4 py-3 text-sm font-medium text-bahaya" role="alert">
          <Ikon nama="info" ukuran={18} className="mt-0.5" />
          {galat}
        </p>
      )}

      <button type="submit" disabled={kirim || !j} className={cx(tombol.wa, penuh, "mt-5 disabled:opacity-60")}>
        <IkonWa ukuran={20} />
        {kirim ? "Mengirim…" : "Pesan lewat WhatsApp"}
      </button>
      <p className="mt-3 text-center text-[13px] leading-5 text-redup">Belum ada pembayaran di langkah ini. Admin membalas dengan rincian dan nomor rekening.</p>
    </form>
  );
}

/** Bilah bawah di ponsel: harga mulai dan tombol ke panel pesan. */
export function BilahPesan({ hargaMulai }: { hargaMulai: number }) {
  return (
    <div className="bilah-pesan fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-white/95 px-5 py-3 shadow-besar backdrop-blur lg:hidden tanpa-cetak">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <p className="text-[13px] leading-4 text-redup">
          Mulai
          <span className="angka block text-lg font-extrabold leading-6 text-navy-700">
            {rupiah(hargaMulai)}
            <span className="text-[13px] font-normal text-redup"> /orang</span>
          </span>
        </p>
        <a href="#pesan" className={tombol.utama}>
          Pilih tanggal
        </a>
      </div>
    </div>
  );
}
