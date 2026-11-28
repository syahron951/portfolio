#!/usr/bin/env node
// Unduh bahan hutan (CC0) dari API publik Poly Haven → assets-src/polyhaven/<id>/.
// Mencatat sumber, pembuat, lisensi, dan ukuran asli ke assets-src/polyhaven/manifest.json.

import { mkdirSync, writeFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "assets-src/polyhaven");
const UA = { "User-Agent": "portfolio-asset-pipeline" };

const MODELS = [
  { id: "tree_stump_01", res: "2k" }, // bintang: batang + pangkal akar jelas (Stump 02 = petak tanah)
  { id: "rock_moss_set_01", res: "1k" },
  { id: "rock_moss_set_02", res: "1k" },
  { id: "fern_02", res: "1k" },
];
const HDRI = { id: "misty_pines", res: "1k" };

async function json(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
async function download(url, file) {
  if (existsSync(file)) return statSync(file).size;
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const buf = Buffer.from(await r.arrayBuffer());
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, buf);
  return buf.length;
}

const manifest = [];
for (const m of MODELS) {
  const [info, files] = await Promise.all([json(`https://api.polyhaven.com/info/${m.id}`), json(`https://api.polyhaven.com/files/${m.id}`)]);
  const g = files.gltf[m.res].gltf;
  const dir = path.join(OUT, m.id);
  let bytes = await download(g.url, path.join(dir, path.basename(new URL(g.url).pathname)));
  // file pendamping (.bin + tekstur), path relatif dipertahankan
  for (const [rel, inc] of Object.entries(g.include ?? {})) bytes += await download(inc.url, path.join(dir, rel));
  manifest.push({
    id: m.id,
    name: info.name,
    authors: Object.keys(info.authors ?? {}),
    license: "CC0 1.0",
    source: `https://polyhaven.com/a/${m.id}`,
    polycount: info.polycount ?? null,
    resolution: m.res,
    bytes,
    file: path.join(m.id, path.basename(new URL(g.url).pathname)),
  });
  console.log(`- ${m.id}: ${(bytes / 1e6).toFixed(1)} MB (${m.res})`);
}

{
  const [info, files] = await Promise.all([json(`https://api.polyhaven.com/info/${HDRI.id}`), json(`https://api.polyhaven.com/files/${HDRI.id}`)]);
  const h = files.hdri[HDRI.res].hdr;
  const file = path.join(OUT, HDRI.id, path.basename(new URL(h.url).pathname));
  const bytes = await download(h.url, file);
  manifest.push({
    id: HDRI.id,
    name: info.name,
    authors: Object.keys(info.authors ?? {}),
    license: "CC0 1.0",
    source: `https://polyhaven.com/a/${HDRI.id}`,
    resolution: HDRI.res,
    bytes,
    file: path.relative(OUT, file),
  });
  console.log(`- ${HDRI.id}: ${(bytes / 1e6).toFixed(1)} MB (${HDRI.res} hdr)`);
}

writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("manifest:", path.relative(ROOT, path.join(OUT, "manifest.json")));
