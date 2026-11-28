"use client";

// Gambar pulau per bab. Bab aktif (yang melewati tengah layar) → data-active pada panggung;
// crossfade + zoom pelan murni CSS (transition opacity/transform). Gambar bab dipasang
// hanya saat bab berjarak ≤ 1 layar — elemen fixed selalu "terlihat", jadi <img> lazy
// tidak cukup untuk menunda unduhan. State React berubah paling banyak sekali per bab.

import { useEffect, useState } from "react";
import { chapters } from "@/content/chapters";

const SRC = (theme: "light" | "dark", k: number, w: 1280 | 2560, ext: "avif" | "webp") =>
  `/stage/${theme}/island-${k}-${w}.${ext}`;

function Frame({ k, theme }: { k: number; theme: "light" | "dark" }) {
  const hero = k === 0 && theme === "light";
  return (
    <picture className={theme === "dark" ? "hidden dark:contents" : "contents dark:hidden"}>
      <source type="image/avif" media="(min-width: 1024px)" srcSet={SRC(theme, k, 2560, "avif")} />
      <source type="image/avif" srcSet={SRC(theme, k, 1280, "avif")} />
      <source type="image/webp" media="(min-width: 1024px)" srcSet={SRC(theme, k, 2560, "webp")} />
      <img
        src={SRC(theme, k, 1280, "webp")}
        alt=""
        width={2560}
        height={1440}
        decoding="async"
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? "high" : "low"}
        className="stage-island-img"
      />
    </picture>
  );
}

export default function IslandFrames({ count }: { count: number }) {
  // Bab 0 & 1 dipasang sejak awal (hero + bab berikutnya); sisanya saat didekati.
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0, 1]));

  useEffect(() => {
    const stage = document.querySelector<HTMLElement>("[data-stage]");
    const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    // Bab aktif: yang melintasi garis tengah layar.
    const active = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const k = els.indexOf(e.target as HTMLElement);
          if (stage && k >= 0) stage.dataset.active = String(k);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    // Pasang gambar bab ±1 layar sebelum terlihat.
    const near = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const k = els.indexOf(e.target as HTMLElement);
          setMounted((m) => (m.has(k) ? m : new Set(m).add(k)));
        }
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    els.forEach((el) => {
      active.observe(el);
      near.observe(el);
    });
    return () => {
      active.disconnect();
      near.disconnect();
    };
  }, []);

  return (
    <>
      {Array.from({ length: count }, (_, k) => (
        <div key={k} className="stage-island" data-k={k}>
          {mounted.has(k) && (
            <>
              <Frame k={k} theme="light" />
              <Frame k={k} theme="dark" />
            </>
          )}
        </div>
      ))}
    </>
  );
}
