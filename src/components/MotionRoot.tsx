"use client";

// Lapisan gerak global.
// - Lenis (smooth scroll) hanya di desktop & bila motion diizinkan. Di layar
//   sentuh scroll tetap native, jadi Lenis hanya menambah beban di HP.
// - GSAP + ScrollTrigger + SplitText dimuat dinamis HANYA di desktop
//   (mouse + layar lebar). Di HP/sentuh GSAP tidak diunduh sama sekali.
// - Saat GSAP aktif, Lenis digerakkan oleh gsap.ticker (satu loop rAF).
// Komponen memakai useGsap() untuk koreografi scroll; null = jangan animasikan.

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { LazyMotion } from "motion/react";
import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ScrollTriggerT } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextT } from "gsap/SplitText";
import { useIsDesktop, useReducedMotion } from "@/lib/motion-prefs";

export type GsapKit = {
  gsap: typeof Gsap;
  ScrollTrigger: typeof ScrollTriggerT;
  SplitText: typeof SplitTextT;
};

const GsapContext = createContext<GsapKit | null>(null);
const loadMotionFeatures = () => import("@/lib/motion-features").then((r) => r.default);

/** GSAP kit when scroll choreography is allowed (desktop, motion OK), else null. */
export function useGsap() {
  return useContext(GsapContext);
}

/**
 * Run a GSAP scroll scene scoped to `ref` — only on desktop with motion allowed.
 * Everything created inside `setup` is reverted on unmount (gsap.context).
 * `setup` must not depend on changing props; it runs once per kit.
 */
export function useScrollScene(
  ref: React.RefObject<HTMLElement | null>,
  setup: (kit: GsapKit, root: HTMLElement) => void,
) {
  const kit = useGsap();
  useEffect(() => {
    const root = ref.current;
    if (!kit || !root) return;
    const ctx = kit.gsap.context(() => setup(kit, root), root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kit]);
}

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

export default function MotionRoot({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const [loaded, setLoaded] = useState<GsapKit | null>(null);

  useEffect(() => {
    if (reduced || !desktop || loaded) return;
    let alive = true;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText")]).then(
      ([g, st, sp]) => {
        if (!alive) return;
        g.gsap.registerPlugin(st.ScrollTrigger, sp.SplitText);
        setLoaded({ gsap: g.gsap, ScrollTrigger: st.ScrollTrigger, SplitText: sp.SplitText });
      },
    );
    return () => {
      alive = false;
    };
  }, [reduced, desktop, loaded]);

  const kit = loaded && desktop && !reduced ? loaded : null;
  const options = useMemo(
    () => ({ autoRaf: !kit, anchors: true, lerp: 0.09 }),
    [kit],
  );

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <GsapContext.Provider value={kit}>
        {desktop && !reduced && <ReactLenis root options={options} />}
        {kit && <TickerBridge kit={kit} />}
        {children}
      </GsapContext.Provider>
    </LazyMotion>
  );
}
