"use client";

// Tiga baris besar (judul + satu frasa). Hover: render kecil mengikuti kursor — satu elemen
// fixed yang posisinya ditulis lewat rAF (transform), gambarnya diganti lewat ref. Tanpa state React.

import Link from "next/link";
import { useEffect, useRef } from "react";

type Row = { slug: string; title: string; phrase: string; image: { src: string; alt: string } };

export default function WorkRows({ projects }: { projects: Row[] }) {
  const float = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const src = useRef<HTMLSourceElement>(null);

  useEffect(() => {
    const el = float.current;
    if (!el || !matchMedia("(pointer: fine)").matches) return;
    let x = 0, y = 0, raf = 0;
    const write = () => {
      raf = 0;
      el.style.transform = `translate3d(${x + 28}px, ${y - 90}px, 0)`;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(write);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const show = (p: Row | null) => {
    const el = float.current;
    if (!el) return;
    if (p && img.current && src.current) {
      src.current.srcset = `${p.image.src}-1280.avif`;
      img.current.src = `${p.image.src}-1280.webp`;
    }
    el.style.opacity = p ? "1" : "0";
  };

  return (
    <>
      <ul className="mt-6 border-t border-fog/15">
        {projects.map((p) => (
          <li key={p.slug} className="border-b border-fog/15">
            <Link
              href={`/work/${p.slug}`}
              onPointerEnter={() => show(p)}
              onPointerLeave={() => show(null)}
              className="group flex flex-col gap-1 py-[3.2vh] sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
            >
              <span className="display text-[clamp(2.2rem,6.4vw,6.5rem)] transition-transform duration-700 ease-[var(--ease-soft)] group-hover:translate-x-3">
                {p.title}
              </span>
              <span className="text-base text-fog-soft sm:text-lg">{p.phrase}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div
        ref={float}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[22rem] overflow-hidden rounded-[18px] opacity-0 transition-opacity duration-300 [@media(pointer:fine)]:block"
      >
        <picture>
          <source ref={src} type="image/avif" />
          <img ref={img} alt="" className="aspect-[16/9] w-full object-cover" />
        </picture>
      </div>
    </>
  );
}
