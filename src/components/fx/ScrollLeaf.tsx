"use client";

// Indikator progres scroll: garis tipis di bawah navbar dengan daun kecil di ujungnya.

import { m, useScroll, useSpring, useTransform } from "motion/react";

export default function ScrollLeaf() {
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const left = useTransform(p, (v) => `calc(${(v * 100).toFixed(3)}% - 7px)`);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-3">
      <m.div className="absolute left-0 top-0 h-[2px] w-full origin-left bg-accent-soft" style={{ scaleX: p }} />
      <m.svg viewBox="0 0 14 10" className="absolute top-[-3px] h-2.5 w-3.5 text-accent" style={{ left }}>
        <path d="M1 5c3-5 9-5 12 0-3 5-9 5-12 0Z" fill="currentColor" />
        <path d="M2.5 5h9" stroke="var(--color-surface)" strokeWidth="0.8" strokeLinecap="round" />
      </m.svg>
    </div>
  );
}
