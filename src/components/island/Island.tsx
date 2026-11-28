"use client";

// Pulau taman melayang. Permukaan atas di y = 0.
// - Dasar pulau, jalan setapak, rumput, dan bunga selalu prosedural (ringan, instanced).
// - Pohon, semak, dan batu: model Quaternius dari /island/island.glb bila tersedia
//   (hasModels), selain itu versi prosedural bergaya sama sebagai pengganti.
// Semua vegetasi memakai shader angin bersama (wind.ts).

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { windify } from "./wind";
import { MODEL_LAYOUT, TREES, BUSHES, ROCKS, PATH } from "./layout";

const C = {
  grassA: new THREE.Color("#a8bd9b"),
  grassB: new THREE.Color("#c4d3b8"),
  soilTop: new THREE.Color("#b9ae97"),
  soilBottom: new THREE.Color("#8e8676"),
  trunk: "#8b7d6b",
  leaf: ["#8fae8c", "#a3bf9c", "#7d9e80", "#b5cbad"],
  rock: ["#c7ccc0", "#b2b9ac", "#d4d6cc"],
  stone: "#ddd8c9",
  petals: ["#f6f1e2", "#fbfaf5", "#efe3b8", "#e9e2ef"],
};

/** RNG deterministik (mulberry32) — tata letak sama di setiap render & di video. */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n2 = (x: number, z: number) => Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 0.6 - z * 1.9) * 0.5;

/** Tidak menaruh rumput/bunga di jalan setapak atau batang pohon. */
function blocked(x: number, z: number) {
  for (const p of PATH) if ((x - p[0]) ** 2 + (z - p[1]) ** 2 < 0.28) return true;
  for (const t of TREES) if ((x - t.pos[0]) ** 2 + (z - t.pos[2]) ** 2 < 0.25 * t.scale) return true;
  return false;
}

function IslandBase() {
  const geo = useMemo(() => {
    const h = 2.6;
    const g = new THREE.CylinderGeometry(4.3, 0.9, h, 72, 10, false);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    const col = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const top = v.y > h / 2 - 1e-3;
      if (top) {
        v.y += n2(v.x, v.z) * 0.06;
        col.copy(C.grassA).lerp(C.grassB, 0.5 + n2(v.x * 2, v.z * 2) * 0.5);
      } else {
        const k = 1 + (Math.sin(Math.atan2(v.z, v.x) * 7 + v.y * 3) * 0.06 + Math.sin(v.y * 5.3) * 0.04);
        v.x *= k;
        v.z *= k;
        const t = (h / 2 - v.y) / h;
        col.copy(t < 0.06 ? C.grassA : C.soilTop).lerp(C.soilBottom, Math.min(1, t * 1.3));
      }
      pos.setXYZ(i, v.x, v.y - h / 2, v.z);
      colors.set([col.r, col.g, col.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} />
    </mesh>
  );
}

function PathStones() {
  return (
    <group>
      {PATH.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.02, z]} rotation={[0, i * 1.3, 0]} scale={[0.32 + (i % 3) * 0.05, 0.05, 0.26]}>
          <cylinderGeometry args={[1, 1.05, 1, 9]} />
          <meshStandardMaterial color={C.stone} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Grass({ count }: { count: number }) {
  const { geo, mat, matrices, colors } = useMemo(() => {
    // Satu helai: strip meruncing 3 segmen, dasar di y=0.
    const blade = new THREE.PlaneGeometry(0.05, 0.24, 1, 3);
    blade.translate(0, 0.12, 0);
    const bp = blade.attributes.position as THREE.BufferAttribute;
    const bc = new Float32Array(bp.count * 3);
    for (let i = 0; i < bp.count; i++) {
      const y = bp.getY(i);
      bp.setX(i, bp.getX(i) * (1 - y / 0.27));
      const c = new THREE.Color("#7f9c7d").lerp(new THREE.Color("#d2dec7"), y / 0.24);
      bc.set([c.r, c.g, c.b], i * 3);
    }
    blade.setAttribute("color", new THREE.BufferAttribute(bc, 3));
    const m = windify(
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }),
      { heightScale: 4.2, amp: 0.12 },
    );
    const r = rng(7);
    const mats: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    const o = new THREE.Object3D();
    while (mats.length < count) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 4.05;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (blocked(x, z)) continue;
      o.position.set(x, n2(x, z) * 0.06 - 0.01, z);
      o.rotation.set((r() - 0.5) * 0.25, r() * Math.PI, (r() - 0.5) * 0.25);
      o.scale.setScalar(0.55 + r() * 0.6);
      o.updateMatrix();
      mats.push(o.matrix.clone());
      cols.push(new THREE.Color().setHSL(0.27 + r() * 0.05, 0.18 + r() * 0.1, 0.62 + r() * 0.12));
    }
    return { geo: blade, mat: m, matrices: mats, colors: cols };
  }, [count]);

  return (
    <instancedMesh
      args={[geo, mat, matrices.length]}
      ref={(im) => {
        if (!im) return;
        matrices.forEach((m, i) => {
          im.setMatrixAt(i, m);
          im.setColorAt(i, colors[i]);
        });
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }}
    />
  );
}

function Flowers({ count }: { count: number }) {
  const data = useMemo(() => {
    const stem = new THREE.CylinderGeometry(0.008, 0.012, 0.34, 4);
    stem.translate(0, 0.17, 0);
    const head = new THREE.IcosahedronGeometry(0.055, 1);
    head.scale(1, 0.6, 1);
    head.translate(0, 0.35, 0);
    const stemMat = windify(new THREE.MeshStandardMaterial({ color: "#7f9c7d", roughness: 0.9 }), { heightScale: 2.9, amp: 0.14 });
    const headMat = windify(new THREE.MeshStandardMaterial({ roughness: 0.7 }), { heightScale: 2.9, amp: 0.14 });
    const r = rng(23);
    const mats: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    const o = new THREE.Object3D();
    while (mats.length < count) {
      // berkelompok di beberapa petak
      const cx = [1.6, -2.4, 0.4, 2.6][mats.length % 4];
      const cz = [1.9, 0.8, -2.6, -1.2][mats.length % 4];
      const x = cx + (r() - 0.5) * 1.6, z = cz + (r() - 0.5) * 1.4;
      if (x * x + z * z > 15.5 || blocked(x, z)) continue;
      o.position.set(x, n2(x, z) * 0.06, z);
      o.rotation.set(0, r() * Math.PI, 0);
      o.scale.setScalar(0.7 + r() * 0.6);
      o.updateMatrix();
      mats.push(o.matrix.clone());
      cols.push(new THREE.Color(C.petals[Math.floor(r() * C.petals.length)]));
    }
    return { stem, head, stemMat, headMat, mats, cols };
  }, [count]);

  const fill = (im: THREE.InstancedMesh | null, withColor: boolean) => {
    if (!im) return;
    data.mats.forEach((m, i) => {
      im.setMatrixAt(i, m);
      if (withColor) im.setColorAt(i, data.cols[i]);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  };

  return (
    <>
      <instancedMesh args={[data.stem, data.stemMat, data.mats.length]} ref={(im) => fill(im, false)} />
      <instancedMesh args={[data.head, data.headMat, data.mats.length]} ref={(im) => fill(im, true)} />
    </>
  );
}

function smooth(g: THREE.BufferGeometry) {
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const m = mergeVertices(g, 1e-3);
  m.computeVertexNormals();
  return m;
}

/** Pohon prosedural: batang meruncing + gumpalan daun yang digabung (y lokal = tinggi pohon). */
function treeGeometry(seed: number, height: number) {
  const r = rng(seed);
  const trunk = new THREE.CylinderGeometry(0.07, 0.16, height * 0.62, 7);
  trunk.translate(0, height * 0.31, 0);
  const blobs: THREE.BufferGeometry[] = [];
  const n = 4 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const b = new THREE.IcosahedronGeometry(0.42 + r() * 0.3, 4);
    const p = b.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) {
      const s = 1 + Math.sin(p.getX(k) * 6 + i) * 0.06 + Math.sin(p.getY(k) * 7) * 0.05;
      p.setXYZ(k, p.getX(k) * s, p.getY(k) * s * 0.85, p.getZ(k) * s);
    }
    const a = (i / n) * Math.PI * 2 + r();
    const rad = i === 0 ? 0 : 0.35 + r() * 0.25;
    b.translate(Math.cos(a) * rad, height * (0.68 + r() * 0.22), Math.sin(a) * rad);
    blobs.push(b);
  }
  // Icosahedron three tidak ter-index → satukan verteks dulu supaya normal halus
  // (daun lembut ala Ghibli, bukan low-poly bersegi).
  const leaves = smooth(mergeGeometries(blobs)!);
  return { trunk, leaves };
}

function ProcTree({ pos, scale, seed, height = 2.2 }: (typeof TREES)[number]) {
  const { trunk, leaves, leafMat } = useMemo(() => {
    const g = treeGeometry(seed, height);
    const leafMat = windify(
      new THREE.MeshStandardMaterial({ color: C.leaf[seed % C.leaf.length], roughness: 0.8 }),
      { heightScale: 1 / height, amp: 0.1, flutter: 0.012 },
    );
    return { ...g, leafMat };
  }, [seed, height]);
  return (
    <group position={pos} scale={scale}>
      <mesh geometry={trunk} castShadow>
        <meshStandardMaterial color={C.trunk} roughness={0.95} />
      </mesh>
      <mesh geometry={leaves} material={leafMat} castShadow />
    </group>
  );
}

function ProcBush({ pos, scale, seed }: (typeof BUSHES)[number]) {
  const { geo, mat } = useMemo(() => {
    const r = rng(seed);
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.IcosahedronGeometry(0.28 + r() * 0.12, 3);
      b.translate((r() - 0.5) * 0.5, 0.22 + r() * 0.1, (r() - 0.5) * 0.5);
      parts.push(b);
    }
    const geo = smooth(mergeGeometries(parts)!);
    const mat = windify(new THREE.MeshStandardMaterial({ color: C.leaf[(seed + 1) % C.leaf.length], roughness: 0.85 }), {
      heightScale: 1.8,
      amp: 0.05,
      flutter: 0.008,
    });
    return { geo, mat };
  }, [seed]);
  return <mesh position={pos} scale={scale} geometry={geo} material={mat} castShadow />;
}

function ProcRock({ pos, scale, seed }: (typeof ROCKS)[number]) {
  const geo = useMemo(() => {
    const g = new THREE.DodecahedronGeometry(0.4, 0);
    g.scale(1.2, 0.7, 1);
    g.rotateY(seed);
    return g;
  }, [seed]);
  return (
    <mesh position={pos} scale={scale} geometry={geo} castShadow>
      <meshStandardMaterial color={C.rock[seed % C.rock.length]} roughness={0.95} flatShading />
    </mesh>
  );
}

/** Model Quaternius dari island.glb, ditempatkan menurut MODEL_LAYOUT (cocok nama node). */
function QuaterniusModels() {
  const { scene } = useGLTF("/island/island.glb");
  const placed = useMemo(() => {
    const byName = new Map<string, THREE.Object3D>();
    scene.traverse((o) => byName.set(o.name, o));
    return MODEL_LAYOUT.flatMap((l) => {
      const src = [...byName.entries()].find(([n]) => l.match.test(n))?.[1];
      if (!src) return [];
      const obj = src.clone(true);
      obj.position.set(...l.pos);
      obj.rotation.set(0, l.rotY ?? 0, 0);
      obj.scale.setScalar(l.scale);
      obj.traverse((m) => {
        const mesh = m as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = true;
        const name = `${mesh.name} ${(mesh.material as THREE.Material).name}`;
        if (/leaf|leaves|foliage|grass|flower|petal|plant|bush/i.test(name)) {
          mesh.material = windify((mesh.material as THREE.Material).clone(), {
            heightScale: l.windHeight ?? 0.5,
            amp: l.windAmp ?? 0.08,
            flutter: 0.01,
          });
        }
      });
      return [obj];
    });
  }, [scene]);
  return (
    <>
      {placed.map((o, i) => (
        <primitive key={i} object={o} />
      ))}
    </>
  );
}

export type IslandPart = "base" | "path" | "grass" | "flowers" | "trees" | "bushes" | "rocks";
const ALL_PARTS: IslandPart[] = ["base", "path", "grass", "flowers", "trees", "bushes", "rocks"];

/** `parts` = bagian yang dirender (studio memakai sebagian untuk lapisan depan). */
export default function Island({
  hasModels,
  grass = 3000,
  parts = ALL_PARTS,
}: {
  hasModels: boolean;
  grass?: number;
  parts?: IslandPart[];
}) {
  const on = (p: IslandPart) => parts.includes(p);
  return (
    <group>
      {on("base") && <IslandBase />}
      {on("path") && <PathStones />}
      {on("grass") && <Grass count={grass} />}
      {on("flowers") && <Flowers count={70} />}
      {hasModels && on("trees") ? (
        <QuaterniusModels />
      ) : (
        <>
          {on("trees") && TREES.map((t) => <ProcTree key={t.seed} {...t} />)}
          {on("bushes") && BUSHES.map((b) => <ProcBush key={b.seed} {...b} />)}
          {on("rocks") && ROCKS.map((r) => <ProcRock key={r.seed} {...r} />)}
        </>
      )}
    </group>
  );
}
