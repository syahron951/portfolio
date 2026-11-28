import VideoLoop from "@/components/fx/VideoLoop";
import { videoAsset } from "@/lib/assets";

// Transisi antar-bab (Akar → Jejak): video kabut HD yang di-grade sage, dibaurkan tipis
// dengan langit. Dekoratif. Tanpa file video → tidak dirender.

export default function FogBand() {
  const fog = videoAsset("fog");
  if (!fog) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none relative -my-24 h-[46svh] opacity-60 mix-blend-soft-light [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)] dark:opacity-40"
    >
      <VideoLoop src={fog} className="absolute inset-0 size-full" />
    </div>
  );
}
