"use client";

/** Unduh tabel sebagai CSV (dibuka Excel/Google Sheets). */
export function unduhCsv(nama: string, kolom: string[], baris: (string | number | null | undefined)[][]) {
  const sel = (v: string | number | null | undefined) => {
    const s = v == null ? "" : String(v);
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const isi = "﻿" + [kolom, ...baris].map((r) => r.map(sel).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nama.endsWith(".csv") ? nama : `${nama}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
