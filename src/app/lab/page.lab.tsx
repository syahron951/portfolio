// Halaman review aset hutan (Tahap A) — HANYA ada saat LAB=1 (lihat next.config.ts).
// Tidak ikut build produksi, noindex, tidak di sitemap.
import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import Lab, { type LabManifest } from "@/components/lab/Lab";

export const metadata: Metadata = { title: "Lab aset", robots: { index: false, follow: false } };

export default function LabPage() {
  const manifest = JSON.parse(readFileSync(path.join(process.cwd(), "public/forest/manifest.json"), "utf8")) as LabManifest;
  return <Lab manifest={manifest} />;
}
