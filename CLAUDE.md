# Aturan proyek — Portofolio "Kabut Sage"

Brief lengkap: `docs/BRIEF_KABUT_SAGE.md`. Baca sebelum mengubah desain.

## Tema & token
- Suasana: pagi berkabut di taman yang tenang. Tenang, lapang, rapi, premium.
  **Dilarang:** neon, glow, gradasi ungu, latar hitam, border tebal, efek memantul.
- Semua warna ada di `src/app/globals.css` (`@theme`). Komponen memakai token **semantik**:
  `bg`, `surface`, `tint`, `line`, `text`, `text-soft`, `accent`, `accent-soft`, `on-accent`.
  Jangan menulis hex di komponen (pengecualian: scene 3D dan OG image, yang tidak bisa membaca CSS var).
- Palet: mist-0 `#F8F8F4`, mist-50 `#F1F0EA`, sage-100 `#E3E8DF`, sage-200 `#B8C9B8`,
  sage-600 `#4F6B5C`, ink `#26332C`, ink-soft `#5E6B62`. Gelap: `#18211C` / `#E8EDE6`.
- Kontras (AA, sudah dihitung): **`text-soft` tidak boleh di atas `tint` penuh (sage-100, 4.49:1)**;
  pakai `text`. Section `tint` memakai `bg-tint/50` (aman).
- Font: Plus Jakarta Sans saja. Judul berat 300–500, tracking rapat. Label dalam sentence case, bukan kapital semua.
- Radius 16px (`--radius-soft`) / 24px (`--radius-plate`). Bayangan: `shadow-mist`.

## Pembagian animasi (satu elemen = satu library)
| Apa | Library |
|---|---|
| Navbar, tombol (hover/tap), kursor, menu HP, kartu naik (`<Rise>`), tombol salin email | Motion (`motion/react`) |
| Judul bab (SplitText, scrub), garis timeline Jejak, efek scroll lain | GSAP via `useScrollScene()` dari `MotionRoot` |
| Intro kata di hero (blur → tajam) | CSS `.word-in` (terlihat sejak paint pertama, aman untuk LCP) |
| Gerak batu 3D (napas, mouse, scroll) | `useFrame` di R3F |

- Motion lewat `<LazyMotion strict>` (di `MotionRoot`): komponen **wajib** pakai `m.*`, bukan `motion.*`.
- Lenis **hanya** di desktop (scroll sentuh tetap native).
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

## Performa (Lighthouse lokal, build produksi)
- Desktop ±99 / 100 / 100 / 100. Mobile (simulasi localhost) ±75: LCP tersimulasi ±5 s walau LCP
  teramati ±0,5 s. Ukur ulang di preview Vercel (PageSpeed Insights) sebelum mengoptimasi lebih jauh.

## Kerja
- Sebelum selesai: `pnpm build`, `pnpm exec tsc --noEmit`, `pnpm lint` harus bersih.
- Jangan push ke `main` atau deploy production tanpa izin pemilik.
