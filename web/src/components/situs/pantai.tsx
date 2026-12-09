"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/* Pemandangan di dasar hero beranda: pasir timbul dengan burung-burung di kiri, perahu yang
   berlayar bolak-balik di tengah, dan gugusan karst di ujung kanan.
   SVG ombak melar mengikuti lebar layar. Pasir timbul digambar di dalam SVG itu supaya selalu
   menempel di garis ombak; karst dan perahu berukuran tetap, jadi garis ombak sengaja dibuat
   datar di ujung kanan (tempat karst berdiri). Pelayaran perahu diserahkan ke Web Animations API:
   setelah disusun sekali, jalannya di compositor tanpa JavaScript per frame. */

const VB_W = 1440;
const VB_H = 90;

type Titik = [number, number];
/** Ruas Bézier kubik garis ombak belakang: [awal, kendali 1, kendali 2, akhir]. */
const RUAS: [Titik, Titik, Titik, Titik][] = [
  [[0, 46], [170, 16], [370, 10], [620, 38]], // punggung ombak di kiri (tempat pasir timbul)
  [[620, 38], [710, 48.1], [800, 55], [880, 55]], // turun ke lembah
  [[880, 55], [935, 55], [975, 44], [1030, 43.4]], // naik lagi
  [[1030, 43.4], [1160, 42], [1300, 42], [1440, 42]], // datar: tempat karst
];
const GARIS = `M${RUAS[0][0].join(" ")} ${RUAS.map(([, a, b, c]) => `C ${a.join(" ")}, ${b.join(" ")}, ${c.join(" ")}`).join(" ")}`;
const OMBAK_DEPAN = "M0 70 C 280 40, 560 46, 820 68 C 940 78, 1040 80, 1160 72 C 1270 64.7, 1360 62, 1440 62 L1440 90 L0 90 Z";

const kubik = (a: number, b: number, c: number, d: number, t: number) => {
  const s = 1 - t;
  return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d;
};

/** Tinggi garis ombak (satuan viewBox) di x tertentu. x tiap ruas naik terus, jadi t dicari dengan bagi dua. */
function yGaris(x: number): number {
  const r = RUAS.find((q) => x <= q[3][0]) ?? RUAS[RUAS.length - 1];
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 28; i++) {
    const t = (lo + hi) / 2;
    if (kubik(r[0][0], r[1][0], r[2][0], r[3][0], t) < x) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return kubik(r[0][1], r[1][1], r[2][1], r[3][1], t);
}

/* Tabel cuplikan: dipakai perahu (ratusan kali tiap menyusun pelayaran) dan pasir timbul. */
const LANGKAH = 6;
const TABEL: number[] = [];
for (let x = 0; x <= VB_W; x += LANGKAH) TABEL.push(yGaris(x));
const yDi = (x: number) => {
  const i = Math.min(TABEL.length - 2, Math.max(0, Math.floor(x / LANGKAH)));
  return TABEL[i] + (TABEL[i + 1] - TABEL[i]) * ((x - i * LANGKAH) / LANGKAH);
};

/* Pasir timbul: gundukan tipis di punggung ombak kiri. Sisi atasnya mengikuti garis ombak lalu
   menggembung di tengah; sisi bawahnya tersembunyi di balik ombak. Seluruhnya naik-turun pelan
   (lihat .pasir-timbul di situs.css), jadi yang tampak melebar dan menyempit seperti pasang surut. */
const PASIR_TENGGELAM = 3;
const N = 44;
const angka = (v: number) => v.toFixed(1);
const deret = (n: number, f: (i: number) => string) => Array.from({ length: n + 1 }, (_, i) => f(i)).join(" L");
/** Lebar pasir ikut melar dengan layar tetapi tingginya tidak, jadi layar sempit memakai gundukan yang lebih landai. */
function pasir(kelas: string, dari: number, ke: number, tinggi: number) {
  const punggung = (x: number, turun = 0) => {
    const u = (x - dari) / (ke - dari);
    return `${angka(x)} ${angka(yDi(x) + PASIR_TENGGELAM - (tinggi + PASIR_TENGGELAM) * Math.sin(Math.PI * u) ** 0.72 + turun)}`;
  };
  return {
    kelas,
    badan: `M${deret(N, (i) => punggung(dari + ((ke - dari) * i) / N))} L${ke} ${angka(yDi(ke) + 24)} L${dari} ${angka(yDi(dari) + 24)} Z`,
    /* garis kilau di punggung pasir, sedikit di bawah puncaknya */
    kilau: `M${deret(16, (i) => punggung(dari + (ke - dari) * (0.3 + (0.4 * i) / 16), tinggi * 0.28))}`,
    /* buih di tepi pasir: garis putih putus-putus tepat di garis air */
    buih: `M${deret(N, (i) => {
      const x = dari - 14 + ((ke - dari + 28) * i) / N;
      return `${angka(x)} ${angka(yDi(x) + 1.4)}`;
    })}`,
  };
}
const PASIR = [pasir("pasir--sempit", 80, 400, 8), pasir("pasir--lebar", 96, 436, 13)];

/** Ukuran perahu di layar dan letak garis airnya (px dari sisi atas gambar). */
const P_LEBAR = 70;
const P_TINGGI = 44;
const P_GARIS_AIR = 36;
/** Kecepatan layar, px per detik. */
const LAJU = 30;

/* Burung: letak (% dari kotak kawanan), lebar, lalu jarak dan lama geser/naik-turun/kepak. */
const BURUNG: { kiri: string; atas: string; lebar: number; dx: string; dy: string; tx: string; ty: string; tk: string; tunda: string }[] = [
  { kiri: "6%", atas: "62%", lebar: 22, dx: "8vw", dy: "-9px", tx: "11s", ty: "3.9s", tk: "1.7s", tunda: "-2s" },
  { kiri: "20%", atas: "18%", lebar: 17, dx: "6vw", dy: "8px", tx: "14s", ty: "4.6s", tk: "2.1s", tunda: "-5s" },
  { kiri: "38%", atas: "48%", lebar: 26, dx: "7vw", dy: "-11px", tx: "13s", ty: "3.3s", tk: "1.9s", tunda: "-7s" },
  { kiri: "52%", atas: "4%", lebar: 16, dx: "-9vw", dy: "9px", tx: "15s", ty: "5.2s", tk: "2.4s", tunda: "-1s" },
  { kiri: "66%", atas: "56%", lebar: 20, dx: "-6vw", dy: "-8px", tx: "10s", ty: "4.1s", tk: "1.6s", tunda: "-9s" },
  { kiri: "80%", atas: "22%", lebar: 18, dx: "-10vw", dy: "7px", tx: "12s", ty: "3.6s", tk: "2.2s", tunda: "-4s" },
  { kiri: "92%", atas: "70%", lebar: 15, dx: "-5vw", dy: "-10px", tx: "9s", ty: "4.8s", tk: "1.8s", tunda: "-6s" },
];

/* Gugusan karst. Kanvas 260 × 64 dengan garis air di sisi bawah (y = 64); kaki tiap pulau
   diteruskan ke bawah garis air supaya tertutup ombak. `tepi` = batas bawah hutan (di bawahnya
   tampak tebing kapur dan kaki yang terkikis), `kecil` = pulau yang disembunyikan di layar sempit. */
const HIJAU = "#2e7a57";
const HIJAU_TERANG = "#5aa97b";
const HIJAU_TEDUH = "#215f45";
const KAPUR = "#ece5d6";
const KAPUR_TEDUH = "#bfb298";
const TINTA = "var(--color-navy-900)";
const PULAU: { id: string; kecil?: boolean; badan: string; dari: number; ke: number; tepi: number; kilau: string[]; teduh?: string; buih: string }[] = [
  {
    id: "a",
    kecil: true,
    badan: "M12.5 84V64C12.2 62 9.5 61.2 7.5 59.2 5 55 7.5 50.5 10.5 49 11.5 45.5 16 43.5 19.5 44.8 23 43.5 27.5 46 27.5 49.5 30.5 51.5 31.5 56 29.5 59.2 27.5 61.2 24.8 62 24.5 64V84Z",
    dari: 2,
    ke: 34,
    tepi: 54.6,
    kilau: ["M10 53C10.5 50 13 47.8 16 47.5 13.5 48.8 11.5 50.8 10 53Z"],
    buih: "M4 66.6q2-1.6 4 0t4 0 4 0 4 0 4 0 4 0 4 0",
  },
  {
    id: "b",
    badan: "M45 84V64C44.5 61.5 41 60.5 38.5 58 35.5 53 37.5 47.5 41 45 41 39 45 33.5 50 32 52 27.5 58.5 25.5 62.5 28.5 68 28.5 72.5 33 72.5 38 77.5 40 81.5 45 80.5 50 83.5 52.5 84 55.5 82 58 79.5 60.5 76 61.5 75.5 64V84Z",
    dari: 32,
    ke: 88,
    tepi: 53,
    kilau: ["M43.5 48C44 42.5 47.5 37.5 52 35.5 48.2 38.8 45.4 43 43.5 48Z", "M54 30.5C56.5 28.5 60 28.3 62.5 30 59.6 29.8 56.7 30 54 30.5Z"],
    teduh: "M72.5 37.5C77.5 40 81.5 45 80.5 50 81.4 50.5 82 51 82.4 51.5H74.6C76.6 47 75.8 42 72.5 37.5Z",
    buih: "M34 67q2.5-2 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 3 0",
  },
  {
    id: "c",
    badan: "M99 84V64C98.5 61 94 60 90.5 57.5 87 52 89.5 46 93 42 93 35 97 29 101.5 26 102.5 18 107 10 113 7 116 3.5 122 3.5 124.5 7.5 130 10 133.5 17 134 24 139 27 143 34 143 41 147.5 45 149.5 52 147.5 57.5 144 60 139.5 61 139 64V84Z",
    dari: 84,
    ke: 154,
    tepi: 52,
    kilau: ["M95.5 42C96 35.5 99.5 30 104 27.5 100 31.5 97.3 36.5 95.5 42Z", "M106.5 17C108.5 12 112.5 8.5 117 7.5 112.8 10 109.3 13.2 106.5 17Z"],
    teduh: "M133.5 23C139 26.5 143 34 143 41 145.6 43.4 147.2 46.8 147.6 50.4H137.4C140 41.5 138.6 31.5 133.5 23Z",
    buih: "M88 67.4q2.6-2 5.2 0t5.2 0 5.2 0 5.2 0 5.2 0 5.2 0 5.2 0 5.2 0 5.2 0 5.2 0 5.2 0 5.2 0",
  },
  {
    id: "d",
    badan: "M164 84V64C163.5 61.5 159.5 60.5 156.5 58 153.5 53 155.5 48 159 45.5 159 40 163.5 35.5 169 35.5 172 31 179.5 30 183.5 33.5 187 31.5 192 33 193.5 37 199 36 205 39.5 205.5 45 210 46.5 213 51 211.5 55 212.5 56 212.3 57 211.5 58 208.5 60.5 204.5 61.5 204 64V84Z",
    dari: 150,
    ke: 218,
    tepi: 53.2,
    kilau: ["M161.5 48.5C162 43.5 165.5 39.5 170 38.5 166.3 41 163.5 44.4 161.5 48.5Z", "M173.5 34.5C176 32.6 179.6 32.6 182 34.5 179.2 34.1 176.3 34.1 173.5 34.5Z"],
    teduh: "M194 37C199.4 36.2 205 39.6 205.5 45 208.6 46 211 48.6 211.6 51.6H202.6C204 46.2 200.6 40.2 194 37Z",
    buih: "M154 67q2.5-2 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0",
  },
  {
    id: "e",
    kecil: true,
    badan: "M227.5 84V64C227.2 62 224 61.2 221.8 59 219 54.5 221.5 50 225 48.5 225.5 44.5 230.5 42 235 43.5 239 41.5 245 44 245.5 48.5 249.5 50.5 251.5 55 249.2 59 247 61.2 243.8 62 243.5 64V84Z",
    dari: 216,
    ke: 256,
    tepi: 54.2,
    kilau: ["M224.6 53.5C225.2 50 228.2 47 231.8 46.5 228.8 48.2 226.3 50.6 224.6 53.5Z"],
    buih: "M219 66.6q2-1.6 4 0t4 0 4 0 4 0 4 0 4 0 4 0 4 0 3 0",
  },
];
/** Batas bawah hutan: deretan lengkung kecil, seperti tajuk yang menjuntai di atas tebing. */
const tajuk = (dari: number, ke: number, y: number) => `M${dari} ${y}q2.6 2.8 5.2 0${"t5.2 0".repeat(Math.ceil((ke - dari) / 5.2))}`;

export function Pantai() {
  const pantai = useRef<HTMLDivElement>(null);
  const perahu = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = pantai.current;
    const pr = perahu.current;
    if (!el || !pr || typeof pr.animate !== "function") return;

    const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let layar: Animation | null = null;
    let kunci = "";

    const bangun = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const k = `${w}x${h}`;
      if (k === kunci) return;
      kunci = k;

      /* Perahu berlayar di antara pasir timbul dan pulau karst paling kiri yang tampak.
         Di layar sempit perahunya diperkecil supaya masih punya ruang gerak. */
      const skala = w < 640 ? 0.72 : 1;
      const setengah = (P_LEBAR * skala) / 2;
      const kiriLayar = el.getBoundingClientRect().left;
      /* Tepi-tepi diukur dari yang benar-benar tampak: ukuran pasir dan jumlah pulau berbeda per lebar layar. */
      const tampak = (pilih: string) =>
        Array.from(el.querySelectorAll(pilih))
          .map((g) => g.getBoundingClientRect())
          .filter((r) => r.width > 0);
      const pasirTampak = tampak("[data-pasir]").map((r) => r.right - kiriLayar);
      const pulauTampak = tampak("[data-pulau]").map((r) => r.left - kiriLayar);
      const tepiPasir = pasirTampak.length ? Math.max(...pasirTampak) : w * 0.3;
      const tepiKarst = pulauTampak.length ? Math.min(...pulauTampak) : w * 0.86;
      const dari = tepiPasir + setengah + 16;
      const ke = Math.max(dari + 70, tepiKarst - setengah - 4);

      const di = (px: number, hadap: 1 | -1) => {
        const x = (px / w) * VB_W;
        const dy = ((yDi(Math.min(VB_W, x + 14)) - yDi(Math.max(0, x - 14))) / VB_H) * h;
        /* Di layar sempit ombaknya memadat dan jadi curam; miring perahu dibatasi supaya tetap wajar. */
        const sudut = Math.max(-15, Math.min(15, (Math.atan2(dy, (28 / VB_W) * w) * 180) / Math.PI));
        const y = (yDi(x) / VB_H) * h - P_GARIS_AIR;
        return `translate(${(px - P_LEBAR / 2).toFixed(1)}px,${y.toFixed(1)}px) rotate(${sudut.toFixed(2)}deg) scale(${hadap * skala},${skala})`;
      };

      if (tenang) {
        pr.style.transform = di(dari + (ke - dari) * 0.6, 1);
        pr.classList.add("is-tampil");
        return;
      }

      /* Berlayar ke kanan, berhenti sebentar, putar haluan, berlayar balik, berhenti sebentar. */
      const langkah = 32;
      const lama = (ke - dari) / LAJU;
      const jeda = 1.6;
      const putaran = 2 * lama + 2 * jeda;
      const bingkai: Keyframe[] = [];
      for (let i = 0; i <= langkah; i++) bingkai.push({ transform: di(dari + ((ke - dari) * i) / langkah, 1), offset: ((lama * i) / langkah) / putaran });
      bingkai.push({ transform: di(ke, 1), offset: (lama + jeda * 0.8) / putaran });
      for (let i = 0; i <= langkah; i++) bingkai.push({ transform: di(ke - ((ke - dari) * i) / langkah, -1), offset: (lama + jeda + (lama * i) / langkah) / putaran });
      bingkai.push({ transform: di(dari, -1), offset: (2 * lama + jeda * 1.8) / putaran });
      bingkai.push({ transform: di(dari, 1), offset: 1 });

      /* Mulai dari sepertiga jalan supaya perahu langsung terlihat di tengah layar. */
      const simpan = layar ? Number(layar.currentTime ?? 0) : lama * 1000 * 0.3;
      layar?.cancel();
      layar = pr.animate(bingkai, { duration: putaran * 1000, iterations: Infinity, easing: "linear" });
      layar.currentTime = simpan % (putaran * 1000);
      pr.classList.add("is-tampil");
    };

    bangun();

    let tunda: ReturnType<typeof setTimeout> | undefined;
    const saatUbahUkuran = () => {
      clearTimeout(tunda);
      tunda = setTimeout(bangun, 150);
    };
    window.addEventListener("resize", saatUbahUkuran);

    /* Di luar layar: semua gerak dijeda supaya tidak membuang daya. */
    let pengamat: IntersectionObserver | undefined;
    if (!tenang && "IntersectionObserver" in window) {
      pengamat = new IntersectionObserver((e) => {
        const tampak = e[0].isIntersecting;
        el.classList.toggle("is-diam", !tampak);
        if (!layar) return;
        if (tampak) layar.play();
        else layar.pause();
      });
      pengamat.observe(el);
    }

    return () => {
      clearTimeout(tunda);
      window.removeEventListener("resize", saatUbahUkuran);
      pengamat?.disconnect();
      layar?.cancel();
    };
  }, []);

  return (
    <div ref={pantai} className="pantai" aria-hidden="true">
      {/* Gugusan karst di ujung kanan, di belakang ombak: ombak belakang menutup kakinya. */}
      <svg className="karst" viewBox="0 0 260 64">
        <defs>
          {PULAU.map((p) => (
            <clipPath key={p.id} id={`karst-${p.id}`}>
              <path d={p.badan} />
            </clipPath>
          ))}
        </defs>
        {PULAU.map((p) => (
          <g key={p.id} data-pulau="" className={p.kecil ? "karst__kecil" : undefined}>
            <path d={p.badan} fill={KAPUR} />
            <g clipPath={`url(#karst-${p.id})`}>
              {/* kaki yang terkikis ombak, teduh di bawah tebing yang menggantung */}
              <rect x={p.dari} y="57.8" width={p.ke - p.dari} height="28" fill={KAPUR_TEDUH} />
              {/* hutan di puncak */}
              <path d={`${tajuk(p.dari, p.ke, p.tepi)}V0H${p.dari}Z`} fill={HIJAU} />
              {p.teduh && <path d={p.teduh} fill={HIJAU_TEDUH} />}
              {p.kilau.map((d) => (
                <path key={d} d={d} fill={HIJAU_TERANG} />
              ))}
              <path d={tajuk(p.dari, p.ke, p.tepi)} fill="none" stroke={TINTA} strokeWidth="1.2" />
            </g>
            <path d={p.badan} fill="none" stroke={TINTA} strokeWidth="1.7" strokeLinejoin="round" />
          </g>
        ))}
      </svg>

      {/* Pasir timbul: tiap ukuran di lapisan sendiri di belakang ombak, supaya pasang-surutnya
          cukup menggeser lapisan itu (jalan di compositor, ombaknya tidak ikut digambar ulang). */}
      {PASIR.map((p) => (
        <svg key={p.kelas} className={`pantai__ombak pasir-timbul ${p.kelas}`} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
          <path data-pasir="" d={p.badan} fill="var(--color-pasir)" stroke={TINTA} strokeWidth="1.7" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={p.kilau} fill="none" stroke="var(--color-emas-300)" strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}

      <svg className="pantai__ombak" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <path d={`${GARIS} L${VB_W} ${VB_H} L0 ${VB_H} Z`} fill="var(--color-toska-500)" />
      </svg>

      {PASIR.map((p) => (
        <svg key={p.kelas} className={`pantai__ombak buih-pasir ${p.kelas}`} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
          <path d={p.buih} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="10 9" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}

      {/* Buih di kaki karst: digambar di depan ombak belakang, ukurannya mengikuti gambar karst. */}
      <svg className="karst" viewBox="0 0 260 64">
        <g fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".85">
          {PULAU.map((p) => (
            <path key={p.id} d={p.buih} className={p.kecil ? "karst__kecil" : undefined} />
          ))}
        </g>
      </svg>

      <svg ref={perahu} className="perahu" viewBox="0 0 70 44" width={P_LEBAR} height={P_TINGGI}>
        <g className="perahu__badan">
          {/* bendera di buritan */}
          <path d="M10 29V8" stroke={TINTA} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10.9 8.6h10.2v3.6H10.9z" fill="#d8393b" />
          <path d="M10.9 12.2h10.2v3.6H10.9z" fill="#fff" />
          <path d="M10.9 8.6h10.2v7.2H10.9" fill="none" stroke={TINTA} strokeWidth="1.3" strokeLinejoin="round" />
          {/* atap peneduh */}
          <path d="M25 29V18.5M48 29V18.5" stroke={TINTA} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="20" y="13.6" width="33" height="5.4" rx="2.7" fill="var(--color-emas-300)" stroke={TINTA} strokeWidth="1.8" />
          {/* penumpang */}
          <circle cx="30.5" cy="25.8" r="2.3" fill={TINTA} />
          <circle cx="36.6" cy="25.2" r="2.3" fill={TINTA} />
          <circle cx="42.7" cy="25.8" r="2.3" fill={TINTA} />
          {/* lambung */}
          <path d="M4 28.6h53l10.4-4.2c-1.2 8.6-6.6 13.8-14.6 13.8H14.4C8.6 38.2 5 34.6 4 28.6Z" fill="#fff" stroke={TINTA} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7.4 32.4h54.8" stroke="var(--color-toska-500)" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        {/* air di lambung: warnanya sama dengan ombak belakang, jadi perahu tampak terbenam sedikit */}
        <path d="M-2 37.2c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 9 0V44H-2Z" fill="var(--color-toska-500)" />
        <path d="M0 37.2c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 7 0" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".85" />
      </svg>

      <svg className="pantai__ombak" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <path d={OMBAK_DEPAN} fill={TINTA} />
      </svg>

      {/* Burung-burung di atas pasir timbul: tiap ekor bergeser, naik-turun, dan mengepak dengan tempo sendiri. */}
      <div className="kawanan">
        {BURUNG.map((b, i) => (
          <span
            key={i}
            className="burung"
            style={{ left: b.kiri, top: b.atas, "--lebar": `${b.lebar}px`, "--dx": b.dx, "--dy": b.dy, "--tx": b.tx, "--ty": b.ty, "--tk": b.tk, "--tunda": b.tunda } as CSSProperties}
          >
            <span className="burung__naik">
              <svg viewBox="0 0 22 12">
                <path d="M1.5 7.5Q6 1 11 6.5 16 1 20.5 7.5" fill="none" stroke={TINTA} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
