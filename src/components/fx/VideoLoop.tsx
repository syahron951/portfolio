"use client";

// Video loop HD (dari pipeline): preload="none", hanya diputar saat terlihat,
// berhenti saat keluar layar. Reduced-motion → hanya poster (video tidak diunduh).

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion-prefs";

export type VideoSrc = { webm?: string; mp4: string; poster?: string };

// Maksimal satu video berputar di halaman: video yang mulai diputar menjeda yang lain.
let current: HTMLVideoElement | null = null;
function playExclusive(v: HTMLVideoElement) {
  if (current && current !== v) current.pause();
  current = v;
  v.play().catch(() => {});
}

export default function VideoLoop({
  src,
  className = "",
  eager = false,
  playOn = "visible",
}: {
  src: VideoSrc;
  className?: string;
  /** true = pasang sumber segera setelah idle (video pertama di layar). */
  eager?: boolean;
  /** "hover" = unduh & putar hanya saat kursor di atas elemen .group terdekat (preview proyek). */
  playOn?: "visible" | "hover";
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced || playOn !== "hover") return;
    const host = v.closest(".group") ?? v;
    const enter = () => {
      if (v.dataset.armed) playExclusive(v);
      else setArmed(true); // sumber dipasang → efek di bawah memuat & memutar
    };
    const leave = () => v.pause();
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
    };
  }, [reduced, playOn]);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced || playOn !== "visible") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.dataset.armed) playExclusive(v);
          else setArmed(true);
        } else v.pause();
      },
      { rootMargin: eager ? "200px" : "0px", threshold: 0.05 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced, eager, playOn]);

  // Sumber baru saja dipasang: muat ulang elemen lalu putar.
  useEffect(() => {
    const v = ref.current;
    if (!armed || !v) return;
    v.dataset.armed = "1";
    v.load();
    playExclusive(v);
  }, [armed]);

  if (reduced) {
    return src.poster ? (
      // eslint-disable-next-line @next/next/no-img-element -- poster AVIF kecil, dekoratif
      <img src={src.poster} alt="" aria-hidden className={`object-cover ${className}`} />
    ) : null;
  }

  return (
    <video
      ref={ref}
      aria-hidden
      className={`object-cover ${className}`}
      poster={src.poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
    >
      {armed && src.webm && <source src={src.webm} type='video/webm; codecs="av01.0.05M.08"' />}
      {armed && <source src={src.mp4} type="video/mp4" />}
    </video>
  );
}
