"use client";

import { useCallback, useEffect, useState } from "react";

import { durasiPendek, hariIniWit, LABEL_JENIS, LABEL_STATUS, rentangTanggal, rupiah, tanggal, waktu } from "@/lib/format";
import { bolehBayar, bolehCatat, lihatRupiah } from "@/lib/peran";
import type { JenisBayar, Pembayaran, Pesanan, Peserta, Riwayat, StatusPesanan, SumberPesanan } from "@/lib/tipe";
import { api, pesanGalat } from "./api";
import { useData } from "./data";
import { cetakInvoice } from "./cetak";
import { ALUR_OPEN, ALUR_PRIVATE, NADA_STATUS, nominalDp, perluTindakan, sisaTagihan } from "./status";
import { Bidang, Kartu, KolomRupiah, Laci, masukan, Pil, Tombol, useToast } from "./ui";
import { linkWa, templatWa } from "./wa";

export const LABEL_SUMBER: Record<SumberPesanan, string> = {
  website: "Website",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  referensi: "Referensi teman",
  agen: "Agen/mitra",
  lainnya: "Lainnya",
};
export const LABEL_BAYAR: Record<JenisBayar, string> = { dp: "Uang muka", pelunasan: "Pelunasan", lainnya: "Lainnya", refund: "Refund" };

type Detail = { pesanan: Pesanan; peserta: Peserta[]; pembayaran: Pembayaran[]; riwayat: Riwayat[] };

function Baris({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
      <dt className="shrink-0 text-redup">{label}</dt>
      <dd className="min-w-0 text-right font-bold">{children}</dd>
    </div>
  );
}

export default function LaciPesanan() {
  const { idPesanan, bukaPesanan, pesanan, akun, muat, pengaturan, trip1, jadwal1 } = useData();
  const p = pesanan.find((x) => x.id === idPesanan);
  const toast = useToast();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [ubah, setUbah] = useState(false);

  const segarkan = useCallback(async () => {
    if (!idPesanan) return;
    try {
      setDetail(await api<Detail>(`/api/pesanan/${idPesanan}`));
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }, [idPesanan, toast]);

  useEffect(() => {
    setDetail(null);
    setUbah(false);
    void segarkan();
  }, [segarkan]);

  if (!idPesanan) return null;
  if (!p) return null;
  const tutup = () => bukaPesanan(null);
  const catat = bolehCatat(akun.peran);
  const rp = lihatRupiah(akun.peran);
  const trip = trip1(p.tripId);
  const jadwal = jadwal1(p.keberangkatanId);
  const tindakan = perluTindakan(p, pengaturan.pelunasanHari ?? 14);

  async function setStatus(s: StatusPesanan) {
    try {
      await api(`/api/pesanan/${p!.id}`, { method: "PATCH", body: { status: s } });
      toast(`Status: ${LABEL_STATUS[s]}`);
      await Promise.all([muat(), segarkan()]);
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  async function hapus() {
    if (!confirm(`Hapus pesanan ${p!.kode} atas nama ${p!.nama}? Pembayaran dan peserta ikut terhapus. Untuk pembatalan biasa, pakai status Batal.`)) return;
    try {
      await api(`/api/pesanan/${p!.id}`, { method: "DELETE" });
      toast("Pesanan dihapus.");
      tutup();
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }

  const alur = p.jenis === "private" ? ALUR_PRIVATE : ALUR_OPEN;
  return (
    <Laci
      buka
      tutup={tutup}
      judul={p.nama}
      sub={
        <span className="flex flex-wrap items-center gap-2">
          <span className="angka font-bold text-tinta">{p.kode}</span>
          <Pil nada={p.jenis === "private" ? "laguna" : "netral"}>{LABEL_JENIS[p.jenis]}</Pil>
          <Pil nada={NADA_STATUS[p.status]}>{LABEL_STATUS[p.status]}</Pil>
          {p.contoh && <Pil nada="kuning">Data contoh</Pil>}
        </span>
      }
      kaki={
        <>
          {rp && (
            <Tombol varian="garis" kecil onClick={() => cetakInvoice(p, detail?.pembayaran ?? [], pengaturan, trip)}>
              Cetak invoice
            </Tombol>
          )}
          {catat && (
            <Tombol varian="hantu" kecil className="ml-auto text-bahaya!" onClick={hapus}>
              Hapus pesanan
            </Tombol>
          )}
        </>
      }
    >
      <div className="grid gap-4">
        {tindakan && (
          <p className="rounded-2xl bg-emas-100 px-4 py-3 text-sm font-bold text-emas-700" role="status">
            {tindakan.label}
          </p>
        )}

        {catat && (
          <Kartu judul="Status" ket={p.jenis === "private" ? "Permintaan → penawaran → DP → lunas → selesai." : "Pesanan → kirim rincian → DP (kursi terkunci) → lunas → selesai."}>
            <div className="flex flex-wrap gap-2">
              {alur.map((s) => (
                <button
                  key={s}
                  onClick={() => s !== p.status && setStatus(s)}
                  aria-pressed={s === p.status}
                  className={
                    s === p.status
                      ? "rounded-full bg-navy-700 px-3.5 py-1.5 text-[13px] font-bold text-white"
                      : "rounded-full bg-white px-3.5 py-1.5 text-[13px] font-bold text-tinta ring-1 ring-panel-garis hover:ring-navy-700/40"
                  }
                >
                  {LABEL_STATUS[s]}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-redup">Mencatat pembayaran menaikkan status sendiri (DP diterima / Lunas).</p>
          </Kartu>
        )}

        {ubah && catat ? (
          <FormUbah p={p} selesai={async (simpan) => { setUbah(false); if (simpan) await Promise.all([muat(), segarkan()]); }} />
        ) : (
          <Kartu judul="Rincian" aksi={catat ? <Tombol varian="garis" kecil onClick={() => setUbah(true)}>Ubah</Tombol> : undefined}>
            <dl className="divide-y divide-panel-garis">
              <Baris label={p.jenis === "private" ? "Paket" : "Trip"}>{p.judul || "—"}{trip && ` · ${durasiPendek(trip.hari, trip.malam)}`}</Baris>
              <Baris label="Tanggal">{p.mulai && p.selesai ? rentangTanggal(p.mulai, p.selesai) : p.mulai ? tanggal(p.mulai) : "Belum ditentukan"}</Baris>
              {jadwal && <Baris label="Kursi jadwal">{jadwal.terisi}/{jadwal.kuota} terisi{jadwal.ditahan ? `, ${jadwal.ditahan} menunggu DP` : ""}</Baris>}
              <Baris label="Peserta">{p.pax} orang</Baris>
              <Baris label="Telepon">{p.telepon || "—"}</Baris>
              {p.email && <Baris label="Email">{p.email}</Baris>}
              {p.asal && <Baris label="Asal">{p.asal}</Baris>}
              <Baris label="Sumber">{LABEL_SUMBER[p.sumber]}</Baris>
              <Baris label="Masuk">{waktu(p.dibuat)}</Baris>
            </dl>
            {p.catatan && (
              <div className="mt-3 rounded-2xl bg-panel-latar px-4 py-3 text-sm">
                <p className="text-xs font-bold text-redup">Catatan tamu</p>
                <p className="mt-1 whitespace-pre-line">{p.catatan}</p>
              </div>
            )}
            {p.catatanInternal && (
              <div className="mt-3 rounded-2xl bg-emas-100/60 px-4 py-3 text-sm">
                <p className="text-xs font-bold text-emas-700">Catatan tim</p>
                <p className="mt-1 whitespace-pre-line">{p.catatanInternal}</p>
              </div>
            )}
          </Kartu>
        )}

        {rp && <Bayar p={p} daftar={detail?.pembayaran ?? []} segarkan={async () => { await Promise.all([muat(), segarkan()]); }} boleh={bolehBayar(akun.peran)} />}

        {p.telepon && akun.peran !== "pemandu" && <PesanWa p={p} />}

        <DaftarPeserta p={p} awal={detail?.peserta ?? null} boleh={catat} segarkan={async () => { await Promise.all([muat(), segarkan()]); }} />

        <Kartu judul="Riwayat">
          {!detail ? (
            <p className="text-sm text-redup">Memuat…</p>
          ) : detail.riwayat.length === 0 ? (
            <p className="text-sm text-redup">Belum ada catatan.</p>
          ) : (
            <ol className="grid gap-2">
              {detail.riwayat.map((r) => (
                <li key={r.id} className="text-sm">
                  <span className="text-xs text-redup">
                    {waktu(r.waktu)} · {r.oleh}
                  </span>
                  <p>{r.isi}</p>
                </li>
              ))}
            </ol>
          )}
        </Kartu>
      </div>
    </Laci>
  );
}

function Bayar({ p, daftar, segarkan, boleh }: { p: Pesanan; daftar: Pembayaran[]; segarkan: () => Promise<void>; boleh: boolean }) {
  const toast = useToast();
  const sisa = sisaTagihan(p);
  const dp = nominalDp(p);
  const saran = p.dibayar === 0 && dp ? dp : sisa ?? 0;
  const [f, setF] = useState({ tanggal: hariIniWit(), jumlah: saran as number | null, jenis: (p.dibayar === 0 ? "dp" : "pelunasan") as JenisBayar, metode: "transfer", catatan: "" });
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    setF((x) => ({ ...x, jumlah: saran, jenis: p.dibayar === 0 ? "dp" : "pelunasan" }));
  }, [saran, p.dibayar]);

  async function simpan() {
    setKirim(true);
    try {
      await api(`/api/pesanan/${p.id}/bayar`, { body: f });
      toast("Pembayaran dicatat.");
      await segarkan();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setKirim(false);
    }
  }
  async function hapus(b: Pembayaran) {
    if (!confirm(`Hapus pembayaran ${rupiah(b.jumlah)} tanggal ${tanggal(b.tanggal)}?`)) return;
    try {
      await api(`/api/bayar/${b.id}`, { method: "DELETE" });
      toast("Pembayaran dihapus.");
      await segarkan();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  return (
    <Kartu judul="Pembayaran">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Total", rupiah(p.total)],
          [`DP ${p.dpPersen}%`, rupiah(dp)],
          ["Dibayar", rupiah(p.dibayar)],
          ["Sisa", rupiah(sisa)],
        ].map(([l, v]) => (
          <div key={l} className="rounded-2xl bg-panel-latar px-3 py-2.5">
            <p className="text-xs text-redup">{l}</p>
            <p className="angka text-[15px] font-extrabold">{v}</p>
          </div>
        ))}
      </div>
      {p.total == null && <p className="mt-3 text-sm text-waspada">Total belum diisi. Isi harga di Rincian → Ubah supaya DP dan sisa terhitung.</p>}
      {daftar.length > 0 && (
        <ul className="mt-4 divide-y divide-panel-garis">
          {daftar.map((b) => (
            <li key={b.id} className="flex items-center gap-3 py-2 text-sm">
              <span className="w-24 shrink-0 text-redup">{tanggal(b.tanggal)}</span>
              <span className="min-w-0 flex-1 truncate">
                {LABEL_BAYAR[b.jenis]} · {b.metode}
                {b.catatan && <span className="text-redup"> · {b.catatan}</span>}
              </span>
              <span className={`angka font-bold ${b.jenis === "refund" ? "text-bahaya" : ""}`}>
                {b.jenis === "refund" ? "−" : ""}
                {rupiah(b.jumlah)}
              </span>
              {boleh && (
                <button onClick={() => hapus(b)} className="grid size-8 place-items-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya" aria-label="Hapus pembayaran">
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {boleh && p.status !== "batal" && (
        <div className="mt-4 grid gap-3 rounded-2xl border border-dashed border-panel-garis p-4 sm:grid-cols-2">
          <Bidang label="Jumlah">
            <KolomRupiah nilai={f.jumlah} ubah={(n) => setF({ ...f, jumlah: n })} />
          </Bidang>
          <Bidang label="Tanggal">
            <input type="date" className={masukan} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
          </Bidang>
          <Bidang label="Jenis">
            <select className={masukan} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as JenisBayar })}>
              {Object.entries(LABEL_BAYAR).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Bidang>
          <Bidang label="Metode">
            <select className={masukan} value={f.metode} onChange={(e) => setF({ ...f, metode: e.target.value })}>
              {["transfer", "tunai", "QRIS", "kartu", "lainnya"].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Bidang>
          <Bidang label="Catatan" className="sm:col-span-2">
            <input className={masukan} placeholder="Mis. BCA a.n. pemesan, bukti di chat" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
          </Bidang>
          <div className="sm:col-span-2">
            <Tombol onClick={simpan} disabled={kirim || !f.jumlah}>
              {kirim ? "Menyimpan…" : "Catat pembayaran"}
            </Tombol>
          </div>
        </div>
      )}
    </Kartu>
  );
}

function PesanWa({ p }: { p: Pesanan }) {
  const { pengaturan, trip1 } = useData();
  const toast = useToast();
  const daftar = templatWa(p, pengaturan, trip1(p.tripId));
  const [pilih, setPilih] = useState(daftar[0]?.id ?? "");
  const t = daftar.find((x) => x.id === pilih) ?? daftar[0];
  const [teks, setTeks] = useState(t?.teks ?? "");
  useEffect(() => {
    setTeks(t?.teks ?? "");
  }, [t?.teks]);
  if (!t) return null;
  return (
    <Kartu judul="Kirim WhatsApp" ket={`Ke ${p.telepon}. Teks bisa diubah sebelum dikirim.`}>
      <div className="mb-3 flex flex-wrap gap-2">
        {daftar.map((x) => (
          <button
            key={x.id}
            onClick={() => setPilih(x.id)}
            aria-pressed={x.id === t.id}
            className={x.id === t.id ? "rounded-full bg-laguna-600 px-3 py-1.5 text-[13px] font-bold text-white" : "rounded-full bg-panel-latar px-3 py-1.5 text-[13px] font-bold text-tinta hover:bg-panel-lembut"}
          >
            {x.label}
          </button>
        ))}
      </div>
      <textarea className={`${masukan} min-h-44 font-[inherit] text-sm`} value={teks} onChange={(e) => setTeks(e.target.value)} aria-label="Isi pesan WhatsApp" />
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={linkWa(p.telepon, teks)} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-wa px-5 py-2.5 text-sm font-bold text-white hover:brightness-110">
          Buka di WhatsApp
        </a>
        <Tombol
          varian="garis"
          onClick={async () => {
            await navigator.clipboard.writeText(teks);
            toast("Teks disalin.");
          }}
        >
          Salin teks
        </Tombol>
      </div>
    </Kartu>
  );
}

function FormUbah({ p, selesai }: { p: Pesanan; selesai: (disimpan: boolean) => Promise<void> }) {
  const { jadwal, trip1, paket, akun } = useData();
  const toast = useToast();
  const rp = lihatRupiah(akun.peran);
  const [f, setF] = useState({ ...p });
  const [kirim, setKirim] = useState(false);
  const set = <K extends keyof Pesanan>(k: K, v: Pesanan[K]) => setF((x) => ({ ...x, [k]: v }));
  const pilihanJadwal = jadwal.filter((j) => j.tripId === p.tripId || j.id === p.keberangkatanId || !p.tripId).filter((j) => j.status !== "batal" || j.id === p.keberangkatanId);

  async function simpan() {
    setKirim(true);
    try {
      const body: Record<string, unknown> = {
        nama: f.nama,
        telepon: f.telepon,
        email: f.email,
        asal: f.asal,
        pax: f.pax,
        sumber: f.sumber,
        catatan: f.catatan,
        catatanInternal: f.catatanInternal,
      };
      if (rp) Object.assign(body, { hargaPerOrang: f.hargaPerOrang, total: f.total, dpPersen: f.dpPersen });
      if (p.jenis === "open") body.keberangkatanId = f.keberangkatanId;
      else Object.assign(body, { judul: f.judul, paketId: f.paketId, mulai: f.mulai, selesai: f.selesai });
      await api(`/api/pesanan/${p.id}`, { method: "PATCH", body });
      toast("Pesanan disimpan.");
      await selesai(true);
    } catch (e) {
      toast(pesanGalat(e), "galat");
      setKirim(false);
    }
  }

  return (
    <Kartu judul="Ubah rincian">
      <div className="grid gap-3 sm:grid-cols-2">
        <Bidang label="Nama pemesan">
          <input className={masukan} value={f.nama} onChange={(e) => set("nama", e.target.value)} />
        </Bidang>
        <Bidang label="WhatsApp / telepon">
          <input className={masukan} inputMode="tel" value={f.telepon} onChange={(e) => set("telepon", e.target.value)} />
        </Bidang>
        <Bidang label="Email">
          <input className={masukan} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} />
        </Bidang>
        <Bidang label="Kota asal">
          <input className={masukan} value={f.asal} onChange={(e) => set("asal", e.target.value)} />
        </Bidang>
        {p.jenis === "open" ? (
          <Bidang label="Jadwal" className="sm:col-span-2" ket="Memindahkan jadwal memeriksa sisa kursi di jadwal tujuan.">
            <select className={masukan} value={f.keberangkatanId ?? ""} onChange={(e) => set("keberangkatanId", e.target.value || null)}>
              {pilihanJadwal.map((j) => (
                <option key={j.id} value={j.id}>
                  {trip1(j.tripId)?.nama ?? "Trip"} · {rentangTanggal(j.mulai, j.selesai)} · sisa {j.sisa}
                </option>
              ))}
            </select>
          </Bidang>
        ) : (
          <>
            <Bidang label="Paket" className="sm:col-span-2">
              <select
                className={masukan}
                value={f.paketId ?? ""}
                onChange={(e) => {
                  const pk = paket.find((x) => x.id === e.target.value);
                  setF((x) => ({ ...x, paketId: e.target.value || null, judul: pk?.nama ?? x.judul }));
                }}
              >
                <option value="">— Tanpa paket (rute khusus) —</option>
                {paket.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.nama}
                  </option>
                ))}
              </select>
            </Bidang>
            <Bidang label="Judul trip" className="sm:col-span-2">
              <input className={masukan} value={f.judul} onChange={(e) => set("judul", e.target.value)} placeholder="Mis. Private Trip Keluarga 4H3M Wayag" />
            </Bidang>
            <Bidang label="Berangkat">
              <input type="date" className={masukan} value={f.mulai ?? ""} onChange={(e) => set("mulai", e.target.value || null)} />
            </Bidang>
            <Bidang label="Pulang">
              <input type="date" className={masukan} value={f.selesai ?? ""} onChange={(e) => set("selesai", e.target.value || null)} />
            </Bidang>
          </>
        )}
        <Bidang label="Jumlah peserta">
          <input type="number" min={1} className={masukan} value={f.pax} onChange={(e) => set("pax", Math.max(1, Number(e.target.value) || 1))} />
        </Bidang>
        <Bidang label="Sumber">
          <select className={masukan} value={f.sumber} onChange={(e) => set("sumber", e.target.value as SumberPesanan)}>
            {Object.entries(LABEL_SUMBER).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Bidang>
        {rp && (
          <>
            <Bidang label="Harga per orang">
              <KolomRupiah nilai={f.hargaPerOrang} kosongBoleh ubah={(n) => setF((x) => ({ ...x, hargaPerOrang: n, total: n != null ? n * x.pax : x.total }))} />
            </Bidang>
            <Bidang label="Total" ket="Ubah bila ada diskon atau biaya tambahan.">
              <KolomRupiah nilai={f.total} kosongBoleh ubah={(n) => set("total", n)} />
            </Bidang>
            <Bidang label="DP (%)">
              <input type="number" min={0} max={100} className={masukan} value={f.dpPersen} onChange={(e) => set("dpPersen", Number(e.target.value))} />
            </Bidang>
          </>
        )}
        <Bidang label="Catatan tamu" className="sm:col-span-2">
          <textarea className={`${masukan} min-h-20`} value={f.catatan} onChange={(e) => set("catatan", e.target.value)} />
        </Bidang>
        <Bidang label="Catatan tim (tidak terlihat tamu)" className="sm:col-span-2">
          <textarea className={`${masukan} min-h-20`} value={f.catatanInternal} onChange={(e) => set("catatanInternal", e.target.value)} />
        </Bidang>
      </div>
      <div className="mt-4 flex gap-2">
        <Tombol onClick={simpan} disabled={kirim}>
          {kirim ? "Menyimpan…" : "Simpan"}
        </Tombol>
        <Tombol varian="garis" onClick={() => void selesai(false)}>
          Batal
        </Tombol>
      </div>
    </Kartu>
  );
}

type BarisPeserta = Pick<Peserta, "nama" | "telepon" | "identitas" | "lahir" | "kelamin" | "catatan">;
const pesertaKosong = (): BarisPeserta => ({ nama: "", telepon: "", identitas: "", lahir: null, kelamin: "", catatan: "" });

function DaftarPeserta({ p, awal, boleh, segarkan }: { p: Pesanan; awal: Peserta[] | null; boleh: boolean; segarkan: () => Promise<void> }) {
  const toast = useToast();
  const [baris, setBaris] = useState<BarisPeserta[]>([]);
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    if (!awal) return;
    const isi: BarisPeserta[] = awal.map(({ nama, telepon, identitas, lahir, kelamin, catatan }) => ({ nama, telepon, identitas, lahir, kelamin, catatan }));
    if (!isi.length) isi.push({ ...pesertaKosong(), nama: p.nama.replace(/^Contoh – /, ""), telepon: p.telepon });
    while (boleh && isi.length < p.pax) isi.push(pesertaKosong());
    setBaris(isi);
  }, [awal, p.pax, p.nama, p.telepon, boleh]);

  const ubah = (i: number, k: keyof BarisPeserta, v: string) => setBaris((b) => b.map((x, j) => (j === i ? { ...x, [k]: k === "lahir" ? v || null : v } : x)));
  async function simpan() {
    setKirim(true);
    try {
      await api(`/api/pesanan/${p.id}/peserta`, { method: "PUT", body: { peserta: baris } });
      toast("Daftar peserta disimpan.");
      await segarkan();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setKirim(false);
    }
  }
  const terisi = (awal ?? []).length;
  return (
    <Kartu judul="Peserta (manifest)" ket={`${terisi} dari ${p.pax} nama tercatat. Nama sesuai KTP/paspor untuk tiket kapal dan asuransi.`}>
      {!awal ? (
        <p className="text-sm text-redup">Memuat…</p>
      ) : !boleh ? (
        <ol className="grid gap-1 text-sm">
          {awal.map((x, i) => (
            <li key={x.id}>
              {i + 1}. <b>{x.nama}</b> {x.kelamin && `(${x.kelamin})`} {x.telepon && <span className="text-redup">· {x.telepon}</span>} {x.catatan && <span className="text-redup">· {x.catatan}</span>}
            </li>
          ))}
          {!awal.length && <li className="text-redup">Belum ada nama peserta.</li>}
        </ol>
      ) : (
        <>
          <div className="grid gap-3">
            {baris.map((x, i) => (
              <div key={i} className="grid gap-2 rounded-2xl bg-panel-latar p-3 sm:grid-cols-[2rem_1fr_1fr]">
                <span className="angka pt-2.5 text-sm font-bold text-redup">{i + 1}.</span>
                <input className={masukan} placeholder="Nama lengkap" aria-label={`Nama peserta ${i + 1}`} value={x.nama} onChange={(e) => ubah(i, "nama", e.target.value)} />
                <input className={masukan} placeholder="Telepon" aria-label={`Telepon peserta ${i + 1}`} value={x.telepon} onChange={(e) => ubah(i, "telepon", e.target.value)} />
                <span className="hidden sm:block" />
                <div className="grid grid-cols-[1fr_5.5rem] gap-2">
                  <input className={masukan} placeholder="No. KTP/paspor" aria-label={`Identitas peserta ${i + 1}`} value={x.identitas} onChange={(e) => ubah(i, "identitas", e.target.value)} />
                  <select className={masukan} aria-label={`Jenis kelamin peserta ${i + 1}`} value={x.kelamin} onChange={(e) => ubah(i, "kelamin", e.target.value)}>
                    <option value="">L/P</option>
                    <option value="L">L</option>
                    <option value="P">P</option>
                  </select>
                </div>
                <div className="grid grid-cols-[9.5rem_1fr_auto] gap-2">
                  <input type="date" className={masukan} aria-label={`Tanggal lahir peserta ${i + 1}`} value={x.lahir ?? ""} onChange={(e) => ubah(i, "lahir", e.target.value)} />
                  <input className={masukan} placeholder="Alergi, ukuran fin, dll." aria-label={`Catatan peserta ${i + 1}`} value={x.catatan} onChange={(e) => ubah(i, "catatan", e.target.value)} />
                  <button onClick={() => setBaris((b) => b.filter((_, j) => j !== i))} className="grid size-11 place-items-center rounded-full text-redup hover:bg-bahaya-lembut hover:text-bahaya" aria-label={`Hapus baris ${i + 1}`}>
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Tombol onClick={simpan} disabled={kirim}>
              {kirim ? "Menyimpan…" : "Simpan peserta"}
            </Tombol>
            <Tombol varian="garis" onClick={() => setBaris((b) => [...b, pesertaKosong()])}>
              Tambah baris
            </Tombol>
          </div>
        </>
      )}
    </Kartu>
  );
}
