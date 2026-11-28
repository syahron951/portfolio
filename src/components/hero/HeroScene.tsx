"use client";

// Pemuat scene 3D (client). Di layar sentuh / tanpa WebGL tidak memuat apa pun:
// three + R3F + drei (±1 MB) hanya diunduh di desktop, setelah interaksi pertama
// (mouse/scroll/keyboard) saat browser idle.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion-prefs";
import { useIsDark } from "@/lib/theme";
import type { Tier } from "./PebbleScene";

const PebbleScene = dynamic(() => import("./PebbleScene"), { ssr: false });

/** 0 = poster saja, 1 = material ringan, 2 = kaca penuh (transmission). */
function detectTier(): 0 | Tier {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return 0;
  // Layar sentuh / HP: poster saja (melayang lewat CSS).
  if (!matchMedia("(pointer: fine)").matches) return 0;
  const canvas = document.createElement("canvas");
  if (!(canvas.getContext("webgl2") || canvas.getContext("webgl"))) return 0;
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 8;
  if (cores <= 2 || mem <= 2) return 0;
  if (cores <= 4 || mem <= 4) return 1;
  return 2;
}

const INTERACTIONS = ["pointermove", "pointerdown", "wheel", "keydown", "scroll"] as const;

export default function HeroScene() {
  const reduced = useReducedMotion();
  const dark = useIsDark();
  const ref = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<0 | Tier | null>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Layar sentuh: jangan pasang listener sama sekali.
    if (!matchMedia("(pointer: fine)").matches) return;
    let idleId = 0;
    const decide = () => setTier(detectTier());
    const schedule = () => {
      INTERACTIONS.forEach((e) => window.removeEventListener(e, schedule));
      idleId =
        "requestIdleCallback" in window
          ? window.requestIdleCallback(decide, { timeout: 1500 })
          : (setTimeout(decide, 300) as unknown as number);
    };
    INTERACTIONS.forEach((e) => window.addEventListener(e, schedule, { once: true, passive: true }));
    return () => {
      INTERACTIONS.forEach((e) => window.removeEventListener(e, schedule));
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Beri tahu wadah (Server Component) agar poster memudar saat 3D siap.
  useEffect(() => {
    ref.current?.parentElement?.toggleAttribute("data-live", ready);
  }, [ready]);

  return (
    <div
      ref={ref}
      className={`absolute inset-0 transition-opacity duration-[1400ms] ease-[var(--ease-mist)] ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      {tier ? (
        <PebbleScene
          tier={tier}
          active={inView}
          reduced={reduced}
          dark={dark}
          onReady={() => setReady(true)}
          onDecline={() => setTier(1)}
          onFallback={() => {
            setReady(false);
            setTier(0);
          }}
        />
      ) : null}
    </div>
  );
}
