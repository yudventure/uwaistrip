"use client";

import { durasiPanjang, hariIniWit, LABEL_STATUS, rentangTanggal, rupiah, tanggal, tanggalPanjang } from "@/lib/format";
import type { Keberangkatan, Pembayaran, Pengaturan, Pesanan, Peserta, Trip } from "@/lib/tipe";
import { nominalDp, sisaTagihan } from "./status";

/** Dokumen cetak (invoice, manifest) dibuka di jendela baru, lalu dialog cetak/Simpan PDF browser. */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const GAYA = `
@font-face{font-family:Cinzel;src:url(/fonts/Cinzel-latin.woff2) format("woff2");font-weight:400 900}
@font-face{font-family:"Plus Jakarta Sans";src:url(/fonts/PlusJakartaSans-latin.woff2) format("woff2");font-weight:200 800}
*{box-sizing:border-box}body{margin:0;font:14px/1.5 "Plus Jakarta Sans",system-ui,sans-serif;color:#14233a;background:#fff}
.hal{max-width:800px;margin:0 auto;padding:40px 44px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;border-bottom:3px solid #ac8858;padding-bottom:18px}
header img{height:56px}
h1{font-family:Cinzel,serif;font-weight:600;color:#053264;margin:0;font-size:26px;letter-spacing:.02em}
.kecil{color:#55637a;font-size:12px}.kanan{text-align:right}
table{width:100%;border-collapse:collapse;margin-top:18px}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #ded7c8;vertical-align:top}
th{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#7a5a2c;background:#f7f3ea}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.blok{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px}
.kotak{background:#f7f3ea;border-radius:10px;padding:12px 14px}
.total td{font-weight:800;font-size:15px;color:#053264}
footer{margin-top:32px;padding-top:14px;border-top:1px solid #ded7c8;color:#55637a;font-size:12px}
.cap{display:inline-block;padding:2px 10px;border-radius:999px;background:#e3ecf2;color:#2e5a75;font-weight:700;font-size:12px}
@media print{.hal{padding:0}.tombol{display:none}}
.tombol{position:fixed;right:16px;top:16px;padding:10px 18px;border:0;border-radius:999px;background:#053264;color:#fff;font:700 14px "Plus Jakarta Sans",sans-serif;cursor:pointer}
`;

function buka(judul: string, isi: string) {
  const w = window.open("", "_blank");
  if (!w) {
    alert("Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini.");
    return;
  }
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(judul)}</title><style>${GAYA}</style></head><body><button class="tombol" onclick="print()">Cetak / Simpan PDF</button><div class="hal">${isi}</div></body></html>`);
  w.document.close();
}

const kepala = (judul: string, kanan: string) => `<header><div><img src="/brand/uwais-logo-horizontal.svg" alt="Uwais Raja Ampat Trip"><p class="kecil" style="margin:8px 0 0">Raja Ampat Seutuhnya.</p></div><div class="kanan"><h1>${esc(judul)}</h1>${kanan}</div></header>`;

export function cetakInvoice(p: Pesanan, bayar: Pembayaran[], s: Pengaturan, trip?: Trip) {
  const dp = nominalDp(p);
  const sisa = sisaTagihan(p);
  const tgl = p.mulai && p.selesai ? rentangTanggal(p.mulai, p.selesai) : "Tanggal menyusul";
  const kontak = [s.waTampil || s.waNomor, s.email, s.instagram && `@${s.instagram}`].filter(Boolean).map((x) => esc(String(x))).join(" · ");
  buka(
    `Invoice ${p.kode}`,
    `${kepala("Invoice", `<p class="kecil" style="margin:4px 0 0">No. <b>${esc(p.kode)}</b><br>Tanggal ${tanggal(hariIniWit())}<br><span class="cap">${esc(LABEL_STATUS[p.status])}</span></p>`)}
    <div class="blok">
      <div class="kotak"><div class="kecil">Kepada</div><b>${esc(p.nama.replace(/^Contoh – /, ""))}</b><br>${esc(p.telepon)}${p.email ? `<br>${esc(p.email)}` : ""}${p.asal ? `<br>${esc(p.asal)}` : ""}</div>
      <div class="kotak"><div class="kecil">Perjalanan</div><b>${esc(p.judul || "Private trip")}</b><br>${esc(tgl)}${trip ? `<br>${esc(durasiPanjang(trip.hari, trip.malam))}, titik kumpul ${esc(trip.titikKumpul)}` : ""}</div>
    </div>
    <table><thead><tr><th>Uraian</th><th class="n">Jumlah</th><th class="n">Harga</th><th class="n">Subtotal</th></tr></thead><tbody>
      <tr><td>${esc(p.judul || "Private trip")}<br><span class="kecil">${esc(tgl)}</span></td><td class="n">${p.pax} orang</td><td class="n">${rupiah(p.hargaPerOrang)}</td><td class="n">${rupiah(p.total)}</td></tr>
      ${p.total != null && p.hargaPerOrang != null && p.total !== p.hargaPerOrang * p.pax ? `<tr><td colspan="3">Penyesuaian (diskon/biaya tambahan)</td><td class="n">${rupiah(p.total - p.hargaPerOrang * p.pax)}</td></tr>` : ""}
      <tr class="total"><td colspan="3">Total</td><td class="n">${rupiah(p.total)}</td></tr>
    </tbody></table>
    <table><thead><tr><th>Pembayaran</th><th>Tanggal</th><th class="n">Jumlah</th></tr></thead><tbody>
      ${bayar.length ? bayar.map((b) => `<tr><td>${esc({ dp: "Uang muka", pelunasan: "Pelunasan", lainnya: "Pembayaran", refund: "Refund" }[b.jenis])} (${esc(b.metode)})</td><td>${tanggal(b.tanggal)}</td><td class="n">${b.jenis === "refund" ? "−" : ""}${rupiah(b.jumlah)}</td></tr>`).join("") : `<tr><td colspan="3" class="kecil">Belum ada pembayaran. Uang muka ${p.dpPersen}%: <b>${rupiah(dp)}</b></td></tr>`}
      <tr class="total"><td colspan="2">Sisa tagihan</td><td class="n">${rupiah(sisa)}</td></tr>
    </tbody></table>
    <div class="blok">
      <div><div class="kecil">Transfer ke</div>${s.rekening?.length ? s.rekening.map((r) => `<b>${esc(r.bank)} ${esc(r.nomor)}</b><br>a.n. ${esc(r.nama)}`).join("<br><br>") : "Nomor rekening dikirim admin lewat WhatsApp."}</div>
      <div class="kecil">${p.mulai ? `Pelunasan paling lambat ${esc(tanggalPanjang(new Date(Date.parse(p.mulai) - s.pelunasanHari * 86400e3).toISOString().slice(0, 10)))}.<br>` : ""}${esc(s.kebijakanBatal || "")}</div>
    </div>
    <footer>Uwais Raja Ampat Trip · ${esc(s.area || "Raja Ampat")}${kontak ? ` · ${kontak}` : ""}</footer>`,
  );
}

export function cetakManifest(j: Keberangkatan, trip: Trip | undefined, pesanan: Pesanan[], peserta: (id: string) => Peserta[]) {
  const aktif = pesanan.filter((p) => p.status !== "batal");
  let no = 0;
  const baris = aktif
    .flatMap((p) => {
      const daftar = peserta(p.id);
      const isi = daftar.length ? daftar : [{ nama: `${p.nama} (+${p.pax - 1} belum dicatat)`, telepon: p.telepon, identitas: "", lahir: null, kelamin: "", catatan: "" } as Peserta];
      return isi.map(
        (x) =>
          `<tr><td class="n">${++no}</td><td><b>${esc(x.nama)}</b>${x.kelamin ? ` (${x.kelamin})` : ""}</td><td>${esc(x.identitas || "")}</td><td>${x.lahir ? tanggal(x.lahir) : ""}</td><td>${esc(x.telepon || "")}</td><td>${esc(p.kode)}<br><span class="kecil">${esc(LABEL_STATUS[p.status])}</span></td><td>${esc(x.catatan || "")}</td></tr>`,
      );
    })
    .join("");
  buka(
    `Manifest ${trip?.nama ?? ""} ${j.mulai}`,
    `${kepala("Manifest", `<p class="kecil" style="margin:4px 0 0"><b>${esc(trip?.nama ?? "Trip")}</b><br>${esc(rentangTanggal(j.mulai, j.selesai))}<br>${j.terisi} peserta terkonfirmasi · kuota ${j.kuota}</p>`)}
    <table><thead><tr><th class="n">No</th><th>Nama</th><th>No. identitas</th><th>Lahir</th><th>Telepon</th><th>Pesanan</th><th>Catatan</th></tr></thead><tbody>${baris || `<tr><td colspan="7" class="kecil">Belum ada peserta.</td></tr>`}</tbody></table>
    <footer>Dicetak ${tanggal(hariIniWit())}. Titik kumpul: ${esc(trip?.titikKumpul ?? "Sorong")}. Pesanan berstatus Baru/Menunggu DP belum terkonfirmasi.</footer>`,
  );
}
