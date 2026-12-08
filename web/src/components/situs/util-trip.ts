import { hariIniWit, kunciBulan } from "@/lib/format";
import type { Keberangkatan, Trip } from "@/lib/tipe";

export const hargaDari = (t: Trip, k?: Keberangkatan | null) => (k ? (k.harga ?? t.harga) : t.harga);

/** Jadwal satu trip yang belum lewat, urut tanggal. */
export const jadwalTrip = (t: Trip, semua: Keberangkatan[]) =>
  semua.filter((k) => k.tripId === t.id && k.mulai >= hariIniWit() && k.status !== "batal" && k.status !== "selesai").sort((a, b) => a.mulai.localeCompare(b.mulai));

export const bisaDipesan = (k: Keberangkatan) => k.status === "buka" && k.sisa > 0;

/** Keberangkatan yang ditampilkan di kartu: yang terdekat dan masih ada kursi. */
export const berikutnya = (daftar: Keberangkatan[]) => daftar.find(bisaDipesan) ?? daftar.find((k) => k.status === "buka") ?? daftar[0] ?? null;

/** Bulan-bulan yang masih punya kursi, untuk filter. */
export const bulanTersedia = (daftar: Keberangkatan[]) => [...new Set(daftar.filter(bisaDipesan).map((k) => kunciBulan(k.mulai)))].sort();
