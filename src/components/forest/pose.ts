// Pose bersama tunggul & kamera. Satu penulis (timeline GSAP / fallback reduced-motion),
// satu pembaca (scene R3F). Objek biasa yang dimutasi — tanpa state React.

export type Pose = {
  x: number; y: number; z: number; scale: number;
  camX: number; camY: number; camZ: number;
  tx: number; ty: number; tz: number;
  dark: number; amber: number;
  ring0: number; ring1: number; ring2: number;
};

/** Pose tiap bagian (urut: awal, jejak, karya, kontak). Kamera menatap (tx,ty,tz). */
export const POSES: Record<"awal" | "jejak" | "karya" | "kontak", Pose> = {
  awal: { x: 0, y: 0, z: 0, scale: 1, camX: 0, camY: 0.95, camZ: 2.55, tx: 0, ty: -0.3, tz: 0, dark: 0, amber: 0, ring0: 0, ring1: 0, ring2: 0 },
  // menukik ke permukaan potongan: lingkar tahun memenuhi layar
  jejak: { x: 0, y: 0, z: 0, scale: 1, camX: 0.0, camY: 1.02, camZ: 0.06, tx: 0, ty: 0.31, tz: 0, dark: 0, amber: 0.25, ring0: 0, ring1: 0, ring2: 0 },
  // hutan malam: tunggul mundur ke samping, cahaya amber dari belakang
  karya: { x: 1.05, y: 0, z: -1.1, scale: 1, camX: 0, camY: 0.6, camZ: 2.4, tx: 0, ty: -0.2, tz: 0, dark: 1, amber: 1, ring0: 0, ring1: 0, ring2: 0 },
  // kembali kecil di tengah
  kontak: { x: 0, y: 0, z: 0, scale: 0.42, camX: 0, camY: 0.6, camZ: 2.4, tx: 0, ty: -0.52, tz: 0, dark: 0, amber: 0, ring0: 0, ring1: 0, ring2: 0 },
};

export const pose: Pose = { ...POSES.awal };

/** Interaksi kursor (desktop): -1..1. */
export const pointer = { x: 0, y: 0 };

/** Status yang dibaca scene. */
export const flags = { heroActive: true, reduced: false, ready: false };

let invalidate: (() => void) | null = null;
export function setInvalidate(fn: (() => void) | null) {
  invalidate = fn;
}
/** Minta satu frame (frameloop="demand"). */
export function kick() {
  invalidate?.();
}
