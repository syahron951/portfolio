# Portofolio — v5 "Minimalis 3D"

Beranda minim tulisan dengan satu objek 3D (tunggul hutan) yang digerakkan scroll:
Awal → Jejak (lingkar tahun) → Karya (hutan malam) → Kontak. Studi kasus di `/work/[slug]`.

## Stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · three + React Three Fiber + drei
(dimuat lazy) · GSAP ScrollTrigger (dimuat setelah idle).

## Menjalankan

```bash
pnpm install
pnpm dev             # http://localhost:3000
pnpm build && pnpm start
pnpm lint && pnpm exec tsc --noEmit
pnpm lab             # pratinjau aset 3D di :3960 (tidak ada di produksi)
pnpm assets:forest   # bangun ulang aset 3D (butuh Blender & ffmpeg)
```

Aturan desain, konten, dan performa: `CLAUDE.md`. Atribusi aset: `/credits`.
