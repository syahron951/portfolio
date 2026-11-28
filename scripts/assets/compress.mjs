#!/usr/bin/env node
// Aset hutan → web: kompres GLB (meshopt + tekstur), pilih props, kecilkan HDRI, tulis manifest.
//   node scripts/assets/compress.mjs
// Tekstur: KTX2 bila `toktx` (KTX-Software) ada di PATH, selain itu WebP (sharp).
// Gagal (exit 1) bila melebihi anggaran: tunggul ≤ 1,2 MB, props ≤ 300 KB total, HDRI ≤ 150 KB.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, weld, meshopt, textureCompress, mergeDocuments, resample, unpartition } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import { readHDR, writeHDR, downsample } from "../build-assets.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const BUILD = path.join(ROOT, "assets-src/forest-build");
const PH = path.join(ROOT, "assets-src/polyhaven");
const OUT = path.join(ROOT, "public/forest");
mkdirSync(OUT, { recursive: true });
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const size = (f) => statSync(f).size;
const sources = JSON.parse(readFileSync(path.join(PH, "manifest.json"), "utf8"));
const src = (id) => sources.find((s) => s.id === id);

const hasToktx = (() => {
  try {
    execFileSync("toktx", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "meshopt.encoder": MeshoptEncoder,
  "meshopt.decoder": MeshoptDecoder,
});

function triCount(doc) {
  let t = 0;
  for (const mesh of doc.getRoot().listMeshes())
    for (const p of mesh.listPrimitives()) {
      const idx = p.getIndices();
      t += (idx ? idx.getCount() : p.getAttribute("POSITION").getCount()) / 3;
    }
  return Math.round(t);
}

async function finish(doc, maxTex, file) {
  // Ukuran per jenis tekstur: warna = maxTex, normal = ½, AO = ¼ (gradien halus).
  const half = Math.max(256, maxTex / 2), quarter = Math.max(256, maxTex / 4);
  await doc.transform(
    dedup(),
    weld(),
    resample(),
    prune(),
    unpartition(),
    textureCompress({ encoder: sharp, targetFormat: "webp", slots: /^baseColor/, resize: [maxTex, maxTex], quality: 74 }),
    textureCompress({ encoder: sharp, targetFormat: "webp", slots: /^normal/, resize: [half, half], quality: 78 }),
    textureCompress({ encoder: sharp, targetFormat: "webp", slots: /^(occlusion|metallicRoughness)/, resize: [quarter, quarter], quality: 70 }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  await io.write(file, doc);
  if (hasToktx) {
    // KTX2 (UASTC untuk normal, ETC1S untuk warna) — lewat CLI gltf-transform
    execFileSync("npx", ["-y", "@gltf-transform/cli@4.5.1", "etc1s", file, file, "--slots", "{baseColorTexture,occlusionTexture}"], { stdio: "inherit", shell: true });
    execFileSync("npx", ["-y", "@gltf-transform/cli@4.5.1", "uastc", file, file, "--slots", "normalTexture"], { stdio: "inherit", shell: true });
  }
  return size(file);
}

// Pertahankan entri media (foto/video dari publish_media.mjs) saat menulis ulang manifest.
const prev = (() => {
  try {
    return JSON.parse(readFileSync(path.join(OUT, "manifest.json"), "utf8"));
  } catch {
    return {};
  }
})();
const manifest = { textureFormat: hasToktx ? "KTX2" : "WebP", assets: [], media: prev.media ?? {} };
const fail = [];

// — Tunggul (bintang) —
const stumpInfo = JSON.parse(readFileSync(path.join(BUILD, "stump.json"), "utf8"));
for (const [variant, tex] of [["2k", 2048], ["1k", 1024]]) {
  const doc = await io.read(path.join(BUILD, `stump-${variant}.glb`));
  const tris = triCount(doc);
  const out = path.join(OUT, `stump-${variant}.glb`);
  const bytes = await finish(doc, tex, out);
  const s = src("tree_stump_01");
  manifest.assets.push({
    file: `/forest/stump-${variant}.glb`, name: `Tunggul (${variant})`, source: s.source, authors: s.authors, license: s.license,
    sourceTris: s.polycount, tris, bytes, sourceBytes: s.bytes, note: "dipotong rata + lingkar tahun prosedural, bake normal/AO/warna",
  });
  if (variant === "2k" && bytes > 1.2 * 1024 * 1024) fail.push(`stump-2k ${kb(bytes)} > 1,2 MB`);
  console.log(`- stump-${variant}.glb: ${tris} tris, ${kb(bytes)}`);
}
void stumpInfo;

// — Props: 2 batu lumut + 1 pakis (≤ 10k segitiga per objek) —
const KEEP = { rock_moss_set_02: ["rock_moss_set_02_rock12", "rock_moss_set_02_rock08"], fern_02: ["fern_02_b"] };
const props = await io.read(path.join(PH, "rock_moss_set_02/rock_moss_set_02_1k.gltf"));
mergeDocuments(props, await io.read(path.join(PH, "fern_02/fern_02_1k.gltf")));
const keepNames = Object.values(KEEP).flat();
const scenes = props.getRoot().listScenes();
for (const sc2 of scenes.slice(1)) {
  for (const n of sc2.listChildren()) scenes[0].addChild(n);
  sc2.dispose();
}
for (const n of props.getRoot().listNodes()) {
  if (!n.getMesh()) continue;
  if (!keepNames.includes(n.getName())) n.dispose();
  else n.setTranslation([0, 0, 0]); // diposisikan di scene web
}
const propTris = {};
for (const n of props.getRoot().listNodes()) {
  const m = n.getMesh();
  if (!m) continue;
  propTris[n.getName()] = m.listPrimitives().reduce((t, p) => t + (p.getIndices()?.getCount() ?? 0) / 3, 0);
}
const propsBytes = await finish(props, 512, path.join(OUT, "props.glb"));
for (const [id, names] of Object.entries(KEEP)) {
  const s = src(id);
  for (const nm of names)
    manifest.assets.push({
      file: "/forest/props.glb", node: nm, name: nm.includes("fern") ? "Pakis" : "Batu lumut", source: s.source, authors: s.authors,
      license: s.license, sourceTris: s.polycount, tris: Math.round(propTris[nm] ?? 0), bytes: null, sourceBytes: s.bytes,
    });
}
manifest.propsBytes = propsBytes;
if (propsBytes > 300 * 1024) fail.push(`props ${kb(propsBytes)} > 300 KB`);
console.log(`- props.glb: ${JSON.stringify(propTris)} — ${kb(propsBytes)}`);
if (Object.values(propTris).some((t) => t > 10000)) fail.push("prop > 10k segitiga");

// — HDRI —
{
  const s = src("misty_pines");
  const file = path.join(PH, s.file);
  const out = path.join(OUT, "env.hdr");
  writeFileSync(out, writeHDR(downsample(readHDR(readFileSync(file)), 256, 128)));
  manifest.assets.push({ file: "/forest/env.hdr", name: "HDRI hutan berkabut", source: s.source, authors: s.authors, license: s.license, bytes: size(out), sourceBytes: s.bytes });
  if (size(out) > 150 * 1024) fail.push(`env.hdr ${kb(size(out))} > 150 KB`);
  console.log(`- env.hdr: ${kb(s.bytes)} → ${kb(size(out))}`);
}

writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`tekstur: ${manifest.textureFormat}${hasToktx ? "" : " (toktx tidak ada → WebP)"}`);
if (fail.length) {
  console.error("MELEBIHI ANGGARAN:\n- " + fail.join("\n- "));
  process.exit(1);
}
