"use client";

// Poster statis (render dari scene yang sama) tampil sejak paint pertama —
// aman untuk LCP dan untuk perangkat tanpa WebGL/HP. Scene 3D (±1 MB JS +
// compile shader) baru dimuat setelah interaksi pertama pengunjung (gerak mouse,
// scroll, keyboard) saat browser idle, lalu di-fade di atas poster.

import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useDarkScheme, useReducedMotion } from "@/lib/motion-prefs";
import type { Tier } from "./PebbleScene";

const PebbleScene = dynamic(() => import("./PebbleScene"), { ssr: false });

/** 0 = poster saja, 1 = material ringan, 2 = kaca penuh (transmission). */
function detectTier(): 0 | Tier {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return 0;
  const canvas = document.createElement("canvas");
  if (!(canvas.getContext("webgl2") || canvas.getContext("webgl"))) return 0;
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 8;
  // HP / layar sentuh: poster saja. Bundle 3D terlalu mahal untuk CPU mobile.
  if (matchMedia("(pointer: coarse)").matches || cores <= 2 || mem <= 2) return 0;
  if (cores <= 4 || mem <= 4) return 1;
  return 2;
}

const SIZE = 1200;
const SIZES = "(min-width: 1024px) 46vw, 88vw";
const common = { alt: "", width: SIZE, height: SIZE, sizes: SIZES };
const INTERACTIONS = ["pointermove", "pointerdown", "wheel", "keydown", "touchstart", "scroll"] as const;

export default function HeroVisual() {
  const reduced = useReducedMotion();
  const dark = useDarkScheme();
  const ref = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<0 | Tier | null>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idleId = 0;
    const decide = () => setTier(detectTier());
    const schedule = () => {
      INTERACTIONS.forEach((e) => window.removeEventListener(e, schedule));
      idleId =
        "requestIdleCallback" in window
          ? window.requestIdleCallback(decide, { timeout: 1500 })
          : (setTimeout(decide, 300) as unknown as number);
    };
    INTERACTIONS.forEach((e) => window.addEventListener(e, schedule, { once: true, passive: true }));
    return () => {
      INTERACTIONS.forEach((e) => window.removeEventListener(e, schedule));
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      rootMargin: "120px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const {
    props: { srcSet: darkSrcSet, src: darkSrc },
  } = getImageProps({ ...common, src: "/hero/pebble-dark.webp" });
  const { props: lightProps } = getImageProps({ ...common, src: "/hero/pebble-light.webp" });
  // Preload poster yang sesuai skema warna (poster = elemen LCP).
  preload(lightProps.src, { as: "image", imageSrcSet: lightProps.srcSet, imageSizes: SIZES, fetchPriority: "high", media: "(prefers-color-scheme: light)" });
  preload(darkSrc, { as: "image", imageSrcSet: darkSrcSet, imageSizes: SIZES, fetchPriority: "high", media: "(prefers-color-scheme: dark)" });

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative aspect-square w-full [mask-image:linear-gradient(to_bottom,black_70%,transparent_98%)]"
    >
      <picture>
        <source media="(prefers-color-scheme: dark)" srcSet={darkSrcSet} sizes={common.sizes} />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- art direction via getImageProps; dekoratif (alt="") */}
        <img
          {...lightProps}
          loading="eager"
          fetchPriority="high"
          className={`absolute inset-0 size-full object-contain transition-opacity duration-1000 ${
            ready ? "opacity-0" : "opacity-100"
          }`}
        />
      </picture>
      {tier ? (
        <div
          className={`absolute inset-0 transition-opacity duration-[1400ms] ease-[var(--ease-mist)] ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <PebbleScene
            tier={tier}
            active={inView}
            reduced={reduced}
            dark={dark}
            onReady={() => setReady(true)}
            onDecline={() => setTier(1)}
            onFallback={() => {
              setReady(false);
              setTier(0);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
