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
// Halaman review aset /lab (src/app/lab/page.lab.tsx) sama: hanya saat LAB=1.
const extraPages = [process.env.STUDIO === "1" && "studio.tsx", process.env.LAB === "1" && "lab.tsx"].filter(Boolean) as string[];

const nextConfig: NextConfig = {
  pageExtensions: [...extraPages, "tsx", "ts"],
  images: { formats: ["image/avif", "image/webp"] },
};

export default withBundleAnalyzer(nextConfig);
