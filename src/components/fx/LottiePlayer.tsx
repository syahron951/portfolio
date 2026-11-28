"use client";

// Pemutar Lottie ringan: lottie-web build "light" (SVG, ±46 KB gz) dimuat lazy saat
// elemen mendekati layar. Diputar hanya saat terlihat (atau saat hover / dipicu).
// Reduced-motion → frame terakhir, diam. Tanpa file → `fallback`.

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
import { useReducedMotion } from "@/lib/motion-prefs";

type Mode = "loop-visible" | "hover" | "trigger";

let lib: Promise<typeof import("lottie-web/build/player/lottie_light")> | null = null;
const loadLottie = () => (lib ??= import("lottie-web/build/player/lottie_light"));

export default function LottiePlayer({
  src,
  mode = "loop-visible",
  play = false,
  className = "",
  fallback = null,
}: {
  src: string | null;
  mode?: Mode;
  /** untuk mode "trigger": true → putar sekali dari awal */
  play?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimationItem | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !src) return;
    let alive = true;
    let visible = false;

    const start = async () => {
      const [{ default: lottie }, data] = await Promise.all([loadLottie(), fetch(src).then((r) => r.json())]);
      if (!alive) return;
      const a = lottie.loadAnimation({
        container: el,
        renderer: "svg",
        loop: mode === "loop-visible",
        autoplay: false,
        animationData: data,
        rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
      });
      anim.current = a;
      a.addEventListener("DOMLoaded", () => {
        if (reduced) a.goToAndStop(a.totalFrames - 1, true);
        else if (mode === "loop-visible" && visible) a.play();
      });
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !anim.current) start();
        const a = anim.current;
        if (!a || reduced) return;
        if (mode === "loop-visible") {
          if (visible) a.play();
          else a.pause();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);

    const onEnter = () => !reduced && anim.current?.goToAndPlay(0, true);
    if (mode === "hover") el.parentElement?.addEventListener("pointerenter", onEnter);

    return () => {
      alive = false;
      io.disconnect();
      el.parentElement?.removeEventListener("pointerenter", onEnter);
      anim.current?.destroy();
      anim.current = null;
    };
  }, [src, mode, reduced]);

  useEffect(() => {
    if (mode !== "trigger" || !play || reduced) return;
    anim.current?.goToAndPlay(0, true);
  }, [mode, play, reduced]);

  if (!src) return <>{fallback}</>;
  return <div ref={box} aria-hidden className={className} />;
}
