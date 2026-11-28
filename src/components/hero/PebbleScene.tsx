"use client";

// Satu-satunya scene WebGL di situs: batu kaca buram sage + 3 batu kecil matte
// + partikel kabut. Dimuat lazy oleh HeroVisual (ssr: false).
//
// Kualitas:
//   tier 2 → MeshTransmissionMaterial (desktop, GPU layak)
//   tier 1 → MeshPhysicalMaterial tanpa transmission (HP / GPU lemah / PerformanceMonitor turun)
//   onFallback → induk menampilkan gambar statis saja.
// Pencahayaan prosedural (Lightformer) — tidak mengunduh HDR dari CDN.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  PerformanceMonitor,
} from "@react-three/drei";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Tier = 1 | 2;

type SceneProps = {
  tier: Tier;
  active: boolean;
  reduced: boolean;
  dark: boolean;
  onDecline: () => void;
  onFallback: () => void;
  onReady: () => void;
};

const SAGE_200 = "#b8c9b8";
const SAGE_100 = "#e3e8df";
const CREAM = "#ebe5d6";

/** Organic pebble: icosphere pushed out by a few smooth sine "noise" octaves. */
function pebbleGeometry(seed: number, detail: number, squash: [number, number, number]) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g); // indexed → smooth normals
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n =
      0.07 * Math.sin(2.1 * v.x + seed) * Math.sin(1.7 * v.y + seed * 0.7) +
      0.045 * Math.sin(3.3 * v.z + seed * 1.9) * Math.cos(2.6 * v.x - seed) +
      0.02 * Math.sin(5.1 * v.y + 4.2 * v.z + seed * 0.3);
    v.multiplyScalar(1 + n);
    p.setXYZ(i, v.x * squash[0], v.y * squash[1], v.z * squash[2]);
  }
  g.computeVertexNormals();
  return g;
}

type Ptr = { x: number; y: number };

function Pebble({ tier, reduced, dark, pointer }: { tier: Tier; reduced: boolean; dark: boolean; pointer: React.RefObject<Ptr> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => pebbleGeometry(1.3, tier === 2 ? 18 : 12, [1.28, 0.92, 1.05]), [tier]);
  const bg = useMemo(() => new THREE.Color(dark ? "#4a5d51" : "#eef0e9"), [dark]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m || reduced) return;
    const t = state.clock.elapsedTime;
    const s = 1 + 0.02 * Math.sin(t * 0.7); // napas ±2%
    m.scale.setScalar(s);
    const scroll = window.scrollY / Math.max(window.innerHeight, 1);
    const k = 1 - Math.exp(-dt * 2.5); // lerp lembut, tak bergantung fps
    m.rotation.x += (-pointer.current.y * 0.18 + 0.25 - m.rotation.x) * k;
    m.rotation.z += (pointer.current.x * -0.12 - m.rotation.z) * k;
    m.rotation.y = t * 0.06 + scroll * 1.1 + pointer.current.x * 0.25;
  });

  return (
    <mesh ref={mesh} geometry={geo} rotation={[0.25, 0.6, 0]}>
      {tier === 2 ? (
        <MeshTransmissionMaterial
          color={SAGE_200}
          background={bg}
          samples={10}
          resolution={512}
          transmission={1}
          thickness={1.2}
          roughness={0.36}
          ior={1.32}
          attenuationColor="#e4ede3"
          attenuationDistance={2.5}
          clearcoat={1}
          clearcoatRoughness={0.35}
          chromaticAberration={0.04}
          anisotropicBlur={0.25}
          distortion={0.25}
          distortionScale={0.4}
          temporalDistortion={0}
          backside={false}
        />
      ) : (
        <meshPhysicalMaterial
          color={SAGE_200}
          roughness={0.38}
          metalness={0}
          clearcoat={0.6}
          clearcoatRoughness={0.4}
          sheen={0.6}
          sheenColor={SAGE_100}
        />
      )}
    </mesh>
  );
}

const STONES = [
  { pos: [-1.2, -1.15, 0.8], scale: 0.3, color: SAGE_100, night: "#8fa192", seed: 4.1, speed: 0.5 },
  { pos: [1.3, -1.2, 0.4], scale: 0.22, color: CREAM, night: "#a59f90", seed: 7.3, speed: 0.4 },
  // di belakang batu utama → terlihat terbias lewat kaca
  { pos: [0.55, 0.35, -1.6], scale: 0.42, color: CREAM, night: "#a59f90", seed: 2.2, speed: 0.35 },
] as const;

function Stones({ reduced, dark }: { reduced: boolean; dark: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geos = useMemo(() => STONES.map((s) => pebbleGeometry(s.seed, 6, [1.2, 0.85, 1])), []);
  useFrame(({ clock }) => {
    if (reduced || !group.current) return;
    const t = clock.elapsedTime;
    group.current.children.forEach((c, i) => {
      c.position.y = STONES[i].pos[1] + Math.sin(t * STONES[i].speed + i) * 0.05;
      c.rotation.y = t * 0.08 * (i % 2 ? -1 : 1);
    });
  });
  return (
    <group ref={group}>
      {STONES.map((s, i) => (
        <mesh key={i} geometry={geos[i]} position={[...s.pos]} scale={s.scale}>
          <meshStandardMaterial color={dark ? s.night : s.color} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

function Mist({ reduced, dark }: { reduced: boolean; dark: boolean }) {
  const pts = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(150 * 3);
    for (let i = 0; i < 150; i++) {
      // deterministic spread (no Math.random → stable between renders)
      const r = (i * 0.618034) % 1;
      const q = (i * 0.414214) % 1;
      const w = (i * 0.732051) % 1;
      a[i * 3] = (r - 0.5) * 7;
      a[i * 3 + 1] = (q - 0.5) * 4.5;
      a[i * 3 + 2] = (w - 0.5) * 3;
    }
    return a;
  }, []);
  useFrame(({ clock }) => {
    if (reduced || !pts.current) return;
    const t = clock.elapsedTime;
    pts.current.rotation.y = t * 0.012;
    pts.current.position.y = Math.sin(t * 0.15) * 0.08;
  });
  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.028}
        color={dark ? "#cfd9cf" : "#fffdf5"}
        transparent
        opacity={dark ? 0.18 : 0.75}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export default function PebbleScene({ tier, active, reduced, dark, onDecline, onFallback, onReady }: SceneProps) {
  const pointer = useRef<Ptr>({ x: 0, y: 0 });

  return (
    <Canvas
      className="!absolute inset-0"
      dpr={tier === 2 ? [1, 2] : 1}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      camera={{ position: [0, 0.1, 6.6], fov: 34 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        // dev-only: memungkinkan capture poster dari canvas
        preserveDrawingBuffer: process.env.NODE_ENV === "development",
      }}
      onCreated={({ gl, scene, camera }) => {
        gl.setClearColor(0x000000, 0);
        if (process.env.NODE_ENV === "development") {
          (window as unknown as Record<string, unknown>).__pebble = { gl, scene, camera };
        }
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      onPointerMove={(e) => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointer.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        pointer.current.x = 0;
        pointer.current.y = 0;
      }}
    >
      <PerformanceMonitor
        onDecline={onDecline}
        onFallback={onFallback}
        flipflops={3}
      />
      <ambientLight intensity={dark ? 0.4 : 0.45} />
      <directionalLight position={[3, 4, 2.5]} intensity={dark ? 0.9 : 1.3} color="#ffe8c4" />
      <Environment resolution={128} frames={1}>
        {/* latar env = kabut, bukan hitam → pantulan tetap terang */}
        <color attach="background" args={[dark ? "#3c4d42" : "#dfe5dc"]} />
        <Lightformer form="rect" intensity={dark ? 1.1 : 1.15} color="#ffffff" position={[0, 4, 2]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={dark ? 0.7 : 0.7} color="#e9f0e4" position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="circle" intensity={dark ? 0.9 : 1} color="#ffe6c0" position={[4, 2, -1]} rotation-y={-Math.PI / 2} scale={3} />
      </Environment>

      <Pebble tier={tier} reduced={reduced} dark={dark} pointer={pointer} />
      <Stones reduced={reduced} dark={dark} />
      <Mist reduced={reduced} dark={dark} />

      <ContactShadows
        position={[0, -1.55, 0]}
        opacity={dark ? 0.5 : 0.32}
        scale={7}
        blur={2.8}
        far={3}
        resolution={256}
        frames={1}
        color={dark ? "#000000" : "#26332c"}
      />
    </Canvas>
  );
}
