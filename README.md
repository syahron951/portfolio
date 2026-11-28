# Portofolio M. Abdullah Syahroni — "Taman Kabut"

Satu halaman panjang dengan enam bab (Pagi, Akar, Jejak, Karya, Alat, Sapa) dan tiga studi kasus di
`/work/[slug]`. Latarnya pulau taman yang melayang di kabut pagi, berupa **gambar HD berlapis (2.5D)**
yang bergerak parallax saat scroll. Gambar itu dirender offline dari scene 3D, jadi halaman sendiri
tidak menjalankan WebGL. Tema terang default; mode gelap "hutan malam" lewat tombol di navbar.

## Stack

- **Next.js 16** (App Router, statis) · **React 19** · **TypeScript strict** · **Tailwind CSS 4**
- **GSAP + ScrollTrigger + SplitText**: parallax & koreografi scroll, dimuat dinamis **khusus desktop**
- **Motion** (`motion/react`, LazyMotion): animasi UI
- **lottie-web (light)**: ikon & ilustrasi bergerak (lazy, hanya saat terlihat)
- **Studio offline** (devDependencies): three + React Three Fiber + drei → `pnpm render:layers`

## Menjalankan

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # build produksi
pnpm lint
pnpm exec tsc --noEmit
ANALYZE=true pnpm exec next build --webpack   # laporan bundle di .next/analyze/
pnpm assets          # optimasi aset unduhan (ASSET_SHOPPING_LIST.md)
pnpm render:layers   # render ulang lapisan panggung dari scene 3D (studio offline)
```

> pnpm 11 meminta persetujuan build script. `sharp` dan `unrs-resolver` sudah disetujui di
> `pnpm-workspace.yaml` lokal (di-ignore git). Di mesin baru: `pnpm approve-builds sharp unrs-resolver`.

## Struktur

```
src/
  app/
    layout.tsx            font, metadata, navbar, footer, kursor, indikator progres
    page.tsx              panggung + enam bab
    work/[slug]/          studi kasus (+ opengraph-image)
    credits/              atribusi aset
    studio/page.studio.tsx  studio render 3D — hanya ada saat STUDIO=1
  components/
    stage/                Stage (lapisan), IslandFrames (pulau per bab), StageMotion (parallax)
    island/               scene 3D untuk studio (pulau, angin, kabut, rumput)
    sections/ hero/ work/ fx/   bab, hero, diagram, efek (video, Lottie, tilt, transisi)
  content/                SEMUA teks & data (termasuk credits)
  config/site.ts          identitas & URL situs
scripts/
  render-layers.mjs       studio → public/stage/<tema>/*.avif|webp
  build-assets.mjs        HDRI, model, video, Lottie → public/
public/stage/             lapisan panggung hasil render (AVIF + WebP, 2560 & 1280)
```

## Mengedit konten

- Identitas → `src/config/site.ts`
- Teks beranda → `src/content/home.ts`
- Pengalaman → `src/content/experience.ts`
- Proyek & studi kasus → `src/content/projects.ts`
- Keahlian → `src/content/skills.ts`

Cari `TODO(syahroni)` untuk data yang masih perlu diisi. Jangan mengisi angka/hasil yang tidak nyata.

## Deploy

Terhubung ke Vercel. Set `NEXT_PUBLIC_SITE_URL` (mis. `https://syahr.vercel.app`) di Environment
Variables. Push ke branch selain `main` menghasilkan preview deployment.
