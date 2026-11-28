"use client";

// Pemuat canvas tunggul. Poster hero (server, LCP) tampil dulu; bundle 3D + GLB dimuat setelah
// interaksi pertama. HP: tekstur 1k, dpr 1, tanpa kursor.
// Fallback (tanpa WebGL, RAM ≤ 2 GB, saveData, atau FrameGuard: frame > 50 ms di dpr 1): video turntable.

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { flags, kick, pointer } from "./pose";
import { useReducedMotion } from "@/lib/motion-prefs";

const ForestCanvas = dynamic(() => import("./ForestCanvas"), { ssr: false });

type Mode = "wait" | "3d" | "video";

function capability(): { mode: Mode; mobile: boolean } {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 768;
  const c = document.createElement("canvas");
  const gl = c.getContext("webgl2") || c.getContext("webgl");
  if (!gl || nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) return { mode: "video", mobile };
  return { mode: "3d", mobile };
}

export default function ForestStage() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>("wait");
  const [mobile, setMobile] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Muat hanya saat interaksi pertama (gerak kursor, scroll, sentuh, tombol). Poster hero = tangkapan
  // canvas di pose yang sama, jadi peralihannya tak terlihat — dan parse three/GLB/shader (±1–3 dtk
  // main thread di HP) tidak jatuh ke jendela muat awal.
  useEffect(() => {
    let done = false;
    const events = ["pointermove", "pointerdown", "wheel", "keydown", "touchstart", "scroll"] as const;
    const go = () => {
      if (done) return;
      done = true;
      events.forEach((e) => window.removeEventListener(e, go));
      const c = capability();
      setMobile(c.mobile);
      setMode(c.mode);
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go));
  }, []);

  useEffect(() => {
    flags.reduced = reduced;
    kick();
  }, [reduced]);

  // Kursor (desktop): simpan koordinat, minta frame — tanpa state React.
  useEffect(() => {
    if (mode !== "3d" || mobile || reduced) return;
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
      kick();
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mode, mobile, reduced]);

  // Rotasi idle sangat pelan di hero: ticker ±30 fps hanya saat hero terlihat & tab aktif.
  useEffect(() => {
    if (mode !== "3d" || reduced) return;
    const hero = document.getElementById("awal");
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      flags.heroActive = visible;
    });
    if (hero) io.observe(hero);
    const t = setInterval(() => {
      if (visible && document.visibilityState === "visible") kick();
    }, 33);
    return () => {
      io.disconnect();
      clearInterval(t);
    };
  }, [mode, reduced]);

  const onReady = useCallback(() => {
    flags.ready = true;
    document.documentElement.toggleAttribute("data-3d", true);
    kick();
  }, []);
  const onFail = useCallback(() => {
    document.documentElement.toggleAttribute("data-3d", false);
    setMode("video");
  }, []);

  return (
    <div ref={box} aria-hidden className="forest-canvas pointer-events-none fixed inset-0 -z-10">
      {mode === "3d" && <ForestCanvas variant={mobile ? "1k" : "2k"} mobile={mobile} onReady={onReady} onFail={onFail} />}
      {mode === "video" && (
        <div className="absolute inset-x-0 top-[12vh] mx-auto aspect-square w-[min(80vw,34rem)]">
          <video autoPlay={!reduced} muted loop playsInline poster="/forest/turntable-poster.avif" className="size-full object-contain mix-blend-multiply">
            <source src="/forest/turntable.webm" type='video/webm; codecs="av01.0.05M.08"' />
            <source src="/forest/turntable.mp4" type="video/mp4" />
          </video>
        </div>
      )}
    </div>
  );
}
