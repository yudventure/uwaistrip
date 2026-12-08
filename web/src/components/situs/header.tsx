"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cx, penuh, tombol, tombolKecil, wadah } from "./gaya";
import { Ikon, IkonWa } from "./ikon";
import { NAV } from "./nav";

export function Header({ waHref, waLuar }: { waHref: string; waLuar: boolean }) {
  const path = usePathname();
  const [buka, setBuka] = useState(false);
  const tombolMenu = useRef<HTMLButtonElement>(null);
  const kini = (href: string) => (path === href || (href !== "/" && path.startsWith(href + "/")) ? "page" : undefined);
  const luar = waLuar ? { target: "_blank", rel: "noopener" } : {};

  useEffect(() => setBuka(false), [path]);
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
    <header className="sticky top-0 z-40 border-b border-garis bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className={cx(wadah, "flex min-h-[72px] items-center justify-between gap-6")}>
        <Link href="/" className="block shrink-0" aria-label="Uwais Raja Ampat Trip — beranda">
          <img src="/brand/uwais-logo-horizontal.svg" alt="Uwais Raja Ampat Trip" width={145} height={44} className="h-10 w-auto sm:h-11" />
        </Link>
        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex gap-6">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={kini(n.href)}
                  className="inline-block border-b-2 border-transparent py-2.5 text-[15px] font-semibold leading-5 text-tinta hover:text-navy-700 aria-[current=page]:border-emas-500 aria-[current=page]:text-navy-700"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={waHref} {...luar} className={cx(tombolKecil.wa, "max-sm:hidden")}>
            <IkonWa ukuran={18} />
            Chat WhatsApp
          </a>
          <button
            ref={tombolMenu}
            type="button"
            className="grid size-11 place-items-center rounded-[10px] text-navy-700 hover:bg-laguna-100 lg:hidden"
            aria-expanded={buka}
            aria-controls="menu-ponsel"
            aria-label={buka ? "Tutup menu" : "Buka menu"}
            onClick={() => setBuka(!buka)}
          >
            <Ikon nama={buka ? "x" : "menu"} ukuran={22} />
          </button>
        </div>
      </div>
      <nav id="menu-ponsel" aria-label="Menu" hidden={!buka} className="border-t border-garis bg-white lg:hidden">
        <ul className={cx(wadah, "py-2")}>
          {[{ href: "/", label: "Beranda" }, ...NAV].map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={n.href === "/" ? (path === "/" ? "page" : undefined) : kini(n.href)}
                className="flex min-h-12 items-center border-b border-garis/70 text-base font-semibold text-tinta aria-[current=page]:text-navy-700 aria-[current=page]:underline aria-[current=page]:decoration-emas-500 aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className={cx(wadah, "pb-5")}>
          <a href={waHref} {...luar} className={cx(tombol.wa, penuh)}>
            <IkonWa ukuran={18} />
            Chat WhatsApp
          </a>
        </div>
      </nav>
    </header>
  );
}
