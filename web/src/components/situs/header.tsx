"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cx, penuh, tombol, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { LogoEmblem } from "./logo";
import { NAV } from "./nav";

/**
 * Header situs. Ponsel: menu di kiri, logo utama di tengah, tombol WhatsApp di
 * kanan (seperti aplikasi). Desktop: logo, menu, dan tombol chat.
 */
export function Header({ waHref, waLuar }: { waHref: string; waLuar: boolean }) {
  const path = usePathname();
  const [buka, setBuka] = useState(false);
  const [gulir, setGulir] = useState(false);
  const tombolMenu = useRef<HTMLButtonElement>(null);
  const kini = (href: string) => (path === href || (href !== "/" && path.startsWith(href + "/")) ? "page" : undefined);
  const luar = waLuar ? { target: "_blank", rel: "noopener" } : {};

  useEffect(() => setBuka(false), [path]);
  useEffect(() => {
    const f = () => setGulir(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!buka) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBuka(false);
        tombolMenu.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [buka]);

  return (
    <header className={cx("sticky top-0 z-40 transition-[background,box-shadow] duration-200", gulir || buka ? "bg-white shadow-[0_6px_20px_-14px_rgba(6,31,61,.4)]" : "bg-white")}>
      <div className={cx(wadah, "grid min-h-16 grid-cols-[44px_1fr_44px] items-center gap-3 py-1.5 lg:min-h-[84px] lg:grid-cols-[auto_1fr_auto] lg:gap-8")}>
        <button
          ref={tombolMenu}
          type="button"
          className="grid size-11 place-items-center rounded-full text-navy-900 hover:bg-toska-100 lg:hidden"
          aria-expanded={buka}
          aria-controls="menu-ponsel"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          onClick={() => setBuka(!buka)}
        >
          <Ikon nama={buka ? "x" : "menu"} ukuran={24} />
        </button>
        {/* Ponsel: tanpa logo di tengah (gaya aplikasi). Desktop: emblem U di kiri. */}
        <span className="lg:hidden" aria-hidden="true" />
        <Link href="/" className="hidden lg:block" aria-label="Uwais Raja Ampat Trip — beranda">
          <LogoEmblem prioritas className="h-[60px] w-auto" />
        </Link>
        <nav aria-label="Menu utama" className="hidden justify-self-center lg:block">
          <ul className="flex gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={kini(n.href)}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold text-tinta transition-colors hover:bg-toska-100 hover:text-toska-700 aria-[current=page]:bg-toska-100 aria-[current=page]:text-toska-700"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href={waHref}
          {...luar}
          aria-label="Chat WhatsApp"
          className="grid size-11 place-items-center justify-self-end rounded-full bg-toska-100 text-toska-700 hover:bg-toska-600 hover:text-white lg:inline-flex lg:size-auto lg:min-h-12 lg:gap-2 lg:bg-toska-600 lg:px-5 lg:text-[15px] lg:font-bold lg:text-white lg:hover:bg-toska-700"
        >
          <IkonWa ukuran={20} />
          <span className="hidden lg:inline">Chat WhatsApp</span>
        </a>
      </div>
      <nav id="menu-ponsel" aria-label="Menu" hidden={!buka} className="border-t border-garis/70 bg-white lg:hidden">
        <ul className={cx(wadah, "grid gap-1 py-3")}>
          {[{ href: "/", label: "Beranda" }, ...NAV, { href: "/favorit", label: "Favorit saya" }].map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={n.href === "/" ? (path === "/" ? "page" : undefined) : kini(n.href)}
                className="flex min-h-12 items-center justify-between rounded-2xl px-4 text-base font-semibold text-tinta hover:bg-kabut aria-[current=page]:bg-toska-100 aria-[current=page]:text-toska-700"
              >
                {n.label}
                <Ikon nama="arrow" ukuran={18} className="text-redup/60" />
              </Link>
            </li>
          ))}
        </ul>
        <div className={cx(wadah, "pb-5")}>
          <a href={waHref} {...luar} className={cx(tombol.wa, penuh, "rounded-full")}>
            <IkonWa ukuran={18} />
            Chat WhatsApp
          </a>
        </div>
      </nav>
    </header>
  );
}
