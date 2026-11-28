"use client";

// Pemuat pulau 3D (desktop saja). Layar sentuh / tanpa WebGL / saveData tidak memuat
// three/R3F sama sekali — HP memakai video orbit (HeroVisual). Bundle 3D dimuat
// setelah halaman tampil: saat interaksi pertama, atau saat idle beberapa detik setelah load.
//
// Progres kamera: GSAP ScrollTrigger per pasangan bab (pusat bab k → pusat bab k+1)
// menulis progressRef = (k + p) / (N-1). Satu nilai, satu penulis.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useGsap } from "@/components/MotionRoot";
import { chapters } from "@/content/chapters";
import { useReducedMotion } from "@/lib/motion-prefs";
import { useIsDark } from "@/lib/theme";

const IslandCanvas = dynamic(() => import("./IslandCanvas"), { ssr: false });

function capable(): 0 | 1 | 2 {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || !matchMedia("(pointer: fine)").matches) return 0;
  const c = document.createElement("canvas");
  if (!(c.getContext("webgl2") || c.getContext("webgl"))) return 0;
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 8;
  if (cores <= 2 || mem <= 2) return 0;
  return cores <= 4 || mem <= 4 ? 1 : 2;
}

const INTERACTIONS = ["pointermove", "pointerdown", "wheel", "keydown", "scroll"] as const;

export default function IslandBackdrop({ hasModels }: { hasModels: boolean }) {
  const reduced = useReducedMotion();
  const dark = useIsDark();
  const kit = useGsap();
  const progress = useRef(0);
  const [quality, setQuality] = useState<0 | 1 | 2 | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  // Kapan memuat: interaksi pertama, atau 2,5 dtk idle setelah load.
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    let idle = 0;
    let timer = 0;
    const go = () => {
      INTERACTIONS.forEach((e) => window.removeEventListener(e, go));
      clearTimeout(timer);
      idle = "requestIdleCallback" in window
        ? window.requestIdleCallback(() => setQuality(capable()), { timeout: 1500 })
        : (setTimeout(() => setQuality(capable()), 200) as unknown as number);
    };
    INTERACTIONS.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const onLoad = () => (timer = window.setTimeout(go, 2500));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      INTERACTIONS.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener("load", onLoad);
      clearTimeout(timer);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, []);

  // Kamera mengikuti scroll (GSAP, desktop). Tanpa GSAP / reduced → diam di titik Pagi.
  useEffect(() => {
    if (!kit || !quality) return;
    const { ScrollTrigger } = kit;
    const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const last = els.length - 1;
    const triggers = els.slice(0, -1).map((el, k) =>
      ScrollTrigger.create({
        trigger: el,
        start: k === 0 ? "top top" : "center center",
        endTrigger: els[k + 1],
        end: k + 1 === last ? "bottom bottom" : "center center",
        onUpdate: (self) => {
          progress.current = (k + self.progress) / last;
        },
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, [kit, quality]);

  // Hentikan render saat bab terakhir lewat (footer) atau tab tersembunyi.
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Beri tahu halaman (poster hero memudar) saat pulau siap.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-island", ready);
  }, [ready]);

  if (!quality) return null;
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 -z-10 transition-opacity duration-[1600ms] ease-[var(--ease-mist)] ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      <IslandCanvas
        hasModels={hasModels}
        progress={progress}
        active={visible}
        reduced={reduced}
        dark={dark}
        quality={quality}
        onReady={() => setReady(true)}
        onDecline={() => setQuality(1)}
      />
    </div>
  );
}
