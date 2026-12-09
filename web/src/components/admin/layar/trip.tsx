"use client";

import { useEffect, useState } from "react";

import { durasiPendek, hariIniWit, rupiah } from "@/lib/format";
import { bolehProduk } from "@/lib/peran";
import type { Hari, Trip } from "@/lib/tipe";
import { api, pesanGalat } from "../api";
import { useData } from "../data";
import { FormJadwal } from "../laci-jadwal";
import { Bidang, Kartu, KepalaLayar, Kosong, KolomRupiah, masukan, Modal, Pil, Tombol, useToast } from "../ui";

const baru = (): Partial<Trip> => ({
  nama: "",
  hari: 4,
  malam: 3,
  titikKumpul: "Sorong",
  tempatKumpul: "",
  jamKumpul: "",
  jamBerangkat: "",
  jamKembali: "",
  kuota: 12,
  minimal: 0,
  batasHari: 0,
  harga: 0,
  aktif: true,
  sorotan: [],
  itinerary: [],
  termasuk: [],
  tidakTermasuk: [],
  catatan: [],
  fotoPosisi: "center",
});
const baris = (v?: string[]) => (v ?? []).join("\n");
const pecah = (v: string) => v.split("\n").map((x) => x.trim()).filter(Boolean);

function FormTrip({ awal, tutup }: { awal: Partial<Trip>; tutup: () => void }) {
  const { muat } = useData();
  const toast = useToast();
  const [f, setF] = useState<Partial<Trip>>(awal);
  const [teks, setTeks] = useState({ sorotan: baris(awal.sorotan), termasuk: baris(awal.termasuk), tidak: baris(awal.tidakTermasuk), catatan: baris(awal.catatan) });
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    setF(awal);
    setTeks({ sorotan: baris(awal.sorotan), termasuk: baris(awal.termasuk), tidak: baris(awal.tidakTermasuk), catatan: baris(awal.catatan) });
  }, [awal]);
  const it = f.itinerary ?? [];
  /* Sehari tanpa menginap = One Day Trip: itinerary-nya urutan perhentian hari itu. */
  const sehari = (f.hari ?? 1) <= 1 && (f.malam ?? 0) === 0;
  const butir = sehari ? "Perhentian" : "Hari";
  const ubahHari = (i: number, k: keyof Hari, v: string) =>
    setF({ ...f, itinerary: it.map((h, j) => (j === i ? { ...h, [k]: k === "tag" ? v.split(",").map((x) => x.trim()).filter(Boolean) : v } : h)) });

  async function simpan() {
    setKirim(true);
    const body = { ...f, sorotan: pecah(teks.sorotan), termasuk: pecah(teks.termasuk), tidakTermasuk: pecah(teks.tidak), catatan: pecah(teks.catatan) };
    try {
      if (f.id) await api(`/api/trip/${f.id}`, { method: "PATCH", body });
      else await api("/api/trip", { body });
      toast("Trip disimpan. Situs publik langsung memakai data ini.");
      tutup();
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setKirim(false);
    }
  }

  return (
    <Modal
      buka
      tutup={tutup}
      lebar="max-w-3xl"
      judul={f.id ? `Ubah: ${awal.nama}` : "Trip baru"}
      kaki={
        <>
          <Tombol varian="garis" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol onClick={simpan} disabled={kirim || !f.nama}>
            {kirim ? "Menyimpan…" : "Simpan trip"}
          </Tombol>
        </>
      }
    >
      <div className="grid gap-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Bidang label="Nama trip" className="sm:col-span-2">
            <input className={masukan} value={f.nama ?? ""} onChange={(e) => setF({ ...f, nama: e.target.value })} placeholder="Open Trip Wayag & Piaynemo" />
          </Bidang>
          <Bidang label="Ringkasan (kartu trip)" className="sm:col-span-2">
            <input className={masukan} value={f.ringkas ?? ""} onChange={(e) => setF({ ...f, ringkas: e.target.value })} maxLength={400} />
          </Bidang>
          <Bidang label="Hari" ket="1 hari 0 malam = One Day Trip.">
            <input type="number" min={1} className={masukan} value={f.hari ?? 1} onChange={(e) => setF({ ...f, hari: Number(e.target.value), malam: Math.max(0, Number(e.target.value) - 1) })} />
          </Bidang>
          <Bidang label="Malam">
            <input type="number" min={0} className={masukan} value={f.malam ?? 0} onChange={(e) => setF({ ...f, malam: Number(e.target.value) })} />
          </Bidang>
          <Bidang label="Harga dasar per orang">
            <KolomRupiah nilai={f.harga ?? 0} ubah={(n) => setF({ ...f, harga: n ?? 0 })} />
          </Bidang>
          <Bidang label="Kuota bawaan per jadwal" ket="Kursi paling banyak di satu keberangkatan.">
            <input type="number" min={1} className={masukan} value={f.kuota ?? 12} onChange={(e) => setF({ ...f, kuota: Number(e.target.value) })} />
          </Bidang>
          <Bidang label="Peserta minimal" ket="Trip berangkat setelah sebanyak ini membayar DP. 0 = berangkat berapa pun pesertanya.">
            <input type="number" min={0} className={masukan} value={f.minimal ?? 0} onChange={(e) => setF({ ...f, minimal: Number(e.target.value) })} />
          </Bidang>
          <Bidang label="Batas kuota (H- berapa hari)" ket="Peserta minimal harus terkumpul paling lambat H-sekian. 0 = tanpa batas.">
            <input type="number" min={0} className={masukan} value={f.batasHari ?? 0} onChange={(e) => setF({ ...f, batasHari: Number(e.target.value) })} />
          </Bidang>
          <Bidang label="Kota asal" ket="Tampil singkat di kartu, mis. dari Sorong.">
            <input className={masukan} value={f.titikKumpul ?? ""} onChange={(e) => setF({ ...f, titikKumpul: e.target.value })} />
          </Bidang>
          <Bidang label="Tempat kumpul (opsional)" ket="Mis. Dermaga Usahamina, Sorong.">
            <input className={masukan} value={f.tempatKumpul ?? ""} onChange={(e) => setF({ ...f, tempatKumpul: e.target.value })} />
          </Bidang>
          <div className="grid grid-cols-3 gap-3 sm:col-span-2">
            <Bidang label="Jam kumpul">
              <input className={masukan} value={f.jamKumpul ?? ""} onChange={(e) => setF({ ...f, jamKumpul: e.target.value })} placeholder="07.00" maxLength={20} />
            </Bidang>
            <Bidang label="Jam berangkat">
              <input className={masukan} value={f.jamBerangkat ?? ""} onChange={(e) => setF({ ...f, jamBerangkat: e.target.value })} placeholder="07.30" maxLength={20} />
            </Bidang>
            <Bidang label="Perkiraan kembali">
              <input className={masukan} value={f.jamKembali ?? ""} onChange={(e) => setF({ ...f, jamKembali: e.target.value })} placeholder="18.00" maxLength={20} />
            </Bidang>
          </div>
          <Bidang label="Label kartu (opsional)" ket="Mis. Musim manta, Kuota kecil">
            <input className={masukan} value={f.lencana ?? ""} onChange={(e) => setF({ ...f, lencana: e.target.value })} />
          </Bidang>
          <Bidang label="Alamat halaman" ket="Kosong = dibuat dari nama. Huruf kecil dan tanda hubung.">
            <input className={masukan} value={f.slug ?? ""} onChange={(e) => setF({ ...f, slug: e.target.value })} placeholder="wayag-piaynemo-4h3m" />
          </Bidang>
          <Bidang label="Urutan tampil">
            <input type="number" className={masukan} value={f.urutan ?? 0} onChange={(e) => setF({ ...f, urutan: Number(e.target.value) })} />
          </Bidang>
          <Bidang label="URL foto sampul (opsional)" ket="Kosong = ilustrasi brand. Unggah foto ke File Manager Hostinger (public_html/foto) lalu tempel alamatnya." className="sm:col-span-2">
            <input className={masukan} value={f.foto ?? ""} onChange={(e) => setF({ ...f, foto: e.target.value })} placeholder="https://…/foto/wayag.jpg" />
          </Bidang>
          <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2">
            <input type="checkbox" className="size-5 accent-navy-700" checked={f.aktif !== false} onChange={(e) => setF({ ...f, aktif: e.target.checked })} />
            Tampil di situs publik
          </label>
        </div>
        <Bidang label="Pengantar (halaman detail)">
          <textarea className={`${masukan} min-h-24`} value={f.intro ?? ""} onChange={(e) => setF({ ...f, intro: e.target.value })} />
        </Bidang>
        <Bidang label="Sorotan" ket="Satu per baris.">
          <textarea className={`${masukan} min-h-24`} value={teks.sorotan} onChange={(e) => setTeks({ ...teks, sorotan: e.target.value })} />
        </Bidang>
        <div>
          <p className="mb-2 text-[13px] font-bold">{sehari ? "Rute hari itu (satu baris per perhentian)" : "Itinerary"}</p>
          <ol className="grid gap-3">
            {it.map((h, i) => (
              <li key={i} className="grid gap-2 rounded-2xl bg-panel-latar p-3">
                <div className="flex items-center gap-2">
                  <span className="judul-display shrink-0 text-sm text-emas-700">{sehari ? `Stop ${i + 1}` : `Hari ${i + 1}`}</span>
                  <input className={masukan} placeholder={sehari ? "Nama tempat, mis. Piaynemo" : "Judul hari"} aria-label={`Judul ${butir.toLowerCase()} ${i + 1}`} value={h.judul} onChange={(e) => ubahHari(i, "judul", e.target.value)} />
                  <button className="grid size-10 shrink-0 place-items-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya" onClick={() => setF({ ...f, itinerary: it.filter((_, j) => j !== i) })} aria-label={`Hapus ${butir.toLowerCase()} ${i + 1}`}>
                    ×
                  </button>
                </div>
                <textarea className={`${masukan} min-h-16`} placeholder={sehari ? "Yang dilakukan di sini" : "Kegiatan hari ini"} aria-label={`Kegiatan ${butir.toLowerCase()} ${i + 1}`} value={h.teks} onChange={(e) => ubahHari(i, "teks", e.target.value)} />
                <input className={masukan} placeholder="Tag, pisahkan dengan koma: Snorkeling, Pendakian ringan" aria-label={`Tag ${butir.toLowerCase()} ${i + 1}`} value={h.tag.join(", ")} onChange={(e) => ubahHari(i, "tag", e.target.value)} />
              </li>
            ))}
          </ol>
          <Tombol varian="garis" kecil className="mt-3" onClick={() => setF({ ...f, itinerary: [...it, { judul: "", teks: "", tag: [] }] })}>
            {sehari ? "Tambah perhentian" : "Tambah hari"}
          </Tombol>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Bidang label="Termasuk" ket="Satu per baris. Ikon di situs mengikuti kata di tiap baris, mis. speedboat, makan, pelampung, tiket.">
            <textarea className={`${masukan} min-h-32`} value={teks.termasuk} onChange={(e) => setTeks({ ...teks, termasuk: e.target.value })} />
          </Bidang>
          <Bidang label="Tidak termasuk" ket="Satu per baris.">
            <textarea className={`${masukan} min-h-32`} value={teks.tidak} onChange={(e) => setTeks({ ...teks, tidak: e.target.value })} />
          </Bidang>
        </div>
        <Bidang label="Perlu diketahui (opsional)" ket="Satu per baris. Mis. aturan terlambat, biaya jemput, atau syarat peserta.">
          <textarea className={`${masukan} min-h-24`} value={teks.catatan} onChange={(e) => setTeks({ ...teks, catatan: e.target.value })} />
        </Bidang>
      </div>
    </Modal>
  );
}

export default function ProdukTrip() {
  const { trip, jadwal, akun, db, muat, keLayar } = useData();
  const toast = useToast();
  const [form, setForm] = useState<Partial<Trip> | null>(null);
  const [formJadwal, setFormJadwal] = useState<{ tripId: string } | null>(null);
  const boleh = bolehProduk(akun.peran);
  const hari = hariIniWit();

  async function hapus(t: Trip) {
    if (!confirm(`Hapus trip "${t.nama}"? Trip yang sudah punya pesanan hanya disembunyikan dari situs.`)) return;
    try {
      const r = await api<{ hasil: string }>(`/api/trip/${t.id}`, { method: "DELETE" });
      toast(r.hasil === "dihapus" ? "Trip dihapus." : "Trip punya pesanan, jadi disembunyikan dari situs.");
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  async function isiContoh() {
    try {
      const r = await api<{ terisi: string[] }>("/api/contoh", { body: {} });
      toast(r.terisi.length ? `Ditambahkan: ${r.terisi.join(", ")}.` : "Tidak ada yang ditambahkan.");
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }

  return (
    <div>
      <KepalaLayar
        judul="Produk open trip"
        ket="Rute open trip yang dijual per orang. Harga, itinerary, dan isi paket di sini langsung tampil di halaman trip situs."
        aksi={boleh && db === "ok" ? <Tombol onClick={() => setForm(baru())}>Trip baru</Tombol> : undefined}
      />
      {db !== "ok" ? (
        <Kosong judul="Database belum tersambung" isi="Situs publik sementara memakai trip contoh. Sambungkan database untuk mengelola trip sendiri." aksi={<Tombol varian="garis" onClick={() => keLayar("ringkasan")}>Lihat langkahnya</Tombol>} />
      ) : trip.length === 0 ? (
        <Kosong judul="Belum ada trip" isi="Situs publik sementara memakai trip contoh. Isi data contoh untuk diedit, atau buat trip baru." aksi={boleh && <Tombol onClick={isiContoh}>Isi data contoh</Tombol>} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {trip.map((t) => {
            const mendatang = jadwal.filter((j) => j.tripId === t.id && j.mulai >= hari && j.status !== "batal");
            return (
              <Kartu key={t.id}>
                <div className="flex gap-4">
                  <div className="foto bingkai-u h-24 w-28 shrink-0" style={{ backgroundPosition: t.fotoPosisi }}>
                    {t.foto && <img src={t.foto} alt="" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-[17px] font-bold">{t.nama}</h2>
                      {!t.aktif && <Pil nada="merah">Disembunyikan</Pil>}
                      {t.lencana && <Pil nada="emas">{t.lencana}</Pil>}
                    </div>
                    <p className="mt-1 text-sm text-redup">
                      {durasiPendek(t.hari, t.malam)} · {t.titikKumpul} · kuota {t.kuota}{t.minimal > 1 ? `, minimal ${t.minimal}` : ""} · <b className="text-tinta">{rupiah(t.harga)}</b>/orang
                    </p>
                    <p className="mt-1 text-sm text-redup">
                      {mendatang.length} jadwal mendatang · {t.itinerary.length} {t.hari <= 1 && t.malam === 0 ? "perhentian" : "hari itinerary"} · <a className="font-bold text-navy-700 underline-offset-2 hover:underline" href={`/open-trip/${t.slug}`} target="_blank">/open-trip/{t.slug}</a>
                    </p>
                  </div>
                </div>
                {boleh && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Tombol kecil onClick={() => setForm(t)}>
                      Ubah
                    </Tombol>
                    <Tombol kecil varian="garis" onClick={() => setFormJadwal({ tripId: t.id })}>
                      Tambah jadwal
                    </Tombol>
                    <Tombol kecil varian="hantu" className="ml-auto text-bahaya!" onClick={() => hapus(t)}>
                      Hapus
                    </Tombol>
                  </div>
                )}
              </Kartu>
            );
          })}
        </div>
      )}
      {form && <FormTrip awal={form} tutup={() => setForm(null)} />}
      <FormJadwal awal={formJadwal ? { tripId: formJadwal.tripId, kuota: trip.find((x) => x.id === formJadwal.tripId)?.kuota } : null} buka={!!formJadwal} tutup={() => setFormJadwal(null)} />
    </div>
  );
}
