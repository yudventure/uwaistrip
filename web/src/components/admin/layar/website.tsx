"use client";

import { useEffect, useState } from "react";

import { bolehProduk } from "@/lib/peran";
import type { Faq, Pengaturan, Rekening } from "@/lib/tipe";
import { api, pesanGalat } from "../api";
import { useData } from "../data";
import { Bidang, Kartu, KepalaLayar, masukan, Tombol, useToast } from "../ui";

/** Kunci yang boleh diubah dari layar Website (developer, pemilik, admin). */
const KUNCI = ["waNomor", "waTampil", "email", "instagram", "tiktok", "facebook", "youtube", "alamat", "area", "jam", "rekening", "kebijakanBatal", "kebijakanReschedule", "demo", "heroJudul", "heroLead", "tentang", "faq"] as const;
type Isian = Pick<Pengaturan, (typeof KUNCI)[number]>;
const GRUP_FAQ: Faq["grup"][] = ["Umum", "Pemesanan", "Selama trip"];

export default function Website() {
  const { pengaturan, akun, muat } = useData();
  const toast = useToast();
  const boleh = bolehProduk(akun.peran);
  const ambil = (p: Pengaturan): Isian => Object.fromEntries(KUNCI.map((k) => [k, p[k]])) as Isian;
  const [f, setF] = useState<Isian>(() => ambil(pengaturan));
  const [kirim, setKirim] = useState(false);
  useEffect(() => setF(ambil(pengaturan)), [pengaturan]);
  const berubah = JSON.stringify(f) !== JSON.stringify(ambil(pengaturan));

  async function simpan() {
    setKirim(true);
    try {
      await api("/api/pengaturan", { method: "PATCH", body: f });
      toast("Disimpan. Situs publik langsung memakai isian baru.");
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setKirim(false);
    }
  }
  const rek = (i: number, v: Partial<Rekening>) => setF({ ...f, rekening: f.rekening.map((r, j) => (j === i ? { ...r, ...v } : r)) });
  const faq = (i: number, v: Partial<Faq>) => setF({ ...f, faq: f.faq.map((r, j) => (j === i ? { ...r, ...v } : r)) });
  const geser = (i: number, d: number) => {
    const b = [...f.faq];
    const j = i + d;
    if (j < 0 || j >= b.length) return;
    [b[i], b[j]] = [b[j], b[i]];
    setF({ ...f, faq: b });
  };

  return (
    <div>
      <KepalaLayar judul="Website" ket="Kontak, teks beranda, rekening, kebijakan, dan FAQ yang tampil di situs publik. Trip dan paket diubah dari menu Produk." aksi={<a className="text-sm font-bold text-navy-700 underline" href="/" target="_blank">Buka situs ↗</a>} />
      <fieldset disabled={!boleh} className="grid gap-6">
        <Kartu judul="Kontak" ket="Nomor WhatsApp dipakai semua tombol “Pesan” di situs. Kosong = situs memakai nomor sementara DAMPIER (+62 851-9084-9237).">
          <div className="grid gap-3 sm:grid-cols-2">
            <Bidang label="Nomor WhatsApp" ket="Format 62…, tanpa spasi. 08… otomatis diubah.">
              <input className={masukan} inputMode="tel" value={f.waNomor} onChange={(e) => setF({ ...f, waNomor: e.target.value })} placeholder="6281234567890" />
            </Bidang>
            <Bidang label="Nomor yang ditampilkan" ket="Kosong = dibentuk otomatis.">
              <input className={masukan} value={f.waTampil} onChange={(e) => setF({ ...f, waTampil: e.target.value })} placeholder="+62 812-3456-7890" />
            </Bidang>
            <Bidang label="Email" ket="Kosong = rajaampat@uwaistrip.com.">
              <input type="email" className={masukan} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </Bidang>
            <Bidang label="Instagram" ket="Tanpa @.">
              <input className={masukan} value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} />
            </Bidang>
            <Bidang label="TikTok" ket="Tanpa @.">
              <input className={masukan} value={f.tiktok} onChange={(e) => setF({ ...f, tiktok: e.target.value })} />
            </Bidang>
            <Bidang label="Facebook" ket="Nama halaman atau tautan lengkap.">
              <input className={masukan} value={f.facebook} onChange={(e) => setF({ ...f, facebook: e.target.value })} />
            </Bidang>
            <Bidang label="YouTube" ket="Nama kanal tanpa @, atau tautan lengkap.">
              <input className={masukan} value={f.youtube} onChange={(e) => setF({ ...f, youtube: e.target.value })} />
            </Bidang>
            <Bidang label="Jam layanan">
              <input className={masukan} value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} />
            </Bidang>
            <Bidang label="Area">
              <input className={masukan} value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} />
            </Bidang>
            <Bidang label="Alamat / titik temu">
              <input className={masukan} value={f.alamat} onChange={(e) => setF({ ...f, alamat: e.target.value })} />
            </Bidang>
          </div>
        </Kartu>

        <Kartu judul="Beranda & tentang">
          <div className="grid gap-3">
            <Bidang label="Judul beranda" ket="Logo di beranda tetap logo asli; hanya teks ini yang berubah.">
              <input className={masukan} value={f.heroJudul} maxLength={80} onChange={(e) => setF({ ...f, heroJudul: e.target.value })} />
            </Bidang>
            <Bidang label="Kalimat pembuka">
              <textarea className={`${masukan} min-h-20`} maxLength={300} value={f.heroLead} onChange={(e) => setF({ ...f, heroLead: e.target.value })} />
            </Bidang>
            <Bidang label="Tentang Uwais" ket="Tampil di halaman Tentang. Pisahkan paragraf dengan baris kosong.">
              <textarea className={`${masukan} min-h-32`} value={f.tentang} onChange={(e) => setF({ ...f, tentang: e.target.value })} />
            </Bidang>
            <label className="flex items-start gap-3 rounded-2xl bg-waspada-lembut p-4 text-sm">
              <input type="checkbox" className="mt-0.5 size-5 accent-navy-700" checked={f.demo} onChange={(e) => setF({ ...f, demo: e.target.checked })} />
              <span>
                <b>Mode pratinjau.</b> Menampilkan pita “pratinjau”, label “Ganti dengan foto asli”, dan menutup situs dari mesin pencari. Matikan setelah nomor WA, rekening, dan foto asli siap.
              </span>
            </label>
          </div>
        </Kartu>

        <Kartu judul="Pembayaran & kebijakan" ket="Rekening tampil di halaman Cara Pesan dan di invoice.">
          <div className="grid gap-2">
            {f.rekening.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_2.5rem] gap-2 sm:grid-cols-[10rem_1fr_1fr_2.5rem]">
                <input className={masukan} aria-label="Bank" placeholder="BCA" value={r.bank} onChange={(e) => rek(i, { bank: e.target.value })} />
                <input className={`${masukan} angka`} aria-label="Nomor rekening" placeholder="Nomor rekening" value={r.nomor} onChange={(e) => rek(i, { nomor: e.target.value })} />
                <input className={`${masukan} col-span-2 sm:col-span-1`} aria-label="Atas nama" placeholder="Atas nama" value={r.nama} onChange={(e) => rek(i, { nama: e.target.value })} />
                <button className="row-start-1 grid size-10 place-items-center self-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya sm:row-auto" style={{ gridColumn: "-2" }} onClick={() => setF({ ...f, rekening: f.rekening.filter((_, j) => j !== i) })} aria-label="Hapus rekening">
                  ×
                </button>
              </div>
            ))}
            <Tombol varian="garis" kecil className="justify-self-start" onClick={() => setF({ ...f, rekening: [...f.rekening, { bank: "", nomor: "", nama: "" }] })} disabled={f.rekening.length >= 6}>
              Tambah rekening
            </Tombol>
          </div>
          <Bidang label="Kebijakan pembatalan & refund" ket="Tampil di halaman trip, Cara Pesan, tagihan, dan halaman Kebijakan Refund & Reschedule." className="mt-5">
            <textarea className={`${masukan} min-h-24`} value={f.kebijakanBatal} onChange={(e) => setF({ ...f, kebijakanBatal: e.target.value })} />
          </Bidang>
          <Bidang label="Kebijakan ganti jadwal (reschedule)" ket="Tampil di halaman Kebijakan Refund & Reschedule." className="mt-4">
            <textarea className={`${masukan} min-h-24`} value={f.kebijakanReschedule} onChange={(e) => setF({ ...f, kebijakanReschedule: e.target.value })} />
          </Bidang>
        </Kartu>

        <Kartu judul="FAQ" ket={`${f.faq.length} pertanyaan. Tampil di halaman FAQ, dikelompokkan per grup.`}>
          <ol className="grid gap-3">
            {f.faq.map((q, i) => (
              <li key={i} className="grid gap-2 rounded-2xl bg-panel-latar p-3">
                <div className="flex gap-2">
                  <select className={`${masukan} w-40 shrink-0`} aria-label="Grup" value={q.grup} onChange={(e) => faq(i, { grup: e.target.value as Faq["grup"] })}>
                    {GRUP_FAQ.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                  <input className={masukan} aria-label="Pertanyaan" placeholder="Pertanyaan" value={q.t} onChange={(e) => faq(i, { t: e.target.value })} />
                </div>
                <textarea className={`${masukan} min-h-20`} aria-label="Jawaban" placeholder="Jawaban" value={q.j} onChange={(e) => faq(i, { j: e.target.value })} />
                <div className="flex gap-1">
                  <Tombol varian="hantu" kecil onClick={() => geser(i, -1)} disabled={i === 0}>
                    ↑ Naik
                  </Tombol>
                  <Tombol varian="hantu" kecil onClick={() => geser(i, 1)} disabled={i === f.faq.length - 1}>
                    ↓ Turun
                  </Tombol>
                  <Tombol varian="hantu" kecil className="ml-auto text-bahaya!" onClick={() => setF({ ...f, faq: f.faq.filter((_, j) => j !== i) })}>
                    Hapus
                  </Tombol>
                </div>
              </li>
            ))}
          </ol>
          <Tombol varian="garis" kecil className="mt-3" onClick={() => setF({ ...f, faq: [...f.faq, { grup: "Umum", t: "", j: "" }] })}>
            Tambah pertanyaan
          </Tombol>
        </Kartu>
      </fieldset>

      {boleh && (
        <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-panel-garis bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-t-2xl">
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="text-sm text-redup">{berubah ? "Ada perubahan yang belum disimpan." : "Semua tersimpan."}</span>
            <Tombol varian="garis" onClick={() => setF(ambil(pengaturan))} disabled={!berubah || kirim}>
              Urungkan
            </Tombol>
            <Tombol onClick={simpan} disabled={!berubah || kirim}>
              {kirim ? "Menyimpan…" : "Simpan"}
            </Tombol>
          </div>
        </div>
      )}
    </div>
  );
}
