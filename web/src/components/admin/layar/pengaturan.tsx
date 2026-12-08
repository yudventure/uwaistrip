"use client";

import { useCallback, useEffect, useState } from "react";

import { api, pesanGalat } from "../api";
import { useData } from "../data";
import { Bidang, Kartu, KepalaLayar, masukan, Pil, Tombol, useToast } from "../ui";

type Diagnosa = {
  db: { status: string; galat?: string; arti?: string; host?: string; database?: string; user?: string; cara?: string; variabel?: { k: string; isi: string }[] };
  env: { k: string; isi: string }[];
  smtp: boolean;
  folderData: string;
  node: string;
};

export default function Pengaturan() {
  const { pengaturan, muat, db } = useData();
  const toast = useToast();
  const [f, setF] = useState({ dpPersen: pengaturan.dpPersen, pelunasanHari: pengaturan.pelunasanHari, emailNotif: pengaturan.emailNotif });
  const [diag, setDiag] = useState<Diagnosa | null>(null);
  const [memeriksa, setMemeriksa] = useState(false);
  useEffect(() => setF({ dpPersen: pengaturan.dpPersen, pelunasanHari: pengaturan.pelunasanHari, emailNotif: pengaturan.emailNotif }), [pengaturan]);

  const periksa = useCallback(async () => {
    setMemeriksa(true);
    try {
      setDiag(await api<Diagnosa>("/api/diagnosa-db"));
    } catch (e) {
      toast(pesanGalat(e), "galat");
    } finally {
      setMemeriksa(false);
    }
  }, [toast]);
  useEffect(() => {
    periksa();
  }, [periksa]);

  async function simpan() {
    try {
      await api("/api/pengaturan", { method: "PATCH", body: f });
      toast("Pengaturan disimpan.");
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }
  async function contoh(hapus: boolean) {
    if (hapus && !confirm("Hapus semua pesanan bertanda contoh beserta pembayaran dan pesertanya? Trip, jadwal, dan paket tidak ikut terhapus.")) return;
    try {
      if (hapus) {
        const r = await api<{ dihapus: number }>("/api/contoh", { method: "DELETE" });
        toast(`${r.dihapus} pesanan contoh dihapus.`);
      } else {
        const r = await api<{ terisi: string[] }>("/api/contoh", { body: {} });
        toast(r.terisi.length ? `Ditambahkan: ${r.terisi.join(", ")}.` : "Data contoh sudah ada.");
      }
      await muat();
    } catch (e) {
      toast(pesanGalat(e), "galat");
    }
  }

  const dbOk = diag?.db.status === "ok";
  return (
    <div>
      <KepalaLayar judul="Pengaturan" ket="Aturan pembayaran, notifikasi, dan pemeriksaan sistem. Hanya developer dan pemilik." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Kartu judul="Aturan pembayaran" ket="Dipakai untuk pesanan baru dan pengingat pelunasan.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Bidang label="Uang muka (DP)" ket="Persen dari total.">
              <div className="relative">
                <input type="number" min={0} max={100} className={`${masukan} pr-10`} value={f.dpPersen} onChange={(e) => setF({ ...f, dpPersen: Number(e.target.value) })} />
                <span className="absolute inset-y-0 right-4 grid place-items-center text-redup">%</span>
              </div>
            </Bidang>
            <Bidang label="Batas pelunasan" ket="Hari sebelum berangkat.">
              <div className="relative">
                <input type="number" min={0} max={90} className={`${masukan} pr-14`} value={f.pelunasanHari} onChange={(e) => setF({ ...f, pelunasanHari: Number(e.target.value) })} />
                <span className="absolute inset-y-0 right-4 grid place-items-center text-redup">hari</span>
              </div>
            </Bidang>
            <Bidang label="Email notifikasi pesanan baru" ket="Kosong = memakai EMAIL_ADMIN. Pisahkan beberapa alamat dengan koma. Perlu SMTP." className="sm:col-span-2">
              <input className={masukan} value={f.emailNotif} onChange={(e) => setF({ ...f, emailNotif: e.target.value })} placeholder="admin@domainanda.com" />
            </Bidang>
          </div>
          <Tombol className="mt-4" onClick={simpan}>
            Simpan
          </Tombol>
        </Kartu>

        <Kartu
          judul="Pemeriksaan sistem"
          aksi={
            <Tombol kecil varian="garis" onClick={periksa} disabled={memeriksa}>
              {memeriksa ? "Memeriksa…" : "Periksa ulang"}
            </Tombol>
          }
        >
          {!diag ? (
            <p className="text-sm text-redup">Memeriksa…</p>
          ) : (
            <div className="grid gap-4 text-sm">
              <div className={`rounded-2xl p-4 ${dbOk ? "bg-sukses-lembut" : "bg-waspada-lembut"}`}>
                <p className="font-bold">{dbOk ? "Database tersambung." : "Database belum tersambung."}</p>
                {!dbOk && diag.db.galat && <p className="mt-1 break-all font-mono text-xs">{diag.db.galat}</p>}
                {!dbOk && diag.db.arti && diag.db.arti !== "Lihat pesan server di atas." && <p className="mt-1">{diag.db.arti}</p>}
                {dbOk && <p className="mt-1 text-redup">{diag.db.user}@{diag.db.host} · {diag.db.database}{diag.db.cara ? ` · lewat ${diag.db.cara}` : ""}</p>}
                {!dbOk && (
                  <p className="mt-2">
                    Di hPanel Hostinger: <b>Websites → Kelola → Node.js → Environment variables</b>. Isi DB_HOST=127.0.0.1, DB_PORT=3306, DB_NAME, DB_USER, DB_PASSWORD dari menu <b>Databases → MySQL</b>, lalu mulai ulang aplikasi. Tabel dibuat otomatis.
                  </p>
                )}
                {diag.db.variabel && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {diag.db.variabel.map((v) => (
                      <li key={v.k}>
                        <Pil nada={v.isi === "terisi" ? "hijau" : "kuning"}>
                          {v.k}: {v.isi}
                        </Pil>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p className="mb-2 font-bold">Variabel lingkungan</p>
                <ul className="flex flex-wrap gap-1.5">
                  {diag.env.map((v) => (
                    <li key={v.k}>
                      <Pil nada={v.isi === "terisi" ? "hijau" : "netral"}>
                        {v.k}: {v.isi}
                      </Pil>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-redup">Nilai “-” dianggap kosong. Variabel yang kosong tidak menghentikan situs; fiturnya saja yang belum aktif.</p>
              </div>
              <dl className="grid grid-cols-[9rem_1fr] gap-x-3 gap-y-1.5">
                <dt className="text-redup">Email (SMTP)</dt>
                <dd>{diag.smtp ? "Siap mengirim" : "Belum diatur — notifikasi email nonaktif"}</dd>
                <dt className="text-redup">Folder data</dt>
                <dd className="break-all">{diag.folderData}</dd>
                <dt className="text-redup">Node.js</dt>
                <dd>{diag.node}</dd>
              </dl>
            </div>
          )}
        </Kartu>

        <Kartu judul="Data contoh" ket="Untuk mencoba dashboard. Trip, jadwal, dan paket contoh hanya diisi bila tabelnya masih kosong; pesanan contoh bertanda “contoh” dan bisa dihapus sekaligus.">
          <div className="flex flex-wrap gap-2">
            <Tombol varian="garis" onClick={() => contoh(false)} disabled={db !== "ok"}>
              Isi data contoh
            </Tombol>
            <Tombol varian="bahaya" onClick={() => contoh(true)} disabled={db !== "ok"}>
              Hapus pesanan contoh
            </Tombol>
          </div>
        </Kartu>
      </div>
    </div>
  );
}
