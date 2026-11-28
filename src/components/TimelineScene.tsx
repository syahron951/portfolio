"use client";

// Koreografi timeline "Jejak": garis [data-fill] terisi mengikuti scroll dan titik
// [data-dot] menyala (GSAP, desktop saja). Isi timeline tetap dirender server.

import { useRef } from "react";
import { useScrollScene } from "@/components/MotionRoot";

export default function TimelineScene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useScrollScene(ref, ({ gsap }, root) => {
    gsap.fromTo(
      root.querySelector("[data-fill]"),
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 70%", end: "bottom 60%", scrub: 0.8 },
      },
    );
    // Tiap pengalaman muncul seperti batu loncatan: naik sedikit & "mendarat".
    gsap.utils.toArray<HTMLElement>("[data-step]", root).forEach((step, i) => {
      gsap.from(step, {
        y: 34,
        scale: 0.97,
        rotate: i % 2 ? 0.6 : -0.6,
        duration: 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: step, start: "top 82%", toggleActions: "play none none reverse" },
      });
    });
    gsap.utils.toArray<HTMLElement>("[data-dot]", root).forEach((dot) => {
      gsap.fromTo(
        dot,
        { backgroundColor: "var(--color-bg)" },
        {
          backgroundColor: "var(--color-accent)",
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: { trigger: dot, start: "top 62%", toggleActions: "play none none reverse" },
        },
      );
    });
  });

  return <div ref={ref}>{children}</div>;
}
