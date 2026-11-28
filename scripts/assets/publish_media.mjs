#!/usr/bin/env node
// Foto HD & video turntable → public/forest/ (AVIF + WebP; AV1 + H.264), plus catat ke manifest.
//   node scripts/assets/publish_media.mjs stills|video
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const BUILD = path.join(ROOT, "assets-src/forest-build");
const OUT = path.join(ROOT, "public/forest");
mkdirSync(path.join(OUT, "renders"), { recursive: true });
const FFMPEG = process.env.FFMPEG || path.join(os.homedir(), "AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe");
const mode = process.argv[2] ?? "stills";
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const manifestPath = path.join(OUT, "manifest.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { assets: [] };
manifest.media = manifest.media ?? {};

if (mode === "stills") {
  const STILLS = { "stump-34": "Tunggul 3/4", "rings-macro": "Close-up lingkar tahun", "stump-amber": "Tunggul, cahaya amber", "hero-poster": "Poster hero" };
  for (const [name, label] of Object.entries(STILLS)) {
    const src = path.join(BUILD, "renders", `${name}.png`);
    const files = [];
    for (const w of [2560, 1280]) {
      for (const [fmt, opts] of [["avif", { quality: 52, effort: 6 }], ["webp", { quality: 76, alphaQuality: 80, effort: 6 }]]) {
        const out = path.join(OUT, "renders", `${name}-${w}.${fmt}`);
        await sharp(src).resize({ width: w }).toFormat(fmt, opts).toFile(out);
        files.push({ file: `/forest/renders/${name}-${w}.${fmt}`, bytes: statSync(out).size });
      }
    }
    manifest.media[name] = { label, master: `${name}.png (${kb(statSync(src).size)}, assets-src)`, files };
    console.log(`- ${name}: ${files.map((f) => `${path.basename(f.file)} ${kb(f.bytes)}`).join(" · ")}`);
  }
} else {
  // Turntable: frame RGBA ditumpuk di atas warna latar #F1F0EA, loop 6 dtk.
  const dir = path.join(BUILD, "turntable");
  const n = readdirSync(dir).filter((f) => /^tt_\d+\.png$/.test(f)).length;
  if (n < 180) throw new Error(`frame turntable baru ${n}/180`);
  const ff = (args) => execFileSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
  const input = ["-f", "lavfi", "-i", "color=c=0xF1F0EA:s=1080x1080:r=30", "-framerate", "30", "-i", path.join(dir, "tt_%04d.png")];
  const graph = "[0][1]overlay=shortest=1,scale=720:720:flags=lanczos,format=yuv420p[v]";
  const webm = path.join(OUT, "turntable.webm"), mp4 = path.join(OUT, "turntable.mp4");
  for (const crf of [42, 46, 50, 54]) {
    ff([...input, "-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libsvtav1", "-crf", String(crf), "-preset", "6", "-g", "180", webm]);
    if (statSync(webm).size <= 1024 * 1024) break;
  }
  for (const crf of [28, 31, 34, 37]) {
    ff([...input, "-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", String(crf), "-preset", "slow", "-movflags", "+faststart", mp4]);
    if (statSync(mp4).size <= 1024 * 1024) break;
  }
  const poster = path.join(OUT, "turntable-poster.avif");
  await sharp(path.join(dir, "tt_0000.png")).flatten({ background: "#F1F0EA" }).resize(720).avif({ quality: 50 }).toFile(poster);
  manifest.media.turntable = {
    label: "Video turntable (fallback HP)",
    files: [webm, mp4, poster].map((f) => ({ file: `/forest/${path.basename(f)}`, bytes: statSync(f).size })),
  };
  console.log(`- turntable: webm ${kb(statSync(webm).size)} · mp4 ${kb(statSync(mp4).size)} · poster ${kb(statSync(poster).size)}`);
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
