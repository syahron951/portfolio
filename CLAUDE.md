# Aturan proyek — Portofolio v5 "Minimalis 3D"

Brief: `../PROMPT_V5_MINIMALIS_3D.md`. Satu beranda 4 bagian (Awal, Jejak, Karya, Kontak) dengan
**satu canvas R3F**: tunggul hutan sebagai bintang. Studi kasus di `/work/[slug]`, atribusi di `/credits`.

## Konten — aturan keras
- **Tanpa nama produk, brand, klien, atau domain klien** di kode, konten, metadata, alt text, dan nama file.
  Proyek ditulis generik ("Sistem kasir & ERP", dst.). Cek sebelum commit dengan `git grep -i -E '\b(...)\b'`.
- Beranda: monogram **"S."** saja, tanpa nama lengkap. **≤ 12 kata per layar**, tanpa paragraf.
- **Jangan mengarang** angka, testimoni, jumlah pengguna, atau hasil bisnis.
- Tanpa link repo atau situs klien. Semua teks di `src/content/*` dan `src/config/site.ts`.
- Bahasa Indonesia.

## Gaya
- Token di `src/app/globals.css` (`@theme`): paper `#F1F0EA`, ink `#26332C`, ink-soft `#5E6B62`, moss `#4F6B5C`,
  night `#18211C` (hanya bagian Karya), fog `#E8EDE6`, amber `#D9A35B` (cahaya & detail kecil saja).
- Plus Jakarta Sans 400/500, judul besar tracking rapat, label sentence case.
- Tanpa kartu berbingkai, badge, ikon dekoratif (kecuali GitHub/LinkedIn), `backdrop-filter`, mode gelap global.

## 3D & gerak
- `src/components/forest/`:
  - `pose.ts`: objek `pose` bersama (satu penulis: timeline; satu pembaca: scene) + `POSES` per bagian.
  - `ForestCanvas.tsx`: satu `<Canvas frameloop="demand">`, dpr `[1, 1.75]` (HP 1). Tanpa shadow,
    tanpa post-processing, tanpa transmission. `FrameGuard` (bukan `PerformanceMonitor`, yang salah
    membaca jeda idle frameloop demand sebagai FPS rendah) menurunkan dpr lalu fallback video.
  - `ForestTimeline.tsx`: **satu** timeline GSAP ScrollTrigger (scrub). Setiap perubahan pose → `kick()`.
  - `ForestStage.tsx`: canvas dimuat setelah idle/interaksi; fallback video turntable bila tanpa WebGL,
    saveData, RAM ≤ 2 GB, atau FrameGuard gagal.
- Gerak DOM hanya `transform`/`opacity`; tanpa `setState` di pointermove/scroll (ref + rAF).
- `prefers-reduced-motion`: GSAP tidak dimuat, pose berpindah per bagian dengan fade, tanpa pin/rotasi.
- **Poster hero** (`public/forest/renders/hero-poster-*`) = tangkapan canvas live di pose `awal`
  (1463×914 @ dpr 1,75, DOM disembunyikan). Ubah `POSES.awal` → ambil ulang poster.

## Aset
- `pnpm assets:forest`: Poly Haven → Blender (bake) → gltf-transform (WebP + meshopt) → render/video.
  Hasil di `public/forest/`. Anggaran GLB: 2k ≈ 1 MB (desktop), 1k ≈ 0,55 MB (HP).
- `/lab` (pratinjau aset) hanya ada saat `LAB=1` (`pnpm lab`, port 3960) — tidak masuk build produksi.

## Kerja
- Sebelum selesai: `pnpm build`, `pnpm exec tsc --noEmit`, `pnpm lint` bersih.
- Ukur FPS di build produksi (desktop + CPU 4×), Lighthouse desktop & mobile.
- Jangan merge ke `main`, jangan deploy production, jangan push tanpa izin pemilik.
