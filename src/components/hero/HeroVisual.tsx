"use client";

// Poster statis (render dari scene yang sama) tampil sejak paint pertama —
// aman untuk LCP dan untuk perangkat tanpa WebGL. Setelah halaman selesai dimuat
// dan browser idle, scene 3D dimuat lazy dan di-fade di atas poster.

import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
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
  if (cores <= 2 || mem <= 2) return 0; // HP kelas bawah
  const coarse = matchMedia("(pointer: coarse)").matches;
  if (coarse || cores <= 4 || mem <= 4) return 1;
  return 2;
}

const SIZE = 1200;
const common = { alt: "", width: SIZE, height: SIZE, sizes: "(min-width: 1024px) 46vw, 88vw" };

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
      idleId =
        "requestIdleCallback" in window
          ? window.requestIdleCallback(decide, { timeout: 2500 })
          : (setTimeout(decide, 1200) as unknown as number);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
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
    props: { srcSet: darkSrcSet },
  } = getImageProps({ ...common, src: "/hero/pebble-dark.webp" });
  const { props: lightProps } = getImageProps({
    ...common,
    src: "/hero/pebble-light.webp",
    priority: true,
  });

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
