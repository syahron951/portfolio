"use client";

// Satu-satunya canvas WebGL: pulau taman melayang, fixed di belakang semua bab.
// Kamera terbang di kurva CatmullRom melewati satu titik pandang per bab; progres
// (0..1) ditulis oleh GSAP ScrollTrigger di IslandBackdrop — di sini hanya dibaca.
//
// Mode render (window.__islandRender = { t }) dipakai scripts/render-island.mjs:
// waktu dimajukan deterministik & kamera mengorbit pulau → video untuk HP.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PerformanceMonitor } from "@react-three/drei";
import Island from "./Island";
import { Fog, Pollen } from "./Atmosphere";
import { CAMERA_KEYS } from "./layout";
import { wind } from "./wind";

type RenderHook = { t: number; duration: number };
const renderHook = () =>
  typeof window === "undefined" ? undefined : (window as unknown as { __islandRender?: RenderHook }).__islandRender;

export type IslandProps = {
  hasModels: boolean;
  progress: React.RefObject<number>;
  active: boolean;
  reduced: boolean;
  dark: boolean;
  quality: 1 | 2;
  onDecline: () => void;
  onReady: () => void;
};

/** Jam bersama: angin, kabut, serbuk sari, dan napas pulau membaca wind.uTime. */
function Clock() {
  useFrame(({ clock }) => {
    const t = renderHook()?.t ?? clock.elapsedTime;
    wind.uTime.value = t;
    const a = 0.35 + Math.sin(t * 0.05) * 0.6; // arah angin bergeser pelan
    wind.uWindDir.value.set(Math.cos(a), Math.sin(a));
  });
  return null;
}

function Breath({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current || reduced) return;
    const t = wind.uTime.value;
    g.current.position.y = Math.sin(t * 0.45) * 0.12;
    g.current.rotation.y = Math.sin(t * 0.08) * 0.04;
  });
  return <group ref={g}>{children}</group>;
}

function CameraRig({ progress, reduced }: { progress: React.RefObject<number>; reduced: boolean }) {
  const { camera, pointer } = useThree();
  const { posCurve, tgtCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3(CAMERA_KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal"),
      tgtCurve: new THREE.CatmullRomCurve3(CAMERA_KEYS.map((k) => new THREE.Vector3(...k.target)), false, "centripetal"),
    }),
    [],
  );
  // Vektor kerja di ref (boleh dimutasi tiap frame tanpa alokasi).
  const s = useRef({
    p: 0,
    look: new THREE.Vector3(...CAMERA_KEYS[0].target),
    pos: new THREE.Vector3(),
    tgt: new THREE.Vector3(),
  });

  useFrame((_, dt) => {
    const r = renderHook();
    if (r) {
      // Orbit penuh dalam `duration` detik → loop video mulus.
      const a = (r.t / r.duration) * Math.PI * 2;
      camera.position.set(Math.cos(a) * 12.5, 3.4, Math.sin(a) * 12.5);
      camera.lookAt(0, 0.4, 0);
      return;
    }
    const k = 1 - Math.exp(-dt * 3); // lerp lembut, tidak bergantung fps
    const w = s.current;
    w.p += ((reduced ? 0 : progress.current ?? 0) - w.p) * k;
    posCurve.getPoint(THREE.MathUtils.clamp(w.p, 0, 1), w.pos);
    tgtCurve.getPoint(THREE.MathUtils.clamp(w.p, 0, 1), w.tgt);
    if (!reduced) {
      w.pos.x += pointer.x * 0.35;
      w.pos.y += pointer.y * 0.2;
    }
    camera.position.lerp(w.pos, reduced ? 1 : k);
    w.look.lerp(w.tgt, reduced ? 1 : k);
    camera.lookAt(w.look);
  });
  return null;
}

export default function IslandCanvas({ hasModels, progress, active, reduced, dark, quality, onDecline, onReady }: IslandProps) {
  return (
    <Canvas
      dpr={quality === 2 ? [1, 2] : [1, 1.25]}
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      shadows={quality === 2}
      camera={{ position: CAMERA_KEYS[0].pos, fov: 34, near: 0.1, far: 120 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        // dev-only: memungkinkan render frame untuk video HP / OG image
        preserveDrawingBuffer: process.env.NODE_ENV === "development",
      }}
      onCreated={({ gl, scene, camera }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = dark ? 0.85 : 1.05;
        if (process.env.NODE_ENV === "development") {
          (window as unknown as Record<string, unknown>).__island = { gl, scene, camera };
        }
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
    >
      <PerformanceMonitor onDecline={onDecline} flipflops={3} />
      <Clock />
      <CameraRig progress={progress} reduced={reduced} />

      <Environment files="/island/env.hdr" environmentIntensity={dark ? 0.35 : 0.85} />
      <ambientLight intensity={dark ? 0.15 : 0.25} />
      <directionalLight
        position={[6, 9, 4]}
        intensity={dark ? 0.7 : 1.7}
        color={dark ? "#cfd9ff" : "#ffe9c8"}
        castShadow={quality === 2}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />

      <Breath reduced={reduced}>
        <Island hasModels={hasModels} grass={quality === 2 ? 3200 : 1600} />
      </Breath>
      <Fog dark={dark} />
      <Pollen count={quality === 2 ? 320 : 180} dark={dark} />
    </Canvas>
  );
}
