"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cx, penuh, tombol, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { LogoEmblem } from "./logo";
import { NAV } from "./nav";

/**
 * Header situs. Ponsel dan tablet: emblem U kecil di kiri, tombol menu di kanan
 * (tombol WhatsApp ada di dalam menu). Desktop: emblem, menu, dan tombol chat.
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
      <div className={cx(wadah, "flex min-h-[60px] items-center justify-between gap-3 py-1.5 lg:grid lg:min-h-[84px] lg:grid-cols-[auto_1fr_auto] lg:gap-8")}>
        <Link href="/" aria-label="Uwais Raja Ampat Trip — beranda">
          <LogoEmblem prioritas className="h-11 w-auto lg:h-[60px]" />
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
        <a href={waHref} {...luar} className="hidden min-h-12 items-center gap-2 justify-self-end rounded-full bg-toska-600 px-5 text-[15px] font-bold text-white hover:bg-toska-700 lg:inline-flex">
          <IkonWa ukuran={20} />
          Chat WhatsApp
        </a>
        <button
          ref={tombolMenu}
          type="button"
          className="-mr-2.5 grid size-11 place-items-center rounded-full text-navy-900 hover:bg-toska-100 lg:hidden"
          aria-expanded={buka}
          aria-controls="menu-ponsel"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          onClick={() => setBuka(!buka)}
        >
          <Ikon nama={buka ? "x" : "menu"} ukuran={24} />
        </button>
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
