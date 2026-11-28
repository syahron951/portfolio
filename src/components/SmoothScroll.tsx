"use client";

// Lenis (smooth scroll) — modul terpisah yang dimuat lewat next/dynamic HANYA di
// desktop, jadi layar sentuh tidak mengunduhnya. Saat GSAP aktif, Lenis digerakkan
// oleh gsap.ticker (satu loop rAF) dan memberi tahu ScrollTrigger tiap scroll.

import { useEffect, useMemo } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import type { GsapKit } from "./MotionRoot";

function TickerBridge({ kit }: { kit: GsapKit }) {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    const { gsap, ScrollTrigger } = kit;
    const raf = (time: number) => lenis.raf(time * 1000);
    const off = lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      off();
      gsap.ticker.remove(raf);
    };
  }, [lenis, kit]);
  return null;
}

export default function SmoothScroll({ kit }: { kit: GsapKit | null }) {
  const options = useMemo(() => ({ autoRaf: !kit, anchors: true, lerp: 0.09 }), [kit]);
  return (
    <>
      <ReactLenis root options={options} />
      {kit && <TickerBridge kit={kit} />}
    </>
  );
}
