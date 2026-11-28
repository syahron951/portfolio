"use client";

// Indikator progres scroll: garis tipis di bawah navbar dengan daun kecil di ujungnya.
// Hanya transform (scaleX untuk garis, translateX untuk daun) — tanpa properti layout.

import { m, useScroll, useSpring, useTransform } from "motion/react";

export default function ScrollLeaf() {
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  // Pembungkus selebar layar digeser p × 100% → daun di tepi kirinya ikut berjalan.
  const x = useTransform(p, (v) => `${(v * 100).toFixed(3)}%`);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-3">
      <m.div className="absolute left-0 top-0 h-[2px] w-full origin-left bg-accent-soft" style={{ scaleX: p }} />
      <m.div className="absolute inset-x-0 top-[-3px] h-2.5" style={{ x }}>
        <svg viewBox="0 0 14 10" className="absolute -left-[7px] top-0 h-2.5 w-3.5 text-accent">
          <path d="M1 5c3-5 9-5 12 0-3 5-9 5-12 0Z" fill="currentColor" />
          <path d="M2.5 5h9" stroke="var(--color-surface)" strokeWidth="0.8" strokeLinecap="round" />
        </svg>
      </m.div>
    </div>
  );
}
