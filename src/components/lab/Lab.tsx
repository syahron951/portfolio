"use client";

// Lab aset (review Tahap A): tunggul 3D + OrbitControls, preset cahaya, close-up lingkar tahun,
// toggle 2k/1k & props, meter FPS (tanpa re-render React), galeri render, video, tabel aset.

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, OrbitControls, useGLTF } from "@react-three/drei";

export type LabManifest = {
  textureFormat: string;
  propsBytes?: number;
  assets: { file: string; node?: string; name: string; source: string; authors: string[]; license: string; sourceTris?: number | null; tris?: number; bytes: number | null; sourceBytes?: number; note?: string }[];
  media?: Record<string, { label: string; master?: string; files: { file: string; bytes: number }[] }>;
};

type Preset = "pagi" | "amber";
type OrbitImpl = { target: THREE.Vector3; update: () => void };
const kb = (n?: number | null) => (n == null ? "—" : n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${Math.round(n / 1024)} KB`);

function Stump({ variant }: { variant: "2k" | "1k" }) {
  const { scene } = useGLTF(`/forest/stump-${variant}.glb`);
  return <primitive object={scene} />;
}

function Props() {
  const { scene } = useGLTF("/forest/props.glb");
  const placed = useMemo(() => {
    const pick = (name: string) => scene.getObjectByName(name)?.clone(true);
    const rockA = pick("rock_moss_set_02_rock12"), rockB = pick("rock_moss_set_02_rock08"), fern = pick("fern_02_b");
    rockA?.position.set(-1.15, 0, 0.35); rockA?.scale.setScalar(0.3); rockA?.rotation.set(0, 0.6, 0);
    rockB?.position.set(1.05, 0, 0.55); rockB?.scale.setScalar(0.32);
    fern?.position.set(0.7, 0, -0.85); fern?.scale.setScalar(0.6);
    return [rockA, rockB, fern].filter(Boolean) as THREE.Object3D[];
  }, [scene]);
  return <>{placed.map((o, i) => <primitive key={i} object={o} />)}</>;
}

function Lights({ preset }: { preset: Preset }) {
  return preset === "pagi" ? (
    <>
      <color attach="background" args={["#F1F0EA"]} />
      <Environment files="/forest/env.hdr" environmentIntensity={1} />
      <directionalLight position={[2.5, 4, 2]} intensity={1.6} color="#ffeed6" />
    </>
  ) : (
    <>
      <color attach="background" args={["#18211C"]} />
      <Environment files="/forest/env.hdr" environmentIntensity={0.12} />
      {/* cahaya amber #D9A35B dari belakang objek */}
      <pointLight position={[-0.4, 0.9, -1.3]} intensity={9} distance={6} color="#D9A35B" />
      <pointLight position={[1.4, 0.5, -0.9]} intensity={4} distance={5} color="#D9A35B" />
      <directionalLight position={[1.5, 1.2, 3]} intensity={0.25} color="#8fa79a" />
    </>
  );
}

/** Kamera menuju pose; OrbitControls tetap aktif setelahnya. */
function CameraPose({ pose, controls }: { pose: "orbit" | "rings"; controls: React.RefObject<OrbitImpl | null> }) {
  const { camera } = useThree();
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; t: number } | null>(null);
  useEffect(() => {
    goal.current =
      pose === "rings"
        ? { pos: new THREE.Vector3(0.05, 0.62, 0.42), target: new THREE.Vector3(0, 0.31, 0.02), t: 0 }
        : { pos: new THREE.Vector3(2.0, 1.35, 2.5), target: new THREE.Vector3(0, 0.12, 0), t: 0 };
  }, [pose]);
  useFrame((_, dt) => {
    const g = goal.current;
    const c = controls.current;
    if (!g || !c) return;
    const k = 1 - Math.exp(-dt * 3.5);
    camera.position.lerp(g.pos, k);
    c.target.lerp(g.target, k);
    c.update();
    g.t += dt;
    if (g.t > 1.6) goal.current = null;
  });
  return null;
}

/** FPS rata-rata & frame terpanjang (2 dtk terakhir), ditulis langsung ke DOM. */
function useFpsMeter(ref: React.RefObject<HTMLSpanElement | null>) {
  useEffect(() => {
    let raf = 0, last = performance.now(), acc = 0;
    const frames: number[] = [];
    const loop = (t: number) => {
      const d = t - last; last = t;
      frames.push(d); acc += d;
      while (acc > 2000 && frames.length > 1) acc -= frames.shift()!;
      if (ref.current && frames.length % 10 === 0) {
        const avg = acc / frames.length;
        ref.current.textContent = `${(1000 / avg).toFixed(0)} fps · terpanjang ${Math.max(...frames).toFixed(0)} ms`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ref]);
}

const btn = (on: boolean) =>
  `rounded-full px-4 py-2 text-sm ring-1 ring-line transition-colors ${on ? "bg-accent text-on-accent" : "bg-surface hover:bg-tint"}`;

export default function Lab({ manifest }: { manifest: LabManifest }) {
  const [preset, setPreset] = useState<Preset>("pagi");
  const [pose, setPose] = useState<"orbit" | "rings">("orbit");
  const [variant, setVariant] = useState<"2k" | "1k">("2k");
  const [props, setProps] = useState(true);
  const controls = useRef<OrbitImpl>(null);
  const fps = useRef<HTMLSpanElement>(null);
  useFpsMeter(fps);
  const media = manifest.media ?? {};

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-24 sm:px-8">
      <h1 className="text-4xl font-light tracking-[-0.03em]">Lab aset hutan</h1>
      <p className="mt-2 text-text-soft">Review Tahap A — tidak ikut build produksi.</p>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[var(--radius-plate)] ring-1 ring-line">
        <Canvas dpr={[1, 1.75]} camera={{ position: [2.0, 1.35, 2.5], fov: 35, near: 0.05, far: 50 }} gl={{ antialias: true }}>
          <Suspense fallback={null}>
            <Lights preset={preset} />
            <Stump variant={variant} />
            {props && <Props />}
          </Suspense>
          <OrbitControls ref={controls as never} target={[0, 0.12, 0]} enableDamping minDistance={0.25} maxDistance={6} />
          <CameraPose pose={pose} controls={controls} />
        </Canvas>
        <span ref={fps} className="absolute right-3 top-3 rounded-full bg-panel-solid px-3 py-1 text-xs tabular-nums text-text" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button className={btn(preset === "pagi")} onClick={() => setPreset("pagi")}>Pagi terang</button>
        <button className={btn(preset === "amber")} onClick={() => setPreset("amber")}>Hutan malam amber</button>
        <span className="mx-2 w-px bg-line" />
        <button className={btn(pose === "orbit")} onClick={() => setPose("orbit")}>Tampak penuh</button>
        <button className={btn(pose === "rings")} onClick={() => setPose("rings")}>Close-up lingkar tahun</button>
        <span className="mx-2 w-px bg-line" />
        <button className={btn(variant === "2k")} onClick={() => setVariant("2k")}>Tekstur 2k (desktop)</button>
        <button className={btn(variant === "1k")} onClick={() => setVariant("1k")}>Tekstur 1k (HP)</button>
        <button className={btn(props)} onClick={() => setProps((v) => !v)}>Batu & pakis</button>
      </div>

      <h2 className="mt-16 text-2xl font-normal">Render HD</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {Object.entries(media).filter(([k]) => k !== "turntable").map(([k, m]) => {
          const avif = m.files.find((f) => f.file.endsWith("-1280.avif"));
          const webp = m.files.find((f) => f.file.endsWith("-1280.webp"));
          return (
            <figure key={k} className={`overflow-hidden rounded-[var(--radius-soft)] ring-1 ring-line ${k === "stump-amber" ? "bg-[#18211C]" : "bg-[#F1F0EA]"}`}>
              <picture>
                {avif && <source type="image/avif" srcSet={avif.file} />}
                <img src={webp?.file} alt={m.label} className="aspect-[16/9] w-full object-cover" />
              </picture>
              <figcaption className="bg-surface px-4 py-3 text-sm text-text-soft">
                {m.label} — {m.files.map((f) => `${f.file.split("/").pop()} ${kb(f.bytes)}`).join(" · ")}
              </figcaption>
            </figure>
          );
        })}
      </div>

      {media.turntable && (
        <>
          <h2 className="mt-16 text-2xl font-normal">Video fallback HP</h2>
          <figure className="mt-6 max-w-md overflow-hidden rounded-[var(--radius-soft)] ring-1 ring-line">
            <video autoPlay muted loop playsInline poster="/forest/turntable-poster.avif" className="w-full">
              <source src="/forest/turntable.webm" type='video/webm; codecs="av01.0.05M.08"' />
              <source src="/forest/turntable.mp4" type="video/mp4" />
            </video>
            <figcaption className="bg-surface px-4 py-3 text-sm text-text-soft">
              {media.turntable.files.map((f) => `${f.file.split("/").pop()} ${kb(f.bytes)}`).join(" · ")}
            </figcaption>
          </figure>
        </>
      )}

      <h2 className="mt-16 text-2xl font-normal">Tabel aset</h2>
      <p className="mt-2 text-sm text-text-soft">Format tekstur: {manifest.textureFormat}</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-text-soft">
            <tr className="border-b border-line">
              <th className="py-2 pr-4 font-medium">Aset</th>
              <th className="py-2 pr-4 font-medium">Sumber</th>
              <th className="py-2 pr-4 font-medium">Lisensi</th>
              <th className="py-2 pr-4 font-medium">Segitiga (asli → web)</th>
              <th className="py-2 pr-4 font-medium">Ukuran (asli → web)</th>
            </tr>
          </thead>
          <tbody>
            {manifest.assets.map((a) => (
              <tr key={a.file + (a.node ?? "")} className="border-b border-line align-top">
                <td className="py-2 pr-4">{a.name}<div className="text-xs text-text-soft">{a.file}{a.node ? ` · ${a.node}` : ""}</div></td>
                <td className="py-2 pr-4"><a href={a.source} target="_blank" rel="noopener noreferrer" className="underline decoration-accent-soft underline-offset-4">Poly Haven</a><div className="text-xs text-text-soft">{a.authors.join(", ")}</div></td>
                <td className="py-2 pr-4">{a.license}</td>
                <td className="py-2 pr-4 tabular-nums">{a.sourceTris ? `${a.sourceTris.toLocaleString("id")} → ` : ""}{a.tris ? a.tris.toLocaleString("id") : "—"}</td>
                <td className="py-2 pr-4 tabular-nums">{kb(a.sourceBytes)} → {a.bytes != null ? kb(a.bytes) : `${kb(manifest.propsBytes)} (props.glb)`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
