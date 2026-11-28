"use client";

// Kartu miring lembut mengikuti kursor (adaptasi pola "Tilted Card" React Bits, MIT +
// Commons Clause — ditulis ulang dengan Motion, sudut kecil & pegas tanpa pantulan).
// Hanya desktop; di layar sentuh / reduced-motion kartu diam.

import { useRef } from "react";
import { m, useMotionValue, useSpring, useTransform } from "motion/react";
import { useIsDesktop, useReducedMotion } from "@/lib/motion-prefs";

const spring = { stiffness: 140, damping: 22, mass: 0.6 };

export default function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const desktop = useIsDesktop();
  const reduced = useReducedMotion();
  const enabled = desktop && !reduced;
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), spring);
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), spring);
  const glare = useTransform(
    px,
    (x) => `radial-gradient(60% 50% at ${((x + 0.5) * 60 + 20).toFixed(1)}% 0%, rgb(255 255 250 / 0.35), transparent 70%)`,
  );

  return (
    <m.div
      ref={ref}
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={enabled ? { rotateX: rx, rotateY: ry, transformPerspective: 1100 } : undefined}
      onPointerMove={(e) => {
        if (!enabled || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      {children}
      {enabled && (
        <m.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 [.group:hover_&]:opacity-100"
          style={{ background: glare }}
        />
      )}
    </m.div>
  );
}
