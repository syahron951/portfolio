import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

// `ANALYZE=true pnpm build --webpack` → laporan di .next/analyze/ (analyzer hanya untuk webpack).
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

// Studio foto 3D (src/app/studio/page.studio.tsx) hanya ada saat STUDIO=1 (dipakai
// scripts/render-layers.mjs). Build biasa tidak mengenal route itu → three/R3F/drei
// tidak pernah masuk bundle produksi.
const studio = process.env.STUDIO === "1";

const nextConfig: NextConfig = {
  pageExtensions: studio ? ["studio.tsx", "tsx", "ts"] : ["tsx", "ts"],
  images: { formats: ["image/avif", "image/webp"] },
};

export default withBundleAnalyzer(nextConfig);
