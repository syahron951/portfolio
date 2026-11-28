"use client";

// Serbuk sari / kunang-kunang (Points) untuk render studio. Shader ditulis sendiri.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { wind } from "./wind";
import { rng } from "./Island";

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
