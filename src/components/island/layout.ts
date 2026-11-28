// Tata letak pulau (permukaan atas y = 0, radius ±4,2) dan titik pandang kamera per bab.
// Pohon besar (Akar) di kiri-belakang; jalan setapak (Jejak) melengkung dari tepi depan
// ke pohon besar; padang bunga (Alat); puncak terbuka (Sapa).

type V3 = [number, number, number];

export const BIG_TREE: V3 = [-1.4, 0, -0.9];

export const TREES = [
  { pos: BIG_TREE, scale: 1.55, seed: 11, height: 2.4 },
  { pos: [1.9, 0, -1.9] as V3, scale: 1.0, seed: 12, height: 2.1 },
  { pos: [2.7, 0, 0.6] as V3, scale: 0.8, seed: 13, height: 2.0 },
  { pos: [-2.9, 0, 1.2] as V3, scale: 0.75, seed: 14, height: 1.9 },
];

export const BUSHES = [
  { pos: [-0.3, 0, -1.9] as V3, scale: 1.1, seed: 21 },
  { pos: [-2.6, 0, -1.6] as V3, scale: 0.9, seed: 22 },
  { pos: [1.2, 0, 1.0] as V3, scale: 0.8, seed: 23 },
  { pos: [3.1, 0, -0.9] as V3, scale: 0.9, seed: 24 },
  { pos: [-1.6, 0, 2.6] as V3, scale: 0.7, seed: 25 },
];

export const ROCKS = [
  { pos: [0.6, 0.05, 2.9] as V3, scale: 1.1, seed: 31 },
  { pos: [-3.3, 0.05, -0.2] as V3, scale: 0.8, seed: 32 },
  { pos: [2.2, 0.05, 2.4] as V3, scale: 0.6, seed: 33 },
  { pos: [3.4, 0.05, -2.0] as V3, scale: 0.7, seed: 34 },
];

/** Batu loncatan dari tepi depan ke pohon besar. */
export const PATH: [number, number][] = [
  [0.3, 3.7], [0.15, 3.1], [-0.15, 2.5], [-0.55, 1.95], [-0.85, 1.35], [-1.05, 0.75], [-1.2, 0.15],
];

/**
 * Model Quaternius (island.glb) → posisi. `match` dicocokkan dengan nama node
 * (= nama file asli). Sesuaikan setelah melihat isi pack bila perlu.
 */
export const MODEL_LAYOUT: {
  match: RegExp;
  pos: V3;
  scale: number;
  rotY?: number;
  windHeight?: number;
  windAmp?: number;
}[] = [
  { match: /CommonTree_1/i, pos: BIG_TREE, scale: 0.55, rotY: 0.4, windHeight: 0.12, windAmp: 0.12 },
  { match: /CommonTree_3/i, pos: [1.9, 0, -1.9], scale: 0.4, rotY: 1.2, windHeight: 0.14, windAmp: 0.1 },
  { match: /Pine_2/i, pos: [-2.9, 0, 1.2], scale: 0.35, windHeight: 0.15, windAmp: 0.06 },
  { match: /CommonTree_1/i, pos: [2.7, 0, 0.6], scale: 0.3, rotY: 2.4, windHeight: 0.15, windAmp: 0.1 },
  { match: /Bush_Common_Flowers/i, pos: [-0.3, 0, -1.9], scale: 0.6, windHeight: 1.2 },
  { match: /Bush_Common$/i, pos: [-2.6, 0, -1.6], scale: 0.55, windHeight: 1.2 },
  { match: /Bush_Common$/i, pos: [3.1, 0, -0.9], scale: 0.5, rotY: 2, windHeight: 1.2 },
  { match: /Plant_1/i, pos: [1.2, 0, 1.0], scale: 0.6, windHeight: 1.5 },
  { match: /Mushroom_Common/i, pos: [-1.6, 0, 2.6], scale: 0.5 },
  { match: /Rock_Medium_1/i, pos: [0.6, 0, 2.9], scale: 0.5 },
  { match: /Rock_Medium_2/i, pos: [-3.3, 0, -0.2], scale: 0.45 },
  { match: /Pebble_Round_1/i, pos: [2.2, 0, 2.4], scale: 0.6 },
];

/**
 * Titik pandang kamera per bab (urutan = urutan bab di halaman).
 * Konten berada di kiri layar → target digeser ke kiri supaya pulau tampil di kanan.
 */
export const CAMERA_KEYS: { pos: V3; target: V3 }[] = [
  // Pagi — pulau dari jauh di tengah kabut
  { pos: [7.5, 3.2, 13.5], target: [-3.2, 0.6, 0] },
  // Akar — mendekat ke pohon besar (tetap terlihat utuh di kanan panel)
  { pos: [5.2, 2.6, 6.8], target: [-4.2, 1.4, -1.6] },
  // Jejak — menyusuri jalan setapak dari tepi depan
  { pos: [3.6, 1.7, 8.4], target: [-2.8, 0.4, 0.2] },
  // Karya — mengitari ke sisi lain, agak tinggi
  { pos: [-10.5, 4.6, 8.5], target: [-2.0, 0.4, -1.0] },
  // Alat — padang bunga dari samping
  { pos: [10.5, 3.4, -5.0], target: [-1.6, 0.3, 1.4] },
  // Sapa — naik ke atas pulau, langit terbuka
  { pos: [2.5, 13.5, 8.0], target: [-3.2, 0.0, -1.2] },
];
