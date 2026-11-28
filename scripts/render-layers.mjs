#!/usr/bin/env node
// Studio foto: render lapisan "Taman Kabut" dari scene 3D → gambar HD transparan (AVIF + WebP).
// 3D hanya hidup di sini; halaman produksi cuma memakai gambar hasilnya.
//
//   pnpm render:layers                 # semua lapisan, tema terang + gelap
//   pnpm render:layers island          # hanya pulau per bab
//   pnpm render:layers fg fog --light  # sebagian, tema terang saja
//
// Menjalankan `next dev` dengan STUDIO=1 (route /studio aktif), memotret canvas
// lewat playwright-core memakai Chrome yang sudah terpasang (tanpa unduh browser).

import { spawn } from "node:child_process";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright-core";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/stage");
const PORT = 3950;
const VIEWS = 6; // = jumlah bab (CAMERA_KEYS)
const args = process.argv.slice(2);
const want = (k) => !args.some((a) => !a.startsWith("--")) || args.includes(k);
const themes = args.includes("--light") ? ["light"] : args.includes("--dark") ? ["dark"] : ["light", "dark"];

// Anggaran per lapisan (byte). Kualitas diturunkan bertahap sampai masuk.
const BUDGET = { 2560: 120 * 1024, 1280: 60 * 1024 };

const jobs = [];
for (const theme of themes) {
  if (want("island")) for (let v = 0; v < VIEWS; v++) jobs.push({ layer: "island", view: v, theme, name: `island-${v}`, w: 2560, h: 1440 });
  if (want("fg")) jobs.push({ layer: "fg", view: 0, theme, name: "fg", w: 2560, h: 1440, cropToAlpha: true });
  if (want("fog")) {
    jobs.push({ layer: "fog-far", view: 0, theme, name: "fog-far", w: 2560, h: 1024 });
    jobs.push({ layer: "fog-near", view: 0, theme, name: "fog-near", w: 2560, h: 1024 });
  }
}

async function waitForServer() {
  for (let i = 0; i < 240; i++) {
    try {
      const r = await fetch(`http://localhost:${PORT}/studio?layer=fog-far`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("studio server tidak menyala");
}

async function encode(png, dir, name) {
  const results = [];
  for (const width of [2560, 1280]) {
    for (const [fmt, opts] of [
      ["avif", (q) => ({ quality: q, effort: 6, chromaSubsampling: "4:2:0" })],
      ["webp", (q) => ({ quality: q, alphaQuality: Math.max(40, q), effort: 6 })],
    ]) {
      const file = path.join(dir, `${name}-${width}.${fmt}`);
      let q = fmt === "avif" ? 55 : 78;
      for (;;) {
        await sharp(png).resize({ width }).toFormat(fmt, opts(q)).toFile(file);
        if (statSync(file).size <= BUDGET[width] || q <= 22) break;
        q -= 6;
      }
      results.push(`${path.basename(file)} ${(statSync(file).size / 1024).toFixed(0)} KB (q${q})`);
    }
  }
  return results;
}

console.log("Studio Taman Kabut — render lapisan");
const server = spawn(`pnpm exec next dev -p ${PORT}`, {
  cwd: ROOT,
  env: { ...process.env, STUDIO: "1" },
  shell: true,
  stdio: "ignore",
});
try {
  await waitForServer();
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-angle=swiftshader"],
  });
  for (const job of jobs) {
    const page = await browser.newPage({ viewport: { width: job.w, height: job.h }, deviceScaleFactor: 1 });
    await page.goto(`http://localhost:${PORT}/studio?layer=${job.layer}&view=${job.view}&theme=${job.theme}`);
    await page.waitForFunction(() => window.__studioReady === true, null, { timeout: 180_000 });
    const dataUrl = await page.evaluate(() => document.querySelector(".studio-canvas canvas").toDataURL("image/png"));
    await page.close();
    let png = Buffer.from(dataUrl.split(",")[1], "base64");
    if (job.cropToAlpha) {
      // lapisan depan: buang baris transparan di atas (lebar tetap penuh, ditempel di bawah layar)
      const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let top = 0;
      scan: for (; top < info.height; top++)
        for (let x = 0; x < info.width; x++) if (data[(top * info.width + x) * 4 + 3] > 6) break scan;
      top = Math.max(0, top - 8);
      png = await sharp(png).extract({ left: 0, top, width: info.width, height: info.height - top }).png().toBuffer();
    }
    const dir = path.join(OUT, job.theme);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, `${job.name}.master.png`), png); // master (di-ignore git)
    const res = await encode(png, dir, job.name);
    console.log(`- ${job.theme}/${job.name}: ${res.join(" · ")}`);
  }
  await browser.close();
} finally {
  server.kill();
  // Windows: pastikan proses next dev anak ikut mati
  if (process.platform === "win32") spawn("cmd", ["/c", `for /f "tokens=5" %a in ('netstat -ano ^| findstr :${PORT} ^| findstr LISTENING') do taskkill /F /PID %a`], { stdio: "ignore" });
}
