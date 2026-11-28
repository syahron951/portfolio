"use client";

// Kursor lembut: lingkaran sage-200 transparan yang mengikuti pointer, membesar di atas
// link/tombol. Tanpa state React per gerakan: pointermove hanya menyimpan target, satu
// rAF menulis transform langsung ke elemen (lerp, tanpa pantulan). Hover = atribut DOM.
// Hanya desktop (pointer: fine) dan bila gerak diizinkan.

import { useEffect, useRef } from "react";
import { useIsDesktop, useReducedMotion } from "@/lib/motion-prefs";

const INTERACTIVE = "a, button, [role='button'], input, textarea, summary";

export default function Cursor() {
  const desktop = useIsDesktop();
  const reduced = useReducedMotion();
  const enabled = desktop && !reduced;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    let tx = -100, ty = -100, x = -100, y = -100, raf = 0, last = 0;

    const frame = (t: number) => {
      const dt = Math.min(64, t - (last || t));
      last = t;
      const k = 1 - Math.exp(-dt / 55); // lerp lembut, tidak bergantung fps
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.dataset.visible = "";
      const hover = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      if (hover !== el.hasAttribute("data-hover")) el.toggleAttribute("data-hover", hover);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const leave = () => delete el.dataset.visible;
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[90] size-[18px] rounded-full border border-accent-soft bg-accent-soft/25 opacity-0 transition-[opacity,scale] duration-500 ease-[var(--ease-mist)] will-change-transform data-[hover]:scale-[2.4] data-[visible]:opacity-100"
    />
  );
}
