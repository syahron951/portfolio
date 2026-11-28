# Aturan proyek — Portofolio "Taman Kabut" (2.5D)

Brief: `docs/BRIEF_KABUT_SAGE.md` (palet & konten) + konsep pulau taman berkabut sebagai gambar HD
berlapis (parallax). Baca sebelum mengubah desain.

## Tema & token
- Suasana: pagi berkabut di taman yang tenang. Tenang, lapang, rapi, premium.
  **Dilarang:** neon, glow, gradasi ungu, latar hitam, border tebal, efek memantul.
- Semua warna ada di `src/app/globals.css` (`@theme`). Komponen memakai token **semantik**:
  `bg`, `surface`, `tint`, `line`, `text`, `text-soft`, `accent`, `accent-soft`, `on-accent`.
  Jangan menulis hex di komponen (pengecualian: studio 3D dan OG image, yang tidak bisa membaca CSS var).
- **Terang = default.** Mode gelap hanya lewat tombol tema di navbar (`html.dark`, disimpan di
  localStorage, dipasang sebelum paint oleh skrip di `layout.tsx`). **Jangan** ikut `prefers-color-scheme`.
  Pakai varian `dark:` Tailwind (sudah dipetakan ke `.dark`).
- Palet: mist-0 `#F8F8F4`, mist-50 `#F1F0EA`, sage-100 `#E3E8DF`, sage-200 `#B8C9B8`,
  sage-600 `#4F6B5C`, ink `#26332C`, ink-soft `#5E6B62`. Gelap: `#18211C` / `#E8EDE6`.
- Kontras (AA, sudah dihitung): **`text-soft` tidak boleh di atas `tint` penuh (sage-100, 4.49:1)**;
  pakai `text`. Panel bab di depan panggung: `bg-panel` / `bg-panel-solid` (rgba padat, AA).
- Font: Plus Jakarta Sans saja. Judul berat 300–500, tracking rapat. Label dalam sentence case, bukan kapital semua.
- Radius 16px (`--radius-soft`) / 24px (`--radius-plate`). Bayangan: `shadow-mist`.

## Server vs client
- Bab & halaman = Server Component. Client hanya bagian interaktif kecil: `SplitHeading`,
  `TimelineScene`, `CopyEmail`, `IslandFrames`, `StageMotion`, `Navbar`, `ThemeToggle`, `Button`, `Rise`, `Cursor`.
- Jangan menambah `"use client"` di bab/section; pisahkan bagian interaktifnya ke komponen kecil.

## Pembagian animasi (satu elemen = satu library)
| Apa | Library |
|---|---|
| Navbar, tombol (hover/tap), kursor, menu HP, kartu naik (`<Rise>`), tombol salin email | Motion (`motion/react`) |
| Judul bab (SplitText, scrub), garis timeline Jejak, efek scroll lain | GSAP via `useScrollScene()` dari `MotionRoot` |
| Intro kata di hero (blur → tajam; tanpa blur di layar sentuh) | CSS `.word-in` (terlihat sejak paint pertama) |
| Parallax lapisan panggung saat scroll | GSAP scrub di desktop (`StageMotion`) / CSS `animation-timeline` di layar sentuh |
| Parallax mouse panggung | CSS var `--mx/--my` ditulis satu rAF (tanpa state React) |
| Kabut bergeser, pulau mengambang, rumput bergoyang | CSS keyframes (`.amb-*`) |
| Pergantian pulau antar-bab | CSS transition opacity/scale lewat `data-active` |

- Motion lewat `<LazyMotion strict>` (di `MotionRoot`): komponen **wajib** pakai `m.*`, bukan `motion.*`.
- **Tanpa Lenis** (scroll native). **Tanpa `backdrop-filter`** (blur di atas lapisan bergerak = lag).
- Gerak **hanya** `transform` & `opacity`. Jangan animasikan `filter`, `left/top`, ukuran, atau warna tiap frame.
- Jangan ada `setState` di handler `pointermove`/scroll; tulis style/CSS var langsung (rAF).
- Maks. 1 video berputar (`VideoLoop`), maks. 3 Lottie aktif (`LottiePlayer`), hanya saat terlihat.
- GSAP **hanya** dimuat di desktop (`(pointer: fine) and (min-width: 1024px)`) dan bila motion diizinkan.
  Semua efek GSAP harus aman bila tidak jalan: konten terlihat penuh secara default.
- `prefers-reduced-motion`: GSAP tidak dimuat, kursor mati, lapisan panggung diam, pergantian bab hanya crossfade.
- Jangan pernah membungkus elemen yang dianimasikan GSAP dengan `<Rise>` atau `motion.*`.
- Easing lembut: `[0.16, 1, 0.3, 1]` / `var(--ease-mist)`. Durasi 0.6–1.2 detik.

## Panggung 2.5D & studio offline
- **Tidak ada canvas WebGL di halaman.** Latar = `src/components/stage/Stage.tsx`: langit (CSS), kabut jauh,
  pulau per bab (`public/stage/<tema>/island-<k>-<2560|1280>.<avif|webp>`), kabut dekat, rumput depan.
- Gambar dibuat **offline** dari scene 3D (`src/components/island/*`) lewat `pnpm render:layers`
  (`scripts/render-layers.mjs`, playwright-core + Chrome terpasang). Route `/studio` hanya ada saat `STUDIO=1`
  (`pageExtensions`), jadi three/R3F/drei (devDependencies) **tidak pernah** masuk bundle produksi.
- Anggaran per lapisan: ≤ 120 KB (2560) / ≤ 60 KB (1280). Skrip menurunkan kualitas otomatis.
- Model Quaternius: taruh `island.glb` di `public/island/` (lewat `pnpm assets`), lalu `pnpm render:layers`.
- Gambar pulau bab dipasang hanya saat bab didekati (`IslandFrames`) — elemen fixed tidak boleh memuat semua di awal.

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
- Ukur FPS/frame dengan rekaman 10 dtk mouse + scroll di build produksi (bukan dev), juga dengan CPU 4×.
- Lighthouse lokal (build produksi, 2.5D): mobile ±92 / 100 / 100 / 100, desktop ±99 / 100 / 100 / 100.
  Transfer awal ±363 KB HP / ±496 KB desktop. JS beranda ±202 KB (HP) / ±251 KB (desktop).
- **Favicon**: pakai `src/app/icon.svg` (kecil). `favicon.ico` lama 444 KB pernah jadi separuh transfer.
- Angka acuan sebenarnya: PageSpeed Insights pada URL preview Vercel.

## Kerja
- Sebelum selesai: `pnpm build`, `pnpm exec tsc --noEmit`, `pnpm lint` harus bersih.
- Jangan push ke `main` atau deploy production tanpa izin pemilik.
