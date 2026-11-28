"use client";

// Judul bab yang "mengendap" per kata saat di-scroll (GSAP SplitText, desktop saja).
// Tanpa GSAP (HP / reduced-motion) judul tampil normal. Opacity tidak diubah,
// jadi kontras tetap terpenuhi di setiap posisi scroll.

import { useRef } from "react";
import { useScrollScene } from "@/components/MotionRoot";

export default function SplitHeading({ id, className, children }: { id: string; className?: string; children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useScrollScene(ref, ({ gsap, SplitText }, h) => {
    const split = SplitText.create(h, { type: "words" });
    gsap.from(split.words, {
      yPercent: 35,
      filter: "blur(5px)",
      stagger: 0.08,
      ease: "none",
      scrollTrigger: { trigger: h, start: "top 85%", end: "top 45%", scrub: 0.6 },
    });
  });

  return (
    <h2 ref={ref} id={id} className={className}>
      {children}
    </h2>
  );
}
