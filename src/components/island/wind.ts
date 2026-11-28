// Angin untuk daun, rumput, dan bunga — vertex shader buatan sendiri (bukan Shadertoy).
// Disuntikkan ke material bawaan three lewat onBeforeCompile, jadi pencahayaan PBR tetap jalan.
// Uniform dibagi bersama: satu `time` & satu arah angin untuk seluruh pulau.

import * as THREE from "three";

export const wind = {
  uTime: { value: 0 },
  uWindDir: { value: new THREE.Vector2(1, 0.35).normalize() },
  uStrength: { value: 1 },
};

/** Value noise 2D + fbm kecil — cukup untuk goyangan organik, murah di GPU. */
export const NOISE_GLSL = /* glsl */ `
float tkHash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float tkNoise(vec2 p){
  vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(tkHash(i),tkHash(i+vec2(1,0)),u.x), mix(tkHash(i+vec2(0,1)),tkHash(i+vec2(1,1)),u.x), u.y);
}
float tkFbm(vec2 p){ float v=0.0, a=0.5; for(int k=0;k<4;k++){ v+=a*tkNoise(p); p*=2.03; a*=0.5; } return v; }
`;

type WindOpts = {
  /** Skala tinggi lokal → bobot goyang (vertex di dasar diam, ujung bergoyang). */
  heightScale: number;
  /** Amplitudo goyang (unit dunia). */
  amp: number;
  /** Getar cepat daun di atas goyang besar. */
  flutter?: number;
};

export function windify<T extends THREE.Material>(mat: T, { heightScale, amp, flutter = 0 }: WindOpts): T {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = wind.uTime;
    shader.uniforms.uWindDir = wind.uWindDir;
    shader.uniforms.uStrength = wind.uStrength;
    shader.vertexShader =
      `uniform float uTime; uniform vec2 uWindDir; uniform float uStrength;\n${NOISE_GLSL}\n` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 tkWorld = modelMatrix * instanceMatrix * vec4(position, 1.0);
        #else
          vec4 tkWorld = modelMatrix * vec4(position, 1.0);
        #endif
        float tkH = clamp(position.y * ${heightScale.toFixed(3)}, 0.0, 1.0);
        float tkGust = tkFbm(tkWorld.xz * 0.18 + uWindDir * uTime * 0.35);
        float tkSway = (sin(uTime * 1.1 + tkWorld.x * 0.7 + tkWorld.z * 0.5) * 0.45 + (tkGust - 0.35) * 1.4);
        tkSway *= tkH * tkH * ${amp.toFixed(3)} * uStrength;
        transformed.xz += uWindDir * tkSway;
        transformed.y -= abs(tkSway) * 0.15 * tkH;
        ${flutter ? `transformed += normal * sin(uTime * 7.0 + tkWorld.x * 3.1 + tkWorld.y * 2.3) * ${flutter.toFixed(4)} * tkH;` : ""}
        `,
      );
  };
  mat.customProgramCacheKey = () => `wind-${heightScale}-${amp}-${flutter}`;
  return mat;
}
