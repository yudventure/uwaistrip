"use client";

import { useCallback, useEffect, useState } from "react";

import { cx } from "./gaya";
import { Ikon } from "./ikon";

/** Trip favorit pengunjung, disimpan di browser (tanpa akun). Kuncinya slug trip. */
const KUNCI = "uwais-favorit";
const PERISTIWA = "uwais-favorit";

function baca(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 50) : [];
  } catch {
    return [];
  }
}

export function useFavorit() {
  const [daftar, setDaftar] = useState<string[]>([]);
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    const muat = () => setDaftar(baca());
    muat();
    setSiap(true);
    window.addEventListener(PERISTIWA, muat);
    window.addEventListener("storage", muat);
    return () => {
      window.removeEventListener(PERISTIWA, muat);
      window.removeEventListener("storage", muat);
    };
  }, []);
  const ubah = useCallback((slug: string) => {
    const kini = baca();
    const baru = kini.includes(slug) ? kini.filter((x) => x !== slug) : [slug, ...kini];
    try {
      localStorage.setItem(KUNCI, JSON.stringify(baru));
    } catch {
      /* mode privat: abaikan */
    }
    window.dispatchEvent(new Event(PERISTIWA));
  }, []);
  return { daftar, siap, ada: (slug: string) => daftar.includes(slug), ubah };
}

/** Tombol hati di pojok kartu trip. Berada di atas tautan kartu (z-10). */
export function TombolFavorit({ slug, nama, className, terang = true }: { slug: string; nama: string; className?: string; terang?: boolean }) {
  const { ada, ubah } = useFavorit();
  const aktif = ada(slug);
  return (
    <button
      type="button"
      aria-pressed={aktif}
      aria-label={aktif ? `Hapus ${nama} dari favorit` : `Simpan ${nama} ke favorit`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        ubah(slug);
      }}
      className={cx(
        "relative z-10 grid size-10 place-items-center rounded-full backdrop-blur-sm transition-transform active:scale-90",
        terang ? "bg-white/25 text-white ring-1 ring-white/60 hover:bg-white/40" : "bg-white text-navy-700 shadow-kecil ring-1 ring-garis hover:text-bahaya",
        aktif && "text-[#ff5a6e]",
        className,
      )}
    >
      <Ikon nama="heart" ukuran={20} className={aktif ? "fill-current" : ""} />
    </button>
  );
}
