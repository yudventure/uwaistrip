"use client";

import { useEffect, useRef } from "react";

/* Ombak di dasar hero beranda, dengan perahu kecil yang berlayar bolak-balik di garis ombak.
   SVG ombak melar mengikuti lebar layar, jadi lengkungnya dicuplik sekali lalu seluruh pelayaran
   diserahkan ke Web Animations API: setelah itu jalan di compositor, tanpa JavaScript per frame. */

const VB_W = 1440;
const VB_H = 90;
const GARIS = "M0 50 C 240 10, 520 10, 760 44 S 1220 96, 1440 36";
const OMBAK_DEPAN = "M0 70 C 280 40, 560 46, 820 68 S 1260 100, 1440 62 L1440 90 L0 90 Z";

/** Ukuran perahu di layar dan letak garis airnya (px dari sisi atas gambar). */
const P_LEBAR = 70;
const P_TINGGI = 44;
const P_GARIS_AIR = 36;
/** Kecepatan layar, px per detik. */
const LAJU = 30;

export function Pantai() {
  const pantai = useRef<HTMLDivElement>(null);
  const garis = useRef<SVGPathElement>(null);
  const perahu = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = pantai.current;
    const ln = garis.current;
    const pr = perahu.current;
    if (!el || !ln || !pr || typeof pr.animate !== "function") return;

    const total = ln.getTotalLength();
    const titik: [number, number][] = [];
    for (let i = 0; i <= 240; i++) {
      const p = ln.getPointAtLength((total * i) / 240);
      titik.push([p.x, p.y]);
    }
    const yDi = (x: number) => {
      for (let j = 1; j < titik.length; j++) {
        if (titik[j][0] >= x) {
          const a = titik[j - 1];
          const b = titik[j];
          return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0] || 1));
        }
      }
      return titik[titik.length - 1][1];
    };

    const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let layar: Animation | null = null;
    let kunci = "";

    const bangun = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dari = Math.max(48, w * 0.05);
      const ke = Math.max(dari + 120, w - Math.max(48, w * 0.05));
      const k = `${w}x${h}`;
      if (k === kunci) return;
      kunci = k;

      const di = (px: number, hadap: 1 | -1) => {
        const x = (px / w) * VB_W;
        const dy = ((yDi(Math.min(VB_W, x + 14)) - yDi(Math.max(0, x - 14))) / VB_H) * h;
        const sudut = (Math.atan2(dy, (28 / VB_W) * w) * 180) / Math.PI;
        const y = (yDi(x) / VB_H) * h - P_GARIS_AIR;
        return `translate(${(px - P_LEBAR / 2).toFixed(1)}px,${y.toFixed(1)}px) rotate(${sudut.toFixed(2)}deg) scaleX(${hadap})`;
      };

      if (tenang) {
        pr.style.transform = di(w * 0.7, 1);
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

    /* Di luar layar: pelayaran dijeda supaya tidak membuang daya. */
    let pengamat: IntersectionObserver | undefined;
    if (!tenang && "IntersectionObserver" in window) {
      pengamat = new IntersectionObserver((e) => {
        if (!layar) return;
        if (e[0].isIntersecting) {
          layar.play();
          pr.classList.remove("is-diam");
        } else {
          layar.pause();
          pr.classList.add("is-diam");
        }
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
      <svg className="pantai__ombak" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <path d={`${GARIS} L${VB_W} ${VB_H} L0 ${VB_H} Z`} fill="var(--color-toska-500)" />
        <path ref={garis} d={GARIS} fill="none" />
      </svg>

      <svg ref={perahu} className="perahu" viewBox="0 0 70 44" width={P_LEBAR} height={P_TINGGI}>
        <g className="perahu__badan">
          {/* bendera di buritan */}
          <path d="M10 29V8" stroke="var(--color-navy-900)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10.9 8.6h10.2v3.6H10.9z" fill="#d8393b" />
          <path d="M10.9 12.2h10.2v3.6H10.9z" fill="#fff" />
          <path d="M10.9 8.6h10.2v7.2H10.9" fill="none" stroke="var(--color-navy-900)" strokeWidth="1.3" strokeLinejoin="round" />
          {/* atap peneduh */}
          <path d="M25 29V18.5M48 29V18.5" stroke="var(--color-navy-900)" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="20" y="13.6" width="33" height="5.4" rx="2.7" fill="var(--color-emas-300)" stroke="var(--color-navy-900)" strokeWidth="1.8" />
          {/* penumpang */}
          <circle cx="30.5" cy="25.8" r="2.3" fill="var(--color-navy-900)" />
          <circle cx="36.6" cy="25.2" r="2.3" fill="var(--color-navy-900)" />
          <circle cx="42.7" cy="25.8" r="2.3" fill="var(--color-navy-900)" />
          {/* lambung */}
          <path d="M4 28.6h53l10.4-4.2c-1.2 8.6-6.6 13.8-14.6 13.8H14.4C8.6 38.2 5 34.6 4 28.6Z" fill="#fff" stroke="var(--color-navy-900)" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7.4 32.4h54.8" stroke="var(--color-toska-500)" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        {/* air di lambung: warnanya sama dengan ombak belakang, jadi perahu tampak terbenam sedikit */}
        <path d="M-2 37.2c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 9 0V44H-2Z" fill="var(--color-toska-500)" />
        <path d="M0 37.2c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 9 0 6-2.4 9 0 6 2.4 7 0" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".85" />
      </svg>

      <svg className="pantai__ombak" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <path d={OMBAK_DEPAN} fill="var(--color-navy-900)" />
      </svg>
    </div>
  );
}
