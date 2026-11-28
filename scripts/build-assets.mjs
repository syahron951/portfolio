#!/usr/bin/env node
// Pipeline aset "Taman Kabut": assets-src/ (asli, di-ignore git) → public/ (teroptimasi).
// Idempoten. Aset yang belum diunduh dilewati dengan peringatan (lihat ASSET_SHOPPING_LIST.md).
//
//   node scripts/build-assets.mjs            # semua
//   node scripts/build-assets.mjs hdri video # sebagian
//
// Butuh ffmpeg di PATH (atau env FFMPEG) untuk video.

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "assets-src");
const PUB = path.join(ROOT, "public");
const only = process.argv.slice(2);
const want = (k) => only.length === 0 || only.includes(k);
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const size = (f) => statSync(f).size;
const report = [];
const warn = (m) => console.warn(`  ⚠ ${m}`);
const out = (dir) => (mkdirSync(path.join(PUB, dir), { recursive: true }), path.join(PUB, dir));

const FFMPEG =
  process.env.FFMPEG ||
  [path.join(os.homedir(), "AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe"), "ffmpeg"].find(
    (p) => p === "ffmpeg" || existsSync(p),
  );

// Palet Kabut Sage (dipakai untuk recolor Lottie), gelap → terang.
const PALETTE = ["#26332c", "#4f6b5c", "#5e6b62", "#b8c9b8", "#e3e8df", "#f8f8f4"].map((h) => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
]);

// ───────────────────────────── HDRI ─────────────────────────────
// Radiance RGBE: decode (RLE baru), box-downsample, tulis ulang (RLE baru). Tanpa dependensi.
export function readHDR(buf) {
  let p = 0;
  const line = () => {
    let s = "";
    while (buf[p] !== 0x0a) s += String.fromCharCode(buf[p++]);
    p++;
    return s;
  };
  while (line() !== ""); // lewati header sampai baris kosong
  const [, h, , w] = line().split(" ").map((x, i) => (i % 2 ? Number(x) : x));
  const data = new Float32Array(w * h * 3);
  const scan = new Uint8Array(w * 4);
  for (let y = 0; y < h; y++) {
    if (buf[p] !== 2 || buf[p + 1] !== 2) throw new Error("HDR non-RLE tidak didukung");
    p += 4;
    for (let c = 0; c < 4; c++) {
      for (let x = 0; x < w; ) {
        let n = buf[p++];
        if (n > 128) {
          n -= 128;
          const v = buf[p++];
          while (n--) scan[x++ * 4 + c] = v;
        } else while (n--) scan[x++ * 4 + c] = buf[p++];
      }
    }
    for (let x = 0; x < w; x++) {
      const e = scan[x * 4 + 3];
      const f = e ? Math.pow(2, e - 136) : 0;
      for (let c = 0; c < 3; c++) data[(y * w + x) * 3 + c] = scan[x * 4 + c] * f;
    }
  }
  return { w, h, data };
}

export function writeHDR({ w, h, data }) {
  const head = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`, "ascii");
  const chunks = [head];
  const rgbe = new Uint8Array(w * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const m = Math.max(data[i], data[i + 1], data[i + 2]);
      if (m < 1e-32) rgbe.set([0, 0, 0, 0], x * 4);
      else {
        const e = Math.ceil(Math.log2(m));
        const f = 256 / Math.pow(2, e);
        rgbe.set([data[i] * f, data[i + 1] * f, data[i + 2] * f, e + 128], x * 4);
      }
    }
    const row = [2, 2, w >> 8, w & 255];
    for (let c = 0; c < 4; c++) {
      for (let x = 0; x < w; x += 128) {
        const n = Math.min(128, w - x);
        row.push(n);
        for (let k = 0; k < n; k++) row.push(rgbe[(x + k) * 4 + c]);
      }
    }
    chunks.push(Buffer.from(row));
  }
  return Buffer.concat(chunks);
}

export function downsample({ w, h, data }, W, H) {
  const o = new Float32Array(W * H * 3);
  const sx = w / W, sy = h / H;
  for (let Y = 0; Y < H; Y++)
    for (let X = 0; X < W; X++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = Math.floor(Y * sy); y < Math.floor((Y + 1) * sy); y++)
        for (let x = Math.floor(X * sx); x < Math.floor((X + 1) * sx); x++) {
          const i = (y * w + x) * 3;
          r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
        }
      o.set([r / n, g / n, b / n], (Y * W + X) * 3);
    }
  return { w: W, h: H, data: o };
}

async function buildHDRI() {
  const src = path.join(SRC, "hdri/kloppenheim_04_1k.hdr");
  if (!existsSync(src)) return warn("HDRI belum ada (assets-src/hdri/kloppenheim_04_1k.hdr)");
  const dst = path.join(out("island"), "env.hdr");
  writeFileSync(dst, writeHDR(downsample(readHDR(readFileSync(src)), 256, 128)));
  report.push(["HDRI Kloppenheim 04", size(src), size(dst)]);
}

// ───────────────────────────── VIDEO ─────────────────────────────
// Grading ke palet sage: saturasi turun, hitam diangkat (kabut), sedikit hijau-abu.
const GRADE =
  "eq=saturation=0.68:contrast=0.9:brightness=0.035," +
  "colorbalance=rs=-0.05:gs=0.02:bs=-0.03:rm=-0.03:gm=0.02:bm=-0.01:rh=-0.02:gh=0.01:bh=0.0," +
  "curves=all='0/0.07 0.5/0.52 1/0.96'";

function ff(args) {
  execFileSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
}

async function encodeLoop(name, { start = 2, len = 8, width = 1280, maxBytes = 1.5 * 1024 * 1024 } = {}) {
  const src = path.join(SRC, `video/${name}.mp4`);
  if (!existsSync(src)) return warn(`video ${name} belum ada (assets-src/video/${name}.mp4)`);
  const dir = out("video");
  const xf = 1; // detik crossfade untuk loop mulus
  // Ambil len+xf detik; akhir klip di-crossfade ke awalnya → loop tanpa sambungan.
  const graph =
    `[0:v]trim=${start}:${start + len + xf},setpts=PTS-STARTPTS,fps=30,scale=${width}:-2:flags=lanczos,${GRADE},split[a][b];` +
    `[a]trim=${xf}:${len + xf},setpts=PTS-STARTPTS[main];[b]trim=0:${xf},setpts=PTS-STARTPTS[head];` +
    `[main][head]xfade=transition=fade:duration=${xf}:offset=${len - xf},format=yuv420p[v]`;
  for (const crf of [40, 44, 48, 52]) {
    ff(["-i", src, "-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libsvtav1", "-crf", String(crf), "-preset", "6", "-g", "240", path.join(dir, `${name}.webm`)]);
    if (size(path.join(dir, `${name}.webm`)) <= maxBytes) break;
  }
  for (const crf of [28, 31, 34, 37]) {
    ff(["-i", src, "-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", String(crf), "-preset", "slow", "-profile:v", "high", "-movflags", "+faststart", path.join(dir, `${name}.mp4`)]);
    if (size(path.join(dir, `${name}.mp4`)) <= maxBytes) break;
  }
  const png = path.join(os.tmpdir(), `${name}-poster.png`);
  ff(["-i", path.join(dir, `${name}.mp4`), "-frames:v", "1", png]);
  await sharp(png).avif({ quality: 50, effort: 6 }).toFile(path.join(dir, `${name}-poster.avif`));
  for (const ext of ["webm", "mp4"]) {
    const f = path.join(dir, `${name}.${ext}`);
    if (size(f) > maxBytes) warn(`${name}.${ext} ${kb(size(f))} > anggaran ${kb(maxBytes)}`);
  }
  report.push([`Video ${name} (webm/mp4/poster)`, size(src), size(path.join(dir, `${name}.webm`)) + size(path.join(dir, `${name}.mp4`)) + size(path.join(dir, `${name}-poster.avif`))]);
}

async function buildVideos() {
  if (!FFMPEG) return warn("ffmpeg tidak ditemukan — video dilewati");
  await encodeLoop("fog", { start: 3, len: 8 });
  await encodeLoop("dew", { start: 1, len: 7 });
  for (const slug of ["erp-go-pos", "syahdu", "hita-creative-agency"]) {
    if (existsSync(path.join(SRC, `video/preview-${slug}.mp4`)))
      await encodeLoop(`preview-${slug}`, { start: 0, len: 6, width: 960, maxBytes: 900 * 1024 });
  }
}

// ───────────────────────────── LOTTIE ─────────────────────────────
function nearest([r, g, b]) {
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Petakan menurut luminans ke ramp palet (menjaga kontras relatif animasi).
  let best = PALETTE[0], d = Infinity;
  for (const c of PALETTE) {
    const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    if (Math.abs(l - L) < d) {
      d = Math.abs(l - L);
      best = c;
    }
  }
  return best;
}

function recolor(node) {
  if (Array.isArray(node)) return node.forEach(recolor);
  if (!node || typeof node !== "object") return;
  // Isian/garis statis: { ty: "fl"|"st", c: { a: 0, k: [r,g,b,a] } }
  if ((node.ty === "fl" || node.ty === "st") && node.c?.a === 0 && Array.isArray(node.c.k)) {
    const [r, g, b, a = 1] = node.c.k;
    node.c.k = [...nearest([r, g, b]), a];
  }
  // Warna beranimasi: keyframe { s: [r,g,b,a] }
  if ((node.ty === "fl" || node.ty === "st") && node.c?.a === 1 && Array.isArray(node.c.k)) {
    for (const kf of node.c.k) if (Array.isArray(kf.s)) kf.s = [...nearest(kf.s), kf.s[3] ?? 1];
  }
  for (const v of Object.values(node)) recolor(v);
}

async function buildLottie() {
  const dir = path.join(SRC, "lottie");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => /\.(json|lottie)$/.test(f)) : [];
  if (!files.length) return warn("belum ada Lottie di assets-src/lottie/");
  const dst = out("lottie");
  for (const f of files) {
    const src = path.join(dir, f);
    let json;
    if (f.endsWith(".lottie")) {
      // .lottie = zip berisi animations/*.json → ekstrak pakai tar (Windows 10+ mendukung zip).
      const tmp = path.join(os.tmpdir(), `lottie-${path.parse(f).name}`);
      mkdirSync(tmp, { recursive: true });
      execFileSync("tar", ["-xf", src, "-C", tmp]);
      const anim = path.join(tmp, "animations");
      json = JSON.parse(readFileSync(path.join(anim, readdirSync(anim)[0]), "utf8"));
    } else json = JSON.parse(readFileSync(src, "utf8"));
    recolor(json.layers);
    recolor(json.assets);
    const name = `${path.parse(f).name}.json`;
    writeFileSync(path.join(dst, name), JSON.stringify(json));
    report.push([`Lottie ${name}`, size(src), size(path.join(dst, name))]);
  }
}

// ───────────────────────────── MODELS ─────────────────────────────
// Model Quaternius terpilih → satu island.glb. Nama node dipertahankan; scene
// menempatkannya lewat nama (lihat src/components/island/layout.ts).
// Pola dicocokkan dengan nama file glTF di assets-src/models/megakit/**.
export const MODEL_PICKS = [
  /CommonTree_1\b/i, /CommonTree_3\b/i, /Pine_2\b/i,
  /Bush_Common\b/i, /Bush_Common_Flowers\b/i, /Plant_1\b/i,
  /Flower_3_Group\b/i, /Flower_4_Group\b/i, /Mushroom_Common\b/i,
  /Rock_Medium_1\b/i, /Rock_Medium_2\b/i, /Pebble_Round_1\b/i,
  /Grass_Common_Short\b/i, /Grass_Wispy_Tall\b/i,
];

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

async function buildModels() {
  const dir = path.join(SRC, "models");
  const all = existsSync(dir) ? walk(dir).filter((f) => /\.(gltf|glb)$/i.test(f)) : [];
  if (!all.length) return warn("model Quaternius belum ada (assets-src/models/megakit/)");
  const picked = MODEL_PICKS.map((re) => all.find((f) => re.test(path.basename(f)))).filter(Boolean);
  const missing = MODEL_PICKS.filter((re) => !all.some((f) => re.test(path.basename(f))));
  if (missing.length) warn(`pola tak ditemukan: ${missing.map(String).join(", ")} — sesuaikan MODEL_PICKS`);
  if (!picked.length) return;

  const { NodeIO } = await import("@gltf-transform/core");
  const { ALL_EXTENSIONS } = await import("@gltf-transform/extensions");
  const { dedup, prune, weld, meshopt, textureCompress, mergeDocuments, unpartition, flatten } = await import("@gltf-transform/functions");
  const { MeshoptEncoder, MeshoptDecoder } = await import("meshoptimizer");
  await MeshoptEncoder.ready;
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });

  const base = await io.read(picked[0]);
  base.getRoot().listScenes()[0].listChildren()[0]?.setName(path.parse(picked[0]).name);
  for (const f of picked.slice(1)) {
    const doc = await io.read(f);
    doc.getRoot().listScenes()[0].listChildren()[0]?.setName(path.parse(f).name);
    mergeDocuments(base, doc);
  }
  // gabungkan semua scene jadi satu
  const scenes = base.getRoot().listScenes();
  for (const s of scenes.slice(1)) {
    for (const n of s.listChildren()) scenes[0].addChild(n);
    s.dispose();
  }
  const srcBytes = picked.reduce((s, f) => s + size(f) + siblingsBytes(f), 0);
  await base.transform(
    flatten(),
    dedup(),
    weld(),
    unpartition(),
    // Tekstur → WebP ≤ 512px, dengan grading ringan ke palet sage.
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [512, 512],
      quality: 82,
    }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
    prune(),
  );
  const dst = path.join(out("island"), "island.glb");
  await io.write(dst, base);
  report.push([`Model Quaternius (${picked.length} model) → island.glb`, srcBytes, size(dst)]);
  if (size(dst) > 2.2 * 1024 * 1024) warn(`island.glb ${kb(size(dst))} — dekati batas 2,5 MB, kurangi MODEL_PICKS`);
}

function siblingsBytes(gltfPath) {
  // .gltf punya .bin + tekstur di sebelahnya — hitung untuk laporan ukuran asli.
  if (!gltfPath.endsWith(".gltf")) return 0;
  const j = JSON.parse(readFileSync(gltfPath, "utf8"));
  const dir = path.dirname(gltfPath);
  const uris = [...(j.buffers ?? []), ...(j.images ?? [])].map((x) => x.uri).filter((u) => u && !u.startsWith("data:"));
  return uris.reduce((s, u) => s + (existsSync(path.join(dir, decodeURI(u))) ? size(path.join(dir, decodeURI(u))) : 0), 0);
}

// ───────────────────────────── RUN ─────────────────────────────
// Hanya jalan bila dieksekusi langsung (fungsi HDR juga dipakai skrip lain).
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
async function main() {
console.log("Taman Kabut — pipeline aset");
if (want("hdri")) await buildHDRI();
if (want("models")) await buildModels();
if (want("video")) await buildVideos();
if (want("lottie")) await buildLottie();

if (report.length) {
  console.log("\nAset             asli → hasil");
  for (const [n, a, b] of report) console.log(`- ${n}: ${kb(a)} → ${kb(b)}`);
}
}
