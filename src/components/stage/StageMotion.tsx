"use client";

// Penggerak panggung (desktop saja, motion diizinkan):
// - parallax mouse: pointermove hanya menyimpan koordinat; satu rAF per frame menulis
//   --mx/--my (−1..1) di [data-stage]. Tanpa state React.
// - parallax scroll: GSAP ScrollTrigger scrub, satu tween per lapisan (.p-scroll),
//   jarak = --depth vh. Di layar sentuh, CSS animation-timeline yang mengerjakan ini.

import { useEffect } from "react";
import { useGsap } from "@/components/MotionRoot";
import { useIsDesktop, useReducedMotion } from "@/lib/motion-prefs";

export default function StageMotion() {
  const kit = useGsap();
  const desktop = useIsDesktop();
  const reduced = useReducedMotion();

  // Mouse → CSS var (maks. sekali per frame).
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>("[data-stage]");
    if (!stage || !desktop || reduced) return;
    let x = 0, y = 0, raf = 0;
    const write = () => {
      raf = 0;
      stage.style.setProperty("--mx", x.toFixed(3));
      stage.style.setProperty("--my", y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      x = (e.clientX / innerWidth) * 2 - 1;
      y = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(write);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      stage.style.removeProperty("--mx");
      stage.style.removeProperty("--my");
    };
  }, [desktop, reduced]);

  // Scroll → GSAP scrub (kit hanya ada di desktop & motion diizinkan).
  useEffect(() => {
    if (!kit) return;
    const { gsap } = kit;
    const layers = gsap.utils.toArray<HTMLElement>("[data-stage] .p-scroll");
    const ctx = gsap.context(() => {
      for (const el of layers) {
        const depth = Number(el.dataset.depth ?? 0);
        gsap.to(el, {
          y: () => -(depth / 100) * innerHeight,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.6, invalidateOnRefresh: true },
        });
      }
    });
    return () => ctx.revert();
  }, [kit]);

  return null;
}
