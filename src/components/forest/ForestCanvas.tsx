"use client";

// Satu-satunya canvas WebGL: tunggul hutan (GLB Tahap A, tekstur bake) + bayangan kontak kecil
// + tiga cincin amber (Jejak). MeshStandardMaterial, HDRI + lampu TANPA shadow, tanpa post-processing.
// frameloop="demand": frame hanya saat scroll/kursor/timeline/idle-ticker memanggil kick().

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { flags, kick, pointer, pose, setInvalidate } from "./pose";

const PAPER = new THREE.Color("#F1F0EA");
const NIGHT = new THREE.Color("#18211C");
const AMBER = new THREE.Color("#D9A35B");
const RING_R = [0.12, 0.22, 0.31];

/**
 * Pengganti PerformanceMonitor untuk frameloop="demand": PerformanceMonitor menghitung jeda idle
 * sebagai FPS rendah dan salah memicu fallback. Di sini hanya frame BERURUTAN (dt < 100 ms) yang
 * dihitung. Rata-rata 40 frame > 28 ms → dpr 1; masih > 50 ms di dpr 1 → fallback video.
 */
function FrameGuard({ onFail }: { onFail: () => void }) {
  const acc = useRef({ sum: 0, n: 0, lowered: false, failed: false });
  useFrame((state, dt) => {
    const a = acc.current;
    if (a.failed || dt > 0.1) return;
    a.sum += dt;
    if (++a.n < 40) return;
    const avg = a.sum / a.n;
    a.sum = a.n = 0;
    if (!a.lowered && avg > 0.028) {
      a.lowered = true;
      state.setDpr(1);
    } else if (a.lowered && avg > 0.05) {
      a.failed = true;
      onFail();
    }
  });
  return null;
}

function Invalidator() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    setInvalidate(invalidate);
    return () => setInvalidate(null);
  }, [invalidate]);
  return null;
}

/** Tekstur radial 64 px untuk bayangan kontak (satu plane kecil). */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    grd.addColorStop(0, "rgba(20,28,22,0.55)");
    grd.addColorStop(1, "rgba(20,28,22,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

function Stump({ variant, onReady }: { variant: "2k" | "1k"; onReady: () => void }) {
  const { scene } = useGLTF(`/forest/stump-${variant}.glb`);
  const group = useRef<THREE.Group>(null);
  const tilt = useRef({ x: 0, y: 0, spin: 0 });
  const rings = useRef<THREE.Mesh[]>([]);
  const amberA = useRef<THREE.PointLight>(null);
  const amberB = useRef<THREE.PointLight>(null);
  const shadow = useShadowTexture();
  const capY = useMemo(() => new THREE.Box3().setFromObject(scene).max.y, [scene]);
  const ringMats = useMemo(
    () => RING_R.map(() => new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })),
    [],
  );

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = tilt.current;
    const k = 1 - Math.exp(-dt * 6);
    // rotasi sangat pelan di hero (ticker idle memanggil kick ±30 fps)
    if (flags.heroActive && !flags.reduced) t.spin += dt * 0.12;
    const tx = flags.reduced ? 0 : pointer.y * 0.08;
    const ty = flags.reduced ? 0 : pointer.x * 0.14;
    t.x += (tx - t.x) * k;
    t.y += (ty - t.y) * k;
    g.position.set(pose.x * Math.min(1, state.size.width / state.size.height), pose.y, pose.z);
    g.scale.setScalar(pose.scale);
    g.rotation.set(t.x, t.spin + t.y, 0);
    rings.current.forEach((m, i) => {
      (m.material as THREE.MeshBasicMaterial).opacity = (pose[`ring${i}` as "ring0"] ?? 0) * 0.85;
    });
    // cahaya amber ikut tunggul (di belakangnya), menyala di bagian Karya
    if (amberA.current) amberA.current.intensity = pose.amber * 16;
    if (amberB.current) amberB.current.intensity = pose.amber * 8;
    if (Math.abs(tx - t.x) + Math.abs(ty - t.y) > 1e-4) kick(); // selesaikan lerp kursor
  });

  return (
    <group ref={group}>
      <primitive object={scene} />
      <pointLight ref={amberA} position={[-0.5, 0.75, -0.95]} distance={4} color="#D9A35B" intensity={0} />
      <pointLight ref={amberB} position={[0.85, 0.45, -0.7]} distance={3.5} color="#D9A35B" intensity={0} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.002} scale={2.1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {RING_R.map((r, i) => (
        <mesh
          key={r}
          ref={(m) => {
            if (m) rings.current[i] = m;
          }}
          rotation-x={-Math.PI / 2}
          position-y={capY + 0.0015}
          material={ringMats[i]}
        >
          <ringGeometry args={[r - 0.0032, r + 0.0032, 160]} />
        </mesh>
      ))}
    </group>
  );
}

function Rig() {
  const key = useRef<THREE.DirectionalLight>(null);
  const bg = useMemo(() => new THREE.Color(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const { camera, gl, size, scene } = state;
    // jarak kamera menyesuaikan rasio layar: tunggul (±1,5 m) muat di layar potret
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const hHalf = Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect);
    const need = ((aspect < 1 ? 0.98 : 0.8) * pose.scale) / Math.tan(hHalf);
    look.set(pose.tx, pose.ty, pose.tz);
    dir.set(pose.camX - pose.tx, pose.camY - pose.ty, pose.camZ - pose.tz);
    const len = dir.length();
    const closeUp = pose.camY > 0.9 && Math.abs(pose.camZ) < 0.3; // pose Jejak: biarkan penuh layar
    // close-up: cukup lebar agar cincin terluar (r 0,31) tetap terlihat di layar potret
    const minLen = closeUp ? 0.36 / Math.tan(hHalf) : need;
    if (len < minLen) dir.multiplyScalar(minLen / len);
    // potret: geser pandangan supaya potongan naik ke paruh atas; label Jejak di bawah tetap terbaca
    if (closeUp && aspect < 1) look.setZ(pose.tz + 0.34 * (1 - aspect));
    cam.position.copy(look).add(dir);
    cam.lookAt(look);

    bg.copy(PAPER).lerp(NIGHT, pose.dark);
    gl.setClearColor(bg, 1);
    scene.environmentIntensity = THREE.MathUtils.lerp(1, 0.4, pose.dark);
    if (key.current) key.current.intensity = THREE.MathUtils.lerp(1.5, 0.7, pose.dark);
  });

  return (
    <>
      <Environment files="/forest/env.hdr" />
      <directionalLight ref={key} position={[2.5, 4, 2]} intensity={1.5} color="#ffeed6" />
    </>
  );
}

export default function ForestCanvas({
  variant,
  mobile,
  onReady,
  onFail,
}: {
  variant: "2k" | "1k";
  mobile: boolean;
  onReady: () => void;
  onFail: () => void;
}) {
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop="demand"
      dpr={mobile ? 1 : [1, 1.75]}
      camera={{ position: [0, 0.62, 2.25], fov: 35, near: 0.02, far: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.setClearColor(PAPER, 1);
      }}
    >
      <FrameGuard onFail={onFail} />
      <Invalidator />
      <Rig />
      <Stump variant={variant} onReady={onReady} />
    </Canvas>
  );
}
