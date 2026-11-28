"use client";

// Transparan di puncak halaman; sembunyi saat scroll ke bawah; muncul dengan
// latar blur saat scroll ke atas. Menu HP: dialog sederhana yang bisa dipakai
// keyboard (Esc menutup, fokus kembali ke tombol).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "motion/react";
import { chapters } from "@/content/chapters";
import { site } from "@/config/site";
import ThemeToggle from "@/components/ThemeToggle";

const ease = [0.16, 1, 0.3, 1] as const;
const links = chapters.slice(1);

export default function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const home = pathname === "/";
  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setAtTop(y < 24);
    setHidden(y > prev && y > 120 && !open);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = !atTop || open;

  return (
    <m.header
      className="fixed inset-x-0 top-0 z-50"
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.6, ease }}
    >
      <div
        className={`transition-[background-color,backdrop-filter,box-shadow] duration-500 ${
          solid ? "bg-bg/75 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"
        >
          <Link
            href={home ? "#pagi" : "/"}
            className="flex min-h-11 items-center gap-2.5 font-medium tracking-tight"
          >
            <span aria-hidden className="block size-3 rounded-full bg-accent" />
            {site.shortName}
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((c) => (
              <li key={c.id}>
                <a
                  href={href(c.id)}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-[0.95rem] text-text-soft transition-colors duration-300 hover:bg-tint hover:text-text"
                >
                  {c.nav}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="menu-hp"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-text transition-transform duration-500 ${open ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-text transition-transform duration-500 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <m.ul
              id="menu-hp"
              className="overflow-hidden px-5 md:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease }}
            >
              {links.map((c) => (
                <li key={c.id} className="border-t border-line first:border-t-0">
                  <a
                    href={href(c.id)}
                    onClick={() => setOpen(false)}
                    className="flex min-h-13 items-center text-lg"
                  >
                    {c.nav}
                  </a>
                </li>
              ))}
              <li className="h-4" aria-hidden />
            </m.ul>
          )}
        </AnimatePresence>
      </div>
    </m.header>
  );
}
