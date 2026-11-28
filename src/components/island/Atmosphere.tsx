"use client";

// Kabut volumetrik palsu (plane bertekstur noise yang bergeser) dan serbuk sari /
// kunang-kunang (Points). Shader ditulis sendiri.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { NOISE_GLSL, wind } from "./wind";
import { rng } from "./Island";

const fogVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const fogFrag = /* glsl */ `
uniform float uTime; uniform vec3 uColor; uniform float uOpacity; uniform float uSeed;
varying vec2 vUv;
${NOISE_GLSL}
void main(){
  vec2 p = vUv * 2.2 + vec2(uTime * 0.018 + uSeed, uTime * 0.006);
  float n = tkFbm(p) * 0.7 + tkFbm(p * 2.3 - uTime * 0.01) * 0.3;
  float edge = smoothstep(0.5, 0.12, distance(vUv, vec2(0.5)));
  float a = smoothstep(0.28, 0.8, n) * edge * uOpacity;
  gl_FragColor = vec4(uColor, a);
}`;

const FOG_LAYERS = [
  { pos: [0, -1.6, 0], scale: [22, 10], opacity: 0.85, seed: 1.3 },
  { pos: [2, 1.6, -7], scale: [26, 9], opacity: 0.6, seed: 5.6 },
  { pos: [-5, 0.4, -6], scale: [18, 8], opacity: 0.55, seed: 4.1 },
  { pos: [6, 0.8, -3], scale: [16, 7], opacity: 0.5, seed: 7.7 },
  { pos: [-4, -0.4, 5], scale: [14, 6], opacity: 0.45, seed: 2.9 },
  { pos: [3, -2.4, 4], scale: [20, 8], opacity: 0.65, seed: 9.4 },
] as const;

export function Fog({ dark }: { dark: boolean }) {
  const mats = useMemo(
    () =>
      FOG_LAYERS.map(
        (l) =>
          new THREE.ShaderMaterial({
            vertexShader: fogVert,
            fragmentShader: fogFrag,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uTime: wind.uTime,
              uColor: { value: new THREE.Color(dark ? "#3a4a40" : "#fbfbf7") },
              uOpacity: { value: l.opacity * (dark ? 0.6 : 1) },
              uSeed: { value: l.seed },
            },
          }),
      ),
    [dark],
  );
  return (
    <>
      {FOG_LAYERS.map((l, i) => (
        <Billboard key={i} position={l.pos as unknown as [number, number, number]}>
          <mesh material={mats[i]}>
            <planeGeometry args={[l.scale[0], l.scale[1]]} />
          </mesh>
        </Billboard>
      ))}
    </>
  );
}

const pollenVert = /* glsl */ `
uniform float uTime; uniform float uPixelRatio;
attribute float aSeed;
varying float vTw;
void main(){
  vec3 p = position;
  p.y += sin(uTime * 0.35 + aSeed * 6.28) * 0.35;
  p.x += sin(uTime * 0.21 + aSeed * 12.0) * 0.45;
  p.z += cos(uTime * 0.18 + aSeed * 9.0) * 0.45;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vTw = 0.55 + 0.45 * sin(uTime * 1.6 + aSeed * 30.0);
  gl_PointSize = (26.0 + aSeed * 18.0) * uPixelRatio / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const pollenFrag = /* glsl */ `
uniform vec3 uColor; varying float vTw;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uColor, a * a * 0.85 * vTw);
}`;

export function Pollen({ count = 300, dark }: { count?: number; dark: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const r = rng(99);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2, d = 1 + Math.sqrt(r()) * 7;
      pos.set([Math.cos(a) * d, -1 + r() * 6, Math.sin(a) * d], i * 3);
      seed[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: pollenVert,
      fragmentShader: pollenFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: wind.uTime,
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color(dark ? "#f3e7b0" : "#fff3cf") },
      },
    });
    return { geo, mat };
  }, [count, dark]);
  useFrame(({ gl }) => {
    const pts = ref.current;
    if (!pts) return;
    (pts.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value = gl.getPixelRatio();
    pts.rotation.y = wind.uTime.value * 0.01;
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}
