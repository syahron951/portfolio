"use client";

// GSAP + ScrollTrigger dimuat dinamis setelah first paint (idle), di semua perangkat,
// kecuali prefers-reduced-motion. Satu timeline scrub menggerakkan tunggul 3D & label.
// useGsap() → null bila belum dimuat / reduced-motion (komponen harus tetap terbaca tanpa gerak).

import { createContext, useContext, useEffect, useState } from "react";
import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ScrollTriggerT } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/motion-prefs";

export type GsapKit = { gsap: typeof Gsap; ScrollTrigger: typeof ScrollTriggerT };

const GsapContext = createContext<GsapKit | null>(null);

export function useGsap() {
  return useContext(GsapContext);
}

export default function MotionRoot({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState<GsapKit | null>(null);

  useEffect(() => {
    if (reduced || loaded) return;
    let alive = true;
    const load = () =>
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
        if (!alive) return;
        g.gsap.registerPlugin(st.ScrollTrigger);
        setLoaded({ gsap: g.gsap, ScrollTrigger: st.ScrollTrigger });
      });
    const id = "requestIdleCallback" in window ? window.requestIdleCallback(load, { timeout: 1200 }) : (setTimeout(load, 300) as unknown as number);
    return () => {
      alive = false;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [reduced, loaded]);

  return <GsapContext.Provider value={reduced ? null : loaded}>{children}</GsapContext.Provider>;
}
