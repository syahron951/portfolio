# Portofolio M. Abdullah Syahroni — "Kabut Sage"

Portofolio pribadi: satu halaman panjang dengan enam bab (Pagi, Akar, Jejak, Karya, Alat, Sapa)
dan tiga studi kasus di `/work/[slug]`. Tema terang "pagi berkabut" sebagai default; mode gelap
"hutan malam" lewat tombol tema di navbar.

## Stack

- **Next.js 16** (App Router, semua halaman statis) · **React 19** · **TypeScript strict** · **Tailwind CSS 4**
- **Motion** (`motion/react`): animasi UI (navbar, tombol, kursor, kartu naik, menu HP)
- **GSAP + ScrollTrigger + SplitText**: koreografi scroll, dimuat dinamis **khusus desktop**
- **Lenis** (`lenis/react`): smooth scroll khusus desktop (dimuat dinamis), disinkronkan ke `gsap.ticker`
- **React Three Fiber + drei**: satu scene 3D di hero (batu kaca)

## Menjalankan

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # build produksi
pnpm lint
pnpm exec tsc --noEmit
ANALYZE=true pnpm exec next build --webpack   # laporan bundle di .next/analyze/
```

> pnpm 11 meminta persetujuan build script. `sharp` dan `unrs-resolver` sudah disetujui di
> `pnpm-workspace.yaml` lokal (di-ignore git). Di mesin baru: `pnpm approve-builds sharp unrs-resolver`.

## Struktur

```
src/
  app/
    layout.tsx            font, metadata, MotionRoot, navbar, footer, kursor
    page.tsx              enam bab beranda
    work/[slug]/          halaman studi kasus (+ opengraph-image)
    opengraph-image.tsx   OG image dinamis (next/og)
    robots.ts sitemap.ts not-found.tsx globals.css (design tokens)
  components/
    hero/                 Hero, HeroVisual (poster, server), HeroScene (pemuat 3D), PebbleScene (R3F)
    sections/             About, Journey, Work, Skills, Contact
    work/                 ArchitectureDiagram (SVG)
    MotionRoot.tsx        LazyMotion + GSAP loader, useGsap(), useScrollScene()
    SmoothScroll.tsx      Lenis (desktop saja)
    Chapter.tsx SplitHeading.tsx TimelineScene.tsx CopyEmail.tsx ThemeToggle.tsx
    Navbar.tsx Footer.tsx Button.tsx Rise.tsx Cursor.tsx
  content/                SEMUA teks & data: home, chapters, experience, projects, skills
  config/site.ts          identitas: nama, peran, email, sosial, URL situs
  lib/                    motion-prefs, theme (+ theme-script), motion-features, og
public/
  hero/pebble-{light,dark}.webp   poster statis 3D (fallback & LCP)
  work/<slug>/cover.webp          cover proyek (placeholder; ganti dengan screenshot asli)
docs/
  BRIEF_KABUT_SAGE.md     brief desain
  archive/                dokumen & desain era "Odyssey" (tidak dipakai)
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
