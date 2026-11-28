"use client";

// Pemutar Lottie ringan: lottie-web build "light" (SVG, ±46 KB gz) dimuat lazy saat
// elemen mendekati layar. Diputar hanya saat terlihat (atau saat hover / dipicu).
// Reduced-motion → frame terakhir, diam. Tanpa file → `fallback`.

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
import { useReducedMotion } from "@/lib/motion-prefs";

type Mode = "loop-visible" | "hover" | "trigger";

let lib: Promise<typeof import("lottie-web/build/player/lottie_light")> | null = null;

// Maksimal 3 animasi Lottie aktif bersamaan; yang paling lama dijeda.
const MAX_ACTIVE = 3;
const active: AnimationItem[] = [];
function playLimited(a: AnimationItem, fromStart = false) {
  const i = active.indexOf(a);
  if (i >= 0) active.splice(i, 1);
  active.push(a);
  while (active.length > MAX_ACTIVE) active.shift()?.pause();
  if (fromStart) a.goToAndPlay(0, true);
  else a.play();
}
function stopTracking(a: AnimationItem) {
  const i = active.indexOf(a);
  if (i >= 0) active.splice(i, 1);
}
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
        else if (mode === "loop-visible" && visible) playLimited(a);
      });
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !anim.current) start();
        const a = anim.current;
        if (!a || reduced) return;
        if (mode === "loop-visible") {
          if (visible) playLimited(a);
          else {
            a.pause();
            stopTracking(a);
          }
        }
      },
      { rootMargin: "0px" }, // diputar hanya saat benar-benar terlihat
    );
    io.observe(el);

    const onEnter = () => {
      if (!reduced && anim.current) playLimited(anim.current, true);
    };
    if (mode === "hover") el.parentElement?.addEventListener("pointerenter", onEnter);

    return () => {
      alive = false;
      io.disconnect();
      el.parentElement?.removeEventListener("pointerenter", onEnter);
      if (anim.current) stopTracking(anim.current);
      anim.current?.destroy();
      anim.current = null;
    };
  }, [src, mode, reduced]);

  useEffect(() => {
    if (mode !== "trigger" || !play || reduced) return;
    if (anim.current) playLimited(anim.current, true);
  }, [mode, play, reduced]);

  if (!src) return <>{fallback}</>;
  return <div ref={box} aria-hidden className={className} />;
}
