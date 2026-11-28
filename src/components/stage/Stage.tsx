// Panggung "Taman Kabut" 2.5D (Server Component): gambar HD berlapis hasil studio
// (scripts/render-layers.mjs) di belakang semua bab. Semua gerak HANYA transform/opacity.
//
// Tiap lapisan: .p-mouse (CSS var --mx/--my, desktop) > .p-scroll (GSAP scrub desktop /
// CSS scroll-timeline HP) > .p-amb (CSS keyframes ambien). Satu penggerak per elemen.
//
// Lapisan (belakang → depan): langit (CSS) · kabut jauh · pulau per bab · kabut dekat · rumput depan.

import { preload } from "react-dom";
import { chapters } from "@/content/chapters";
import StageMotion from "./StageMotion";
import IslandFrames from "./IslandFrames";

function Layer({ depth, className = "", children }: { depth: number; className?: string; children: React.ReactNode }) {
  return (
    <div className="p-mouse absolute inset-0" style={{ "--depth": depth } as React.CSSProperties}>
      <div className="p-scroll absolute inset-0" data-depth={depth}>
        <div className={`p-amb absolute inset-0 ${className}`}>{children}</div>
      </div>
    </div>
  );
}

export default function Stage() {
  // Lapisan yang terlihat di layar pertama (tema terang = default) — diunduh sedini mungkin,
  // bukan menunggu CSS/JS menemukannya (kabut jauh adalah elemen terbesar → kandidat LCP).
  for (const [w, media] of [[1280, "(max-width: 1023px)"], [2560, "(min-width: 1024px)"]] as const) {
    preload(`/stage/light/fog-far-${w}.avif`, { as: "image", type: "image/avif", media, fetchPriority: "high" });
    preload(`/stage/light/island-0-${w}.avif`, { as: "image", type: "image/avif", media, fetchPriority: "high" });
  }
  return (
    <div aria-hidden data-stage className="stage pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="stage-sky absolute inset-0" />
      <Layer depth={4} className="amb-drift-slow">
        <div className="stage-fog stage-fog-far" />
      </Layer>
      <Layer depth={7} className="amb-float">
        <IslandFrames count={chapters.length} />
      </Layer>
      <Layer depth={12} className="amb-drift">
        <div className="stage-fog stage-fog-near" />
      </Layer>
      <Layer depth={20}>
        <div className="stage-fg stage-fg-left amb-sway" />
        <div className="stage-fg stage-fg-right amb-sway-r" />
      </Layer>
      <StageMotion />
    </div>
  );
}
