"use client";

// Langit pagi yang mengalir pelan — Paper Shaders MeshGradient (Apache-2.0), versi di-pin.
// Ringan, jadi tetap jalan di HP. speed=0 saat reduced-motion. Warna ikut tema.

import { MeshGradient } from "@paper-design/shaders-react";
import { useReducedMotion } from "@/lib/motion-prefs";
import { useIsDark } from "@/lib/theme";

const LIGHT = ["#f8f8f4", "#e3e8df", "#d3dfd0", "#f1ebdd", "#eef2ea"];
const DARK = ["#18211c", "#22302a", "#2c3d33", "#1c2620", "#263329"];

export default function Sky() {
  const reduced = useReducedMotion();
  const dark = useIsDark();
  return (
    <MeshGradient
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-20"
      width="100%"
      height="100%"
      colors={dark ? DARK : LIGHT}
      distortion={0.75}
      swirl={0.18}
      grainMixer={0}
      grainOverlay={0.06}
      speed={reduced ? 0 : 0.12}
      // langit lembut tidak butuh resolusi penuh — hemat GPU di HP
      minPixelRatio={1}
      maxPixelCount={1280 * 800}
    />
  );
}
