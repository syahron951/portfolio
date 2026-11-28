import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

// `ANALYZE=true pnpm build --webpack` → laporan di .next/analyze/ (analyzer hanya untuk webpack).
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
};

export default withBundleAnalyzer(nextConfig);
