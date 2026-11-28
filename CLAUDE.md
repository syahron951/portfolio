# Aturan proyek — Portofolio "Kabut Sage"

Brief lengkap: `docs/BRIEF_KABUT_SAGE.md`. Baca sebelum mengubah desain.

## Tema & token
- Suasana: pagi berkabut di taman yang tenang. Tenang, lapang, rapi, premium.
  **Dilarang:** neon, glow, gradasi ungu, latar hitam, border tebal, efek memantul.
- Semua warna ada di `src/app/globals.css` (`@theme`). Komponen memakai token **semantik**:
  `bg`, `surface`, `tint`, `line`, `text`, `text-soft`, `accent`, `accent-soft`, `on-accent`.
  Jangan menulis hex di komponen (pengecualian: scene 3D dan OG image, yang tidak bisa membaca CSS var).
- **Terang = default.** Mode gelap hanya lewat tombol tema di navbar (`html.dark`, disimpan di
  localStorage, dipasang sebelum paint oleh skrip di `layout.tsx`). **Jangan** ikut `prefers-color-scheme`.
  Pakai varian `dark:` Tailwind (sudah dipetakan ke `.dark`).
- Palet: mist-0 `#F8F8F4`, mist-50 `#F1F0EA`, sage-100 `#E3E8DF`, sage-200 `#B8C9B8`,
  sage-600 `#4F6B5C`, ink `#26332C`, ink-soft `#5E6B62`. Gelap: `#18211C` / `#E8EDE6`.
- Kontras (AA, sudah dihitung): **`text-soft` tidak boleh di atas `tint` penuh (sage-100, 4.49:1)**;
  pakai `text`. Section `tint` memakai `bg-tint/50` (aman).
- Font: Plus Jakarta Sans saja. Judul berat 300–500, tracking rapat. Label dalam sentence case, bukan kapital semua.
- Radius 16px (`--radius-soft`) / 24px (`--radius-plate`). Bayangan: `shadow-mist`.

## Server vs client
- Bab & halaman = Server Component. Client hanya bagian interaktif kecil: `SplitHeading`,
  `TimelineScene`, `CopyEmail`, `HeroScene`, `Navbar`, `ThemeToggle`, `Button`, `Rise`, `Cursor`.
- Jangan menambah `"use client"` di bab/section; pisahkan bagian interaktifnya ke komponen kecil.

## Pembagian animasi (satu elemen = satu library)
| Apa | Library |
|---|---|
| Navbar, tombol (hover/tap), kursor, menu HP, kartu naik (`<Rise>`), tombol salin email | Motion (`motion/react`) |
| Judul bab (SplitText, scrub), garis timeline Jejak, efek scroll lain | GSAP via `useScrollScene()` dari `MotionRoot` |
| Intro kata di hero (blur → tajam; tanpa blur di layar sentuh) | CSS `.word-in` (terlihat sejak paint pertama) |
| Batu hero melayang di HP | CSS `.pebble-float` (hanya `pointer: coarse`, mati saat reduced-motion) |
| Gerak batu 3D (napas, mouse, scroll) | `useFrame` di R3F |

- Motion lewat `<LazyMotion strict>` (di `MotionRoot`): komponen **wajib** pakai `m.*`, bukan `motion.*`.
- Lenis **hanya** di desktop, dimuat via `next/dynamic` (`SmoothScroll.tsx`) → tidak terunduh di layar sentuh.
- GSAP **hanya** dimuat di desktop (`(pointer: fine) and (min-width: 1024px)`) dan bila motion diizinkan.
  Semua efek GSAP harus aman bila tidak jalan: konten terlihat penuh secara default.
- `prefers-reduced-motion`: Lenis mati, GSAP tidak dimuat, kursor mati, 3D tidak bergerak sendiri.
- Jangan pernah membungkus elemen yang dianimasikan GSAP dengan `<Rise>` atau `motion.*`.
- Easing lembut: `[0.16, 1, 0.3, 1]` / `var(--ease-mist)`. Durasi 0.6–1.2 detik.

## 3D
- **Hanya satu** scene WebGL: `src/components/hero/PebbleScene.tsx`. Section lain cukup CSS/SVG.
- Tier: 2 = `MeshTransmissionMaterial` (desktop) → 1 = `MeshPhysicalMaterial` (desktop CPU/RAM lemah,
  atau `PerformanceMonitor` turun) → 0 = poster statis (layar sentuh/HP, tanpa WebGL, saveData, fallback).
- Bundle 3D ±1 MB: dimuat hanya setelah **interaksi pertama** (mouse/scroll/keyboard) saat idle, jadi
  tidak membebani load awal. `frameloop` jadi `never` saat hero di luar layar.
- Pencahayaan prosedural (`Lightformer` di `Environment`). **Jangan** pakai `preset` Environment:
  preset mengunduh HDR ±1 MB dari CDN pihak ketiga.
- Poster di-render server (`HeroVisual`, `next/image priority`, AVIF/WebP). Poster gelap hanya
  diunduh saat mode gelap aktif. `HeroScene` (client) memuat 3D dan memberi `data-live` agar poster memudar.
- Poster `public/hero/pebble-{light,dark}.webp` dirender dari scene. Jika scene diubah, render ulang:
  di `pnpm dev`, jalankan di console `__pebble.gl.domElement.toDataURL("image/png")`
  (`preserveDrawingBuffer` hanya aktif di dev), lalu konversi ke webp 1200×1200.

## Konten — aturan keras
- Semua teks & data di `src/content/*` dan `src/config/site.ts`, bukan di komponen.
- **Jangan mengarang** angka, testimoni, jumlah pengguna, atau hasil bisnis. Data belum ada →
  `TODO(syahroni): ...` dan jangan ditampilkan.
- ERP-GO POS: repo privat milik klien. **Jangan** tampilkan link repo, nama klien/brand, IP, email,
  nomor invoice, atau potongan kode. Arsitektur & tantangan saja.
- Syahdu: link live saja, tanpa link repo, tanpa data pasangan/tamu sungguhan.
- HITA: studi kasus di situs HITA (mis. Bank Indonesia) adalah klien HITA, **bukan** klien Syahroni.
- Bahasa utama Indonesia. Bahasa Inggris nanti = berkas konten paralel, tanpa mengubah komponen.

## Performa
- Analisis bundle: `ANALYZE=true pnpm exec next build --webpack` → `.next/analyze/client.html`.
- Di layar sentuh yang terunduh hanya runtime Next, React, Motion (LazyMotion), dan kode app (±194 KB gz).
  three/R3F/drei, GSAP, dan Lenis tidak terunduh.
- Lighthouse lokal (mesin dev, angka bergantung beban mesin): desktop ±98, mobile ±67 (simulasi).
  Angka acuan sebenarnya: PageSpeed Insights pada URL preview Vercel.

## Kerja
- Sebelum selesai: `pnpm build`, `pnpm exec tsc --noEmit`, `pnpm lint` harus bersih.
- Jangan push ke `main` atau deploy production tanpa izin pemilik.
