"use client";

import { useEffect, useState } from "react";

import { api, pesanGalat } from "./api";
import { Bidang, masukan, Tombol } from "./ui";

/** Halaman masuk dashboard, sekaligus penyiapan akun pertama dengan PENYIAPAN_KUNCI. */
export default function Masuk() {
  const [mode, setMode] = useState<"muat" | "masuk" | "siapkan">("muat");
  const [kunciAda, setKunciAda] = useState(true);
  const [f, setF] = useState({ email: "", sandi: "", nama: "", kunci: "" });
  const [galat, setGalat] = useState("");
  const [kirim, setKirim] = useState(false);

  useEffect(() => {
    api<{ perlu: boolean; kunciAda: boolean }>("/api/penyiapan")
      .then((r) => {
        setKunciAda(r.kunciAda);
        setMode(r.perlu ? "siapkan" : "masuk");
      })
      .catch(() => setMode("masuk"));
  }, []);

  async function kirimForm(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setKirim(true);
    try {
      if (mode === "siapkan") await api("/api/penyiapan", { body: f });
      else await api("/api/masuk", { body: { email: f.email, sandi: f.sandi } });
      window.location.reload();
    } catch (x) {
      setGalat(pesanGalat(x));
      setKirim(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-gading px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="rounded-3xl bg-white p-3 shadow-sedang ring-1 ring-garis">
            <img src="/brand/uwais-logo-utama.webp" alt="Uwais Raja Ampat Trip" width={480} height={449} className="h-32 w-auto" />
          </span>
          <p className="eyebrow mt-4">Dashboard trip</p>
        </div>
        <form onSubmit={kirimForm} className="rounded-3xl bg-white p-6 shadow-sedang ring-1 ring-garis sm:p-8">
          {mode === "muat" && <p className="text-center text-sm text-redup">Memuat…</p>}
          {mode !== "muat" && (
            <div className="grid gap-4">
              <div>
                <h1 className="judul-display text-2xl text-navy-700">{mode === "siapkan" ? "Buat akun pertama" : "Masuk"}</h1>
                <p className="mt-1 text-sm text-redup">
                  {mode === "siapkan"
                    ? "Belum ada akun. Akun pertama berperan Developer dan bisa menambah akun tim lain."
                    : "Untuk tim Uwais: kelola jadwal, pesanan open trip, dan permintaan private trip."}
                </p>
              </div>
              {mode === "siapkan" && !kunciAda && (
                <p className="rounded-2xl bg-waspada-lembut px-4 py-3 text-sm text-waspada">
                  Isi variabel <b>PENYIAPAN_KUNCI</b> di hPanel (Websites → Node.js → Environment variables) dengan kata acak, restart aplikasi, lalu buka halaman ini lagi.
                </p>
              )}
              {mode === "siapkan" && (
                <>
                  <Bidang label="Kunci penyiapan" ket="Nilai PENYIAPAN_KUNCI di panel Hostinger.">
                    <input className={masukan} type="password" autoComplete="off" required value={f.kunci} onChange={(e) => setF({ ...f, kunci: e.target.value })} />
                  </Bidang>
                  <Bidang label="Nama">
                    <input className={masukan} autoComplete="name" required value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
                  </Bidang>
                </>
              )}
              <Bidang label="Email">
                <input className={masukan} type="email" autoComplete="username" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
              </Bidang>
              <Bidang label="Kata sandi" ket={mode === "siapkan" ? "Minimal 10 karakter." : undefined}>
                <input className={masukan} type="password" autoComplete={mode === "siapkan" ? "new-password" : "current-password"} required value={f.sandi} onChange={(e) => setF({ ...f, sandi: e.target.value })} />
              </Bidang>
              {galat && (
                <p role="alert" className="rounded-2xl bg-bahaya-lembut px-4 py-3 text-sm font-bold text-bahaya">
                  {galat}
                </p>
              )}
              <Tombol type="submit" disabled={kirim || (mode === "siapkan" && !kunciAda)} className="mt-1 w-full">
                {kirim ? "Memproses…" : mode === "siapkan" ? "Buat akun & masuk" : "Masuk"}
              </Tombol>
            </div>
          )}
        </form>
        <p className="mt-6 text-center text-sm text-redup">
          <a href="/" className="font-bold text-navy-700 underline-offset-2 hover:underline">
            ← Kembali ke situs
          </a>
        </p>
      </div>
    </main>
  );
}
