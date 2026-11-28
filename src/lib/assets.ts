import { existsSync } from "node:fs";
import path from "node:path";

/** Server-only: apakah file ada di public/ (aset opsional dari pipeline / daftar belanja). */
export function hasPublic(rel: string) {
  return existsSync(path.join(process.cwd(), "public", rel.replace(/^\//, "")));
}

/** Sumber video loop dari pipeline (public/video/<name>.{webm,mp4} + poster AVIF), atau null. */
export function videoAsset(name: string) {
  if (!hasPublic(`video/${name}.mp4`)) return null;
  return {
    webm: hasPublic(`video/${name}.webm`) ? `/video/${name}.webm` : undefined,
    mp4: `/video/${name}.mp4`,
    poster: hasPublic(`video/${name}-poster.avif`) ? `/video/${name}-poster.avif` : undefined,
  };
}

/** JSON Lottie dari pipeline (public/lottie/<name>.json), atau null. */
export function lottieAsset(name: string) {
  return hasPublic(`lottie/${name}.json`) ? `/lottie/${name}.json` : null;
}
