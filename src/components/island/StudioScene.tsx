"use client";

// Studio foto offline (hanya di route /studio saat STUDIO=1, dipakai scripts/render-layers.mjs).
// Merender SATU lapisan dengan latar transparan, waktu dibekukan:
//   island     — pulau utuh dari titik pandang bab `view` (CAMERA_KEYS)
//   fg         — rumput/semak/bunga dekat kamera (lapisan depan, dipakai bersama)
//   fog-far    — tekstur kabut tileable horizontal, tipis
//   fog-near   — tekstur kabut tileable horizontal, lebih tebal
// Setelah siap: window.__studioReady = true (canvas memakai preserveDrawingBuffer).

import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import Island from "./Island";
import { Pollen } from "./Atmosphere";
import { CAMERA_KEYS } from "./layout";
import { NOISE_GLSL, wind } from "./wind";

export type StudioLayer = "island" | "fg" | "fog-far" | "fog-near";
type Props = { layer: StudioLayer; view: number; dark: boolean; hasModels: boolean };

/** Lapisan depan: dua rumpun rumput + daun di sudut kiri & kanan bawah, dekat kamera. */
function FgTufts({ dark }: { dark: boolean }) {
  const groups = useMemo(() => {
    const make = (cx: number, cy: number, seed: number) => {
      let s = seed;
      const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const blades: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 90; i++) {
        const h = 0.35 + r() * 0.55;
        const g = new THREE.PlaneGeometry(0.035, h, 1, 4);
        g.translate(0, h / 2, 0);
        const p = g.attributes.position as THREE.BufferAttribute;
        const bend = (r() - 0.5) * 0.5;
        for (let k = 0; k < p.count; k++) {
          const y = p.getY(k) / h;
          p.setX(k, p.getX(k) * (1 - y * 0.92) + bend * y * y);
        }
        g.rotateY(r() * Math.PI);
        g.rotateZ((r() - 0.5) * 0.5);
        g.translate(cx + (r() - 0.5) * 0.9, cy, -2 + (r() - 0.5) * 0.6);
        blades.push(g);
      }
      const leaves: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 4; i++) {
        const b = new THREE.IcosahedronGeometry(0.16 + r() * 0.1, 3);
        b.scale(1.4, 0.55, 0.9);
        b.rotateZ((r() - 0.5) * 0.8);
        b.translate(cx + (r() - 0.5) * 0.7, cy + 0.05 + r() * 0.25, -2.2 + (r() - 0.5) * 0.4);
        leaves.push(b);
      }
      return { blades, leaves };
    };
    return [make(-1.25, -0.72, 11), make(1.3, -0.74, 29)];
  }, []);
  const bladeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: dark ? "#3f5a47" : "#8fae8c", side: THREE.DoubleSide, roughness: 0.9 }), [dark]);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: dark ? "#4b6a55" : "#a6c09f", roughness: 0.8 }), [dark]);
  const flowerMat = useMemo(() => new THREE.MeshStandardMaterial({ color: dark ? "#cfd6c4" : "#f6f1e2", roughness: 0.7 }), [dark]);
  return (
    <>
      {groups.map((g, i) => (
        <group key={i}>
          {g.blades.map((b, k) => (
            <mesh key={k} geometry={b} material={bladeMat} />
          ))}
          {g.leaves.map((b, k) => (
            <mesh key={k} geometry={b} material={k === 0 ? flowerMat : leafMat} />
          ))}
        </group>
      ))}
    </>
  );
}

/** Waktu beku: pose angin yang enak dilihat (sebelum Ready memotret). */
function Freeze() {
  useEffect(() => {
    wind.uTime.value = 12.0;
    wind.uWindDir.value.set(Math.cos(0.6), Math.sin(0.6));
  }, []);
  return null;
}

function Ready() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let n = 0;
    const tick = () => {
      gl.render(scene, camera);
      if (++n < 6) requestAnimationFrame(tick);
      else (window as unknown as { __studioReady?: boolean }).__studioReady = true;
    };
    requestAnimationFrame(tick);
  }, [gl, scene, camera]);
  return null;
}

function Camera({ pos, target }: { pos: [number, number, number]; target: [number, number, number] }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(...pos);
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [camera, pos, target]);
  return null;
}

/** Kabut tileable horizontal: f(x) dicampur silang dengan f(x-1) → tepi kiri = tepi kanan. */
function FogTexture({ near, dark }: { near: boolean; dark: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        // tulis warna & alpha apa adanya (canvas non-premultiplied) → kabut putih, bukan abu-abu
        blending: THREE.NoBlending,
        uniforms: {
          uColor: { value: new THREE.Color(dark ? "#5a6d60" : "#fbfbf7") },
          uShade: { value: new THREE.Color(dark ? "#2a382f" : "#c9d3c6") },
          uDensity: { value: near ? 1.0 : 0.62 },
          uSeed: { value: near ? 7.3 : 2.1 },
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `
          uniform vec3 uColor; uniform vec3 uShade; uniform float uDensity; uniform float uSeed; varying vec2 vUv;
          ${NOISE_GLSL}
          float field(vec2 p){ return tkFbm(p) * 0.65 + tkFbm(p * 2.1 + 3.7) * 0.35; }
          void main(){
            vec2 s = vec2(4.0, 2.2);
            vec2 p = vUv * s + uSeed;
            float a = mix(field(p), field(p - vec2(s.x, 0.0)), vUv.x);
            // pita: tebal di bawah, memudar ke atas
            float band = smoothstep(1.0, ${near ? "0.25" : "0.35"}, vUv.y) * smoothstep(0.0, 0.18, vUv.y);
            float alpha = smoothstep(0.32, 0.78, a) * band * uDensity;
            // tepi tipis sage keabuan, inti tebal putih → kabut terbaca di atas langit terang
            vec3 col = mix(uShade, uColor, smoothstep(0.38, 0.85, a));
            gl_FragColor = vec4(col, alpha);
          }`,
      }),
    [near, dark],
  );
  return (
    <mesh material={mat} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

export default function StudioScene({ layer, view, dark, hasModels }: Props) {
  const key = CAMERA_KEYS[Math.max(0, Math.min(CAMERA_KEYS.length - 1, view))];
  const fog = layer === "fog-far" || layer === "fog-near";

  return (
    <Canvas
      className="studio-canvas"
      style={{ position: "fixed", inset: 0, background: "transparent", zIndex: 100 }}
      dpr={1}
      frameloop="demand"
      shadows={!fog}
      camera={{ position: key.pos, fov: 34, near: 0.05, far: 120 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = dark ? 0.85 : 1.05;
      }}
    >
      <Suspense fallback={null}>
        {fog ? (
          <FogTexture near={layer === "fog-near"} dark={dark} />
        ) : (
          <>
            {layer === "island" ? <Camera pos={key.pos} target={key.target} /> : <Camera pos={[0, 0, 0]} target={[0, 0, -1]} />}
            <Environment files="/island/env.hdr" environmentIntensity={dark ? 0.35 : 0.85} />
            <ambientLight intensity={dark ? 0.15 : 0.25} />
            <directionalLight
              position={[6, 9, 4]}
              intensity={dark ? 0.7 : 1.7}
              color={dark ? "#cfd9ff" : "#ffe9c8"}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-camera-left={-6}
              shadow-camera-right={6}
              shadow-camera-top={6}
              shadow-camera-bottom={-6}
              shadow-bias={-0.0004}
              shadow-radius={4}
            />
            {layer === "island" ? (
              <>
                <Island hasModels={hasModels} grass={3200} />
                <Pollen count={260} dark={dark} />
              </>
            ) : (
              <FgTufts dark={dark} />
            )}
          </>
        )}
        <Freeze />
        <Ready />
      </Suspense>
    </Canvas>
  );
}
