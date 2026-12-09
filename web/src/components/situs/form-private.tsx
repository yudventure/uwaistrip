"use client";

import { useId, useState } from "react";

import { tambahHari, tanggalPanjang, waLink } from "@/lib/format";
import { Pilih } from "../pilih";
import { cx, label, masukan, penuh, tombol } from "./gaya";
import { Ikon, IkonWa } from "./ikon";

export type PaketForm = { id: string; nama: string; durasi: string };

const DURASI = ["2H1M", "3H2M", "4H3M", "5H4M", "6H5M atau lebih", "Belum tahu"];
const MINAT = ["Snorkeling", "Diving", "Fotografi", "Bulan madu", "Keluarga dengan anak", "Birdwatching cendrawasih", "Kampung & budaya", "Santai di homestay"];
const ANGGARAN = ["Belum tahu", "Di bawah Rp 6 juta /orang", "Rp 6–9 juta /orang", "Rp 9–13 juta /orang", "Di atas Rp 13 juta /orang"];
const LANGKAH = ["Paket & durasi", "Tanggal & peserta", "Minat & anggaran", "Kontak"];

/**
 * Formulir permintaan private trip empat langkah. Dikirim ke /api/publik/pesan
 * (tercatat sebagai permintaan baru di dashboard), lalu dilanjutkan di WhatsApp.
 */
export function FormPrivate({ paket, waNomor, dpPersen }: { paket: PaketForm[]; waNomor: string; dpPersen: number }) {
  const id = useId();
  const [langkah, setLangkah] = useState(0);
  const [f, setF] = useState({
    paketId: "",
    durasi: "4H3M",
    mulai: "",
    tanggalBebas: "",
    pax: 2,
    minat: [] as string[],
    anggaran: "Belum tahu",
    nama: "",
    telepon: "",
    email: "",
    asal: "",
    catatan: "",
    situs_web: "",
  });
  const [galat, setGalat] = useState("");
  const [kirim, setKirim] = useState(false);
  const [hasil, setHasil] = useState<{ kode: string | null; tersimpan: boolean; waUrl: string | null } | null>(null);

  const paketDipilih = paket.find((p) => p.id === f.paketId);
  const hari = Number(f.durasi.match(/^(\d)H/)?.[1] ?? 0);
  const selesai = f.mulai && hari ? tambahHari(f.mulai, hari - 1) : "";
  const hariIni = new Date().toISOString().slice(0, 10);

  function lanjut() {
    setGalat("");
    if (langkah === 1 && (!f.pax || f.pax < 1)) return setGalat("Isi jumlah peserta.");
    setLangkah(Math.min(3, langkah + 1));
  }

  async function kirimForm(e: React.FormEvent) {
    e.preventDefault();
    if (langkah < 3) return lanjut();
    setGalat("");
    if (!f.nama.trim()) return setGalat("Isi nama lengkap.");
    if (f.telepon.replace(/\D/g, "").length < 8) return setGalat("Isi nomor WhatsApp yang aktif.");
    setKirim(true);
    const jendela = waNomor ? window.open("about:blank", "_blank") : null;
    try {
      const r = await fetch("/api/publik/pesan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis: "private",
          paketId: f.paketId,
          paketNama: paketDipilih?.nama ?? "",
          durasi: f.durasi,
          tanggalBebas: f.tanggalBebas,
          mulai: f.mulai || undefined,
          selesai: selesai || undefined,
          minat: f.minat.join(", "),
          anggaran: f.anggaran,
          pax: f.pax,
          nama: f.nama,
          telepon: f.telepon,
          email: f.email,
          asal: f.asal,
          catatan: f.catatan,
          situs_web: f.situs_web,
        }),
      });
      const d = (await r.json().catch(() => ({}))) as { galat?: string; kode?: string | null; tersimpan?: boolean };
      if (!r.ok || d.galat) {
        jendela?.close();
        setGalat(d.galat || "Permintaan belum terkirim. Coba lagi, atau chat kami lewat WhatsApp.");
        return;
      }
      const pesan = [
        "Halo Uwais, saya mau merancang private trip.",
        "",
        d.kode ? `Kode permintaan: ${d.kode}` : "",
        `Paket: ${paketDipilih?.nama ?? "Belum tahu / custom"}`,
        `Durasi: ${f.durasi}`,
        `Tanggal: ${f.mulai ? tanggalPanjang(f.mulai) : f.tanggalBebas || "fleksibel"}`,
        `Peserta: ${f.pax} orang`,
        f.minat.length ? `Minat: ${f.minat.join(", ")}` : "",
        f.anggaran !== "Belum tahu" ? `Anggaran: ${f.anggaran}` : "",
        `Nama: ${f.nama.trim()}`,
        f.asal.trim() ? `Kota asal: ${f.asal.trim()}` : "",
        f.catatan.trim() ? `Catatan: ${f.catatan.trim()}` : "",
        "",
        "Mohon dibuatkan penawaran. Terima kasih.",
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
      setHasil({ kode: d.kode ?? null, tersimpan: Boolean(d.tersimpan), waUrl });
    } catch {
      jendela?.close();
      setGalat("Koneksi terputus. Coba lagi sebentar lagi.");
    } finally {
      setKirim(false);
    }
  }

  if (hasil)
    return (
      <div className="rounded-2xl border border-garis bg-white p-6 shadow-sedang sm:p-8" role="status">
        <span className="grid size-12 place-items-center rounded-full bg-sukses-lembut text-sukses">
          <Ikon nama="check" ukuran={26} />
        </span>
        <h3 className="mt-4 text-2xl font-bold text-navy-700">{hasil.tersimpan ? "Permintaanmu sudah kami terima" : hasil.waUrl ? "Tinggal kirim lewat WhatsApp" : "Hampir selesai"}</h3>
        {hasil.kode && (
          <p className="mt-3 inline-block rounded-xl bg-kabut px-4 py-3 text-sm text-redup">
            Kode permintaan
            <span className="angka mt-0.5 block text-2xl font-extrabold tracking-wider text-navy-700">{hasil.kode}</span>
          </p>
        )}
        <p className="mt-4 max-w-xl text-[15px] leading-6 text-redup">
          Admin menyusun penawaran tertulis (rute, harga, dan yang termasuk) lalu mengirimkannya lewat WhatsApp. Tanggal aman setelah DP {dpPersen}% diterima.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {hasil.waUrl ? (
            <a href={hasil.waUrl} target="_blank" rel="noopener" className={tombol.wa}>
              <IkonWa ukuran={20} />
              Buka WhatsApp
            </a>
          ) : (
            <a href="/cara-pesan#kontak" className={tombol.utama}>
              Lihat kontak kami
            </a>
          )}
          <button
            type="button"
            className={tombol.garis}
            onClick={() => {
              setHasil(null);
              setLangkah(0);
            }}
          >
            Buat permintaan lain
          </button>
        </div>
      </div>
    );

  const chip =
    "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-garis bg-white px-4 text-sm font-semibold text-tinta transition-colors hover:border-navy-700 has-[:checked]:border-navy-700 has-[:checked]:bg-navy-700 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-laguna-600";

  return (
    <form onSubmit={kirimForm} noValidate className="rounded-2xl border border-garis bg-white p-5 shadow-sedang sm:p-8" aria-labelledby={`${id}-judul`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`${id}-judul`} className="text-xl font-bold text-navy-700">
          {LANGKAH[langkah]}
        </h3>
        <p className="text-sm text-redup" aria-live="polite">
          Langkah {langkah + 1} dari {LANGKAH.length}
        </p>
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {LANGKAH.map((l, i) => (
          <li key={l} className={cx("h-1.5 rounded-full", i <= langkah ? "bg-emas-500" : "bg-garis")} />
        ))}
      </ol>

      <div className="mt-6 min-h-[260px]">
        {langkah === 0 && (
          <div className="grid gap-6">
            <fieldset>
              <legend className={label}>Paket</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {[...paket, { id: "", nama: "Belum tahu / rancang sendiri", durasi: "" }].map((p) => (
                  <label
                    key={p.id || "custom"}
                    className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-garis px-3.5 py-2.5 hover:border-navy-700 has-[:checked]:border-navy-700 has-[:checked]:bg-toska-100"
                  >
                    <input type="radio" name={`${id}-paket`} checked={f.paketId === p.id} onChange={() => setF({ ...f, paketId: p.id })} className="size-4 accent-navy-700" />
                    <span>
                      <span className="block text-[15px] font-semibold text-tinta">{p.nama}</span>
                      {p.durasi && <span className="text-[13px] text-redup">{p.durasi}</span>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className={label}>Durasi</legend>
              <div className="flex flex-wrap gap-2">
                {DURASI.map((d) => (
                  <label key={d} className={chip}>
                    <input type="radio" name={`${id}-durasi`} className="sr-only" checked={f.durasi === d} onChange={() => setF({ ...f, durasi: d })} />
                    {d}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {langkah === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-mulai`} className={label}>
                Tanggal berangkat (perkiraan)
              </label>
              <input id={`${id}-mulai`} type="date" min={hariIni} className={masukan} value={f.mulai} onChange={(e) => setF({ ...f, mulai: e.target.value })} />
              {f.mulai && selesai && <p className="mt-1.5 text-[13px] text-redup">Pulang sekitar {tanggalPanjang(selesai)}</p>}
            </div>
            <div>
              <label htmlFor={`${id}-bebas`} className={label}>
                Atau tulis rentang tanggal
              </label>
              <input
                id={`${id}-bebas`}
                className={masukan}
                placeholder="Contoh: minggu kedua Juli, fleksibel"
                value={f.tanggalBebas}
                onChange={(e) => setF({ ...f, tanggalBebas: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <span className={label} id={`${id}-pax`}>
                Jumlah peserta
              </span>
              <div className="flex items-center gap-3" role="group" aria-labelledby={`${id}-pax`}>
                <button
                  type="button"
                  onClick={() => setF({ ...f, pax: Math.max(1, f.pax - 1) })}
                  disabled={f.pax <= 1}
                  className="grid size-11 place-items-center rounded-[10px] border border-garis text-navy-700 hover:bg-toska-100 disabled:opacity-40"
                  aria-label="Kurangi peserta"
                >
                  <Ikon nama="minus" ukuran={18} />
                </button>
                <output className="angka w-10 text-center text-xl font-bold" aria-live="polite">
                  {f.pax}
                </output>
                <button
                  type="button"
                  onClick={() => setF({ ...f, pax: Math.min(60, f.pax + 1) })}
                  className="grid size-11 place-items-center rounded-[10px] border border-garis text-navy-700 hover:bg-toska-100"
                  aria-label="Tambah peserta"
                >
                  <Ikon nama="plus" ukuran={18} />
                </button>
                <span className="text-sm text-redup">orang</span>
              </div>
              <p className="mt-2 text-[13px] text-redup">Rombongan lebih dari 12 orang kami siapkan dengan beberapa kapal.</p>
            </div>
          </div>
        )}

        {langkah === 2 && (
          <div className="grid gap-6">
            <fieldset>
              <legend className={label}>Yang ingin kamu lakukan (boleh lebih dari satu)</legend>
              <div className="flex flex-wrap gap-2">
                {MINAT.map((m) => (
                  <label key={m} className={chip}>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={f.minat.includes(m)}
                      onChange={(e) => setF({ ...f, minat: e.target.checked ? [...f.minat, m] : f.minat.filter((x) => x !== m) })}
                    />
                    {f.minat.includes(m) && <Ikon nama="check" ukuran={16} />}
                    {m}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="max-w-sm">
              <label htmlFor={`${id}-anggaran`} className={label}>
                Perkiraan anggaran
              </label>
              <Pilih
                id={`${id}-anggaran`}
                nilai={f.anggaran}
                ubah={(anggaran) => setF({ ...f, anggaran })}
                pilihan={ANGGARAN.map((a) => ({ nilai: a, label: a }))}
                className={cx(masukan, "data-[buka]:border-laguna-600 data-[buka]:ring-2 data-[buka]:ring-laguna-600/25")}
              />
            </div>
          </div>
        )}

        {langkah === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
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
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0812…"
                className={masukan}
                value={f.telepon}
                onChange={(e) => setF({ ...f, telepon: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor={`${id}-email`} className={label}>
                Email <span className="font-normal text-redup">(opsional)</span>
              </label>
              <input id={`${id}-email`} type="email" autoComplete="email" className={masukan} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </div>
            <div>
              <label htmlFor={`${id}-asal`} className={label}>
                Kota asal <span className="font-normal text-redup">(opsional)</span>
              </label>
              <input id={`${id}-asal`} autoComplete="address-level2" className={masukan} value={f.asal} onChange={(e) => setF({ ...f, asal: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${id}-catatan`} className={label}>
                Ceritakan rencanamu <span className="font-normal text-redup">(opsional)</span>
              </label>
              <textarea
                id={`${id}-catatan`}
                className={cx(masukan, "min-h-28 py-3")}
                placeholder="Contoh: ada 2 anak usia 6 dan 9 tahun, ingin ke Piaynemo dan snorkeling yang tenang"
                value={f.catatan}
                onChange={(e) => setF({ ...f, catatan: e.target.value })}
              />
            </div>
            <div className="hidden" aria-hidden="true">
              <label htmlFor={`${id}-web`}>Situs web</label>
              <input id={`${id}-web`} tabIndex={-1} autoComplete="off" value={f.situs_web} onChange={(e) => setF({ ...f, situs_web: e.target.value })} />
            </div>
          </div>
        )}
      </div>

      {galat && (
        <p className="mt-4 flex gap-2 rounded-xl bg-bahaya-lembut px-4 py-3 text-sm font-medium text-bahaya" role="alert">
          <Ikon nama="info" ukuran={18} className="mt-0.5" />
          {galat}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-garis pt-5 sm:flex-row sm:justify-between">
        {langkah > 0 ? (
          <button type="button" className={tombol.garis} onClick={() => setLangkah(langkah - 1)}>
            <Ikon nama="back" ukuran={18} />
            Kembali
          </button>
        ) : (
          <span />
        )}
        {langkah < 3 ? (
          <button type="submit" className={tombol.utama}>
            Lanjut
            <Ikon nama="arrow" ukuran={18} />
          </button>
        ) : (
          <button type="submit" disabled={kirim} className={cx(tombol.wa, "disabled:opacity-60 sm:w-auto", penuh)}>
            <IkonWa ukuran={20} />
            {kirim ? "Mengirim…" : "Kirim lewat WhatsApp"}
          </button>
        )}
      </div>
    </form>
  );
}
