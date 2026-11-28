# Prompt Claude Code — Rombak Total Portofolio

> Cara pakai: buka terminal di folder `WEB PORTOFOLIO`, jalankan `claude`, lalu tempel semua isi di bawah garis ini.
> Sebelum itu, pasang skill dan MCP sekali saja (lihat bagian "Persiapan" di paling bawah).

---

Saya mau **merombak total** website portofolio saya (sekarang live di https://syahr.vercel.app/). Desain, struktur, dan isinya diganti semua. Repo dan koneksi Vercel tetap dipakai.

## 0. Cara kerja (wajib diikuti)

1. **Mulai dengan Plan Mode.** Baca dulu repo ini, termasuk `src/config/site.ts`, `PORTFOLIO_REBUILD_BRIEF.md`, dan folder `portfolio-redesign-with-3d/`. Lalu buat rencana tertulis dan tunggu persetujuan saya sebelum mengubah kode.
2. Kerjakan di **branch baru** `redesign/kabut-sage`. Jangan push ke `main` dan jangan deploy production tanpa izin saya.
3. **Jangan hapus** file apa pun sebelum saya setuju. Dokumen perencanaan lama (VISION, PRODUCTION_BIBLE, RUNTIME_V2, dan lain-lain) pindahkan ke `docs/archive/`.
4. Jalankan `pnpm install` dulu. Saat ini build gagal karena paket `three` belum ter-install.
5. Kerjakan bertahap: fondasi → hero 3D → section lain → konten → polish → audit. Di akhir tiap tahap, jalankan `pnpm build` dan typecheck, lalu laporkan hasilnya ke saya.
6. Pakai skill `frontend-design` untuk keputusan visual. Pakai MCP Motion dan skill GSAP supaya API yang dipakai versi terbaru.

## 1. Tech stack

- **Next.js 16 (App Router) + React 19 + TypeScript strict + Tailwind CSS 4.** Ini sudah ada, pertahankan.
- **Motion** (`motion`, import dari `motion/react`) untuk animasi UI: muncul, hover, transisi, layout. Jangan pakai paket lama `framer-motion`.
- **GSAP + ScrollTrigger + SplitText** untuk koreografi scroll: teks pecah per huruf/kata, section yang menempel (pin), parallax. Muat dengan `import()` dinamis, khusus desktop.
- **Lenis** (`lenis/react`) untuk smooth scroll, disinkronkan dengan GSAP ticker.
- **React Three Fiber + @react-three/drei** untuk 3D. Ganti Three.js mentah yang ada sekarang. Scene dimuat lazy (`next/dynamic`, `ssr: false`), dengan poster/fallback statis.
- Pembagian tugas: Motion untuk UI, GSAP untuk scroll. **Jangan dua library menganimasikan elemen yang sama.**
- Komponen boleh diambil dari 21st.dev, Aceternity UI, atau Magic UI, tapi **sesuaikan ulang dengan tema di bawah**. Jangan tempel apa adanya.

## 2. Tema visual: "Kabut Sage" (calm, soft, semi terang)

Tinggalkan tema luar angkasa gelap yang lama. Suasana baru: **pagi berkabut di taman yang tenang**, dengan hijau sage, krem kabut, dan cahaya lembut. Terasa tenang, lapang, rapi, dan premium. Bukan neon, bukan gelap pekat, bukan ramai.

**Palet (design tokens di `@theme` Tailwind):**
| Token | Hex | Dipakai untuk |
|---|---|---|
| `--mist-50` (latar utama) | `#F1F0EA` | background halaman |
| `--mist-0` (permukaan) | `#F8F8F4` | kartu, panel |
| `--sage-200` | `#B8C9B8` | objek 3D, aksen lembut, garis timeline |
| `--sage-100` | `#E3E8DF` | latar chip, hover halus, section selang-seling |
| `--sage-600` | `#4F6B5C` | tombol utama, link, aksen kuat |
| `--ink` | `#26332C` | teks utama |
| `--ink-soft` | `#5E6B62` | teks pendukung |

- Kontras teks minimal WCAG AA (4.5:1). Teks di atas `--sage-600` pakai `--mist-0`. Teks di atas `--sage-200` dan `--sage-100` pakai `--ink`.
- Mode gelap opsional: "hutan malam" dengan latar hijau sangat tua `#18211C`, teks `#E8EDE6`, dan aksen sage yang sama. Bukan hitam pekat.
- Boleh ada gradasi kabut yang sangat halus (atas `#F8F8F4` → bawah `#E9ECE3`) dan tekstur grain tipis (opacity ≤ 4%). Tidak boleh ada glow neon, gradasi ungu, atau latar hitam.
- Sudut membulat lembut (16–24px) dan bayangan sangat tipis kehijauan. Hindari border tebal.

**Tipografi:** `Plus Jakarta Sans` (font asal Indonesia) untuk semua teks. Judul hero besar dengan berat 300–500 dan tracking rapat. Body 16–18px, line-height lega. Label kecil pakai sentence case, jangan huruf kapital semua.

**3D (hero):** satu objek utama berupa **batu kaca buram** (bentuk pebble/blob organik) berwarna sage, dibuat dengan `MeshTransmissionMaterial` dari drei (roughness tinggi, transmisi lembut, sedikit distorsi). Di sekitarnya ada 2–3 batu kecil matte (sage-100 dan krem) dan partikel kabut/serbuk sari yang melayang sangat pelan. Pencahayaan pagi berkabut: `Environment` preset lembut + satu directional hangat, dengan `ContactShadows` lembut di bawah objek. Objek bernapas pelan (skala ±2%), miring sedikit mengikuti mouse, dan berputar pelan mengikuti scroll. **Hanya satu scene 3D utama.** Section lain cukup aksen ringan (CSS/SVG), bukan WebGL.
- `MeshTransmissionMaterial` cukup berat. Di HP atau GPU lemah, otomatis turunkan ke `MeshPhysicalMaterial` biasa (tanpa transmission), lalu ke gambar statis kalau WebGL tidak tersedia. Pakai `PerformanceMonitor` dari drei untuk menurunkan kualitas otomatis.

**Gerak:** pelan, halus, seperti kabut yang bergeser. Durasi 0.6–1.2 detik, easing lembut (expo/quart out), tanpa efek memantul. Teks hero muncul per kata dengan blur → tajam. Kartu proyek naik pelan saat di-scroll. Kursor custom lembut (lingkaran sage-200 transparan) khusus desktop.

## 3. Struktur halaman (satu halaman panjang, 6 bab)

Judul bab pakai bahasa yang tenang dan langsung. Nama dalam kurung hanya label kecil, jangan dipaksakan:

1. **Hero — "Pagi"**: nama, peran ("Software Engineer · Fullstack Developer"), lokasi Malang, badge "Terbuka untuk peluang", dua tombol (Lihat karya / Hubungi saya), dan batu kaca 3D.
2. **Tentang — "Akar"**: 2–3 paragraf singkat. Mahasiswa Informatika UIN Maulana Malik Ibrahim Malang yang sudah mengerjakan sistem nyata untuk bisnis nyata, mulai dari ERP dan POS sampai website klien. Fokus: membangun sistem yang benar-benar dipakai orang.
3. **Perjalanan (pengalaman) — "Jejak"**: timeline vertikal yang garisnya (sage-200) terisi saat di-scroll (GSAP).
4. **Karya pilihan — "Karya"**: tiga proyek unggulan dalam format studi kasus (masalah → peran saya → solusi teknis → hasil), masing-masing dengan halaman detail `/work/[slug]`.
5. **Keahlian — "Alat"**: dikelompokkan (Frontend, Backend & ERP, Mobile, Infra & Tools). Tampilkan sebagai chip atau marquee pelan. **Tanpa** persentase atau bar skill.
6. **Kontak — "Sapa"**: ajakan singkat, email sebagai kontak utama, plus tautan GitHub, LinkedIn, dan Instagram dari `src/config/site.ts`.

Navbar transparan saat di puncak halaman, lalu muncul dengan latar blur saat di-scroll ke atas. Footer sederhana.

## 4. Konten

Semua data taruh di file terstruktur (`src/content/experience.ts`, `src/content/projects.ts`), jangan ditulis langsung di komponen.

### Pengalaman (dari LinkedIn)
- **Software Engineer — ERP-GO** · Purnawaktu · Jun 2026 – sekarang · Kota Malang (hybrid). Keahlian: manajemen proyek, deployment aplikasi.
- **Web Developer — Bimbel DND** · Purnawaktu · Jul 2026 – Sep 2026 · Kota Malang (on-site). Mengerjakan web untuk Bimbel CPNS by Dosendeso dan Dosen Trader. Keahlian: web development, prompt engineering.
- **Pengembang Web — Lumero Malang** · Magang (remote) · Des 2024 – Des 2025. Mengembangkan dan memelihara website resmi `lumero.id` dan sistem membership `member.lumero.id` (SolidJS): UI responsif, alur autentikasi, dashboard, optimasi performa dan keamanan.

### Tiga proyek unggulan (dipilih dari GitHub berdasarkan skala dan tingkat kesulitan)

**1. ERP-GO POS — Sistem kasir di atas ERPNext** *(proyek paling berat)*
- Masalah: bisnis F&B butuh kasir yang cepat dan sesuai alur kerjanya, tapi tetap memakai ERPNext sebagai pusat stok, akuntansi, dan invoice.
- Yang saya bangun:
  - Stack ERPNext v15 + POS Awesome di Docker (layered image frappe_docker), lengkap dengan perbaikan bug line-ending dan custom field POS Profile yang hilang (app `posa_fixup`, idempoten).
  - App Frappe `keepup_modifier`: fitur modifier menu (ukuran → varian, add-on berbayar → baris invoice terpisah, pilihan gratis → catatan) yang semua aturannya dihitung di backend, **tanpa mengedit inti ERPNext/POS Awesome**.
  - App `erpgo_pos`: lapisan POS mandiri yang dibangun berdampingan dengan POS Awesome dan diuji identik lewat diff harness nol-toleransi sebelum dipakai.
  - Aplikasi kasir Flutter (Android): daftar item → keranjang → bayar tunai → invoice POS tercatat di ERPNext lewat API, dan stok otomatis berkurang.
- Stack: Python, Frappe/ERPNext, Vue (patch POS Awesome), Flutter/Dart, Docker.
- ⚠️ Repo **private** dan proyek milik klien: **jangan** tampilkan link repo, nama klien atau brand produk, IP, email, nomor invoice, maupun potongan kode. Ceritakan arsitektur dan tantangannya saja. Diagram arsitektur sederhana (SVG) sangat dianjurkan.

**2. Syahdu — Platform undangan pernikahan digital** *(produk sendiri, live)*
- Live: https://undangan.syahdu.workers.dev
- Multi-tenant: 1 undangan = 1 file JSON + 1 folder foto. Ada 3 tema (Sakinah, Minimalis, Nusantara), nama tamu personal, RSVP dan ucapan, amplop digital, serta panel pengantin dengan kunci admin.
- Stack: Astro (prerender statis), Cloudflare Workers (aset + API), D1 (SQLite), Vitest, Playwright (e2e di ukuran HP 390×844 dan 360×640). Deploy otomatis tiap push. Infrastruktur 100% gratis.
- ⚠️ Repo private: tampilkan link live, **jangan** link repo dan jangan tampilkan data pasangan atau tamu sungguhan.

**3. HITA Creative Agency — Website agensi kreatif** *(proyek klien)*
- Live: https://hitacreativeagency.com
- Next.js 16 (App Router), TypeScript strict, Tailwind 4, Sanity CMS (Studio ter-embed di `/studio`), dwibahasa ID/EN, GSAP + ScrollTrigger khusus desktop, Motion untuk komponen, hosting Netlify.
- Animasi berat hanya dimuat di perangkat dengan mouse; di layar sentuh GSAP tidak diunduh sama sekali. Ada fallback konten saat CMS kosong, dan pipeline media otomatis (GIF 2,2 MB → video hero 138 KB).
- Lighthouse build produksi: desktop 99 / 100 / 100 / 100, mobile 93 / 100 / 100 / 100.
- ⚠️ Studi kasus di situs itu (mis. Bank Indonesia) adalah klien HITA, **bukan klien saya**. Jangan ditulis seolah-olah klien saya.

**Proyek tambahan (kartu kecil, tanpa halaman detail):**
- *Monitor Sinyal Kering Madura*: sistem pendukung keputusan pemasaran berbasis data iklim dan geospasial (Vite, Leaflet, Chart.js).
- *Lumero*: website resmi dan sistem membership (lihat Pengalaman).

### Aturan konten
- **Jangan mengarang** angka, testimoni, jumlah pengguna, atau hasil bisnis. Kalau datanya belum ada, beri penanda `TODO(syahroni): ...` lalu kumpulkan daftar TODO di laporan akhir.
- Gambar/screenshot proyek: siapkan slot `public/work/<slug>/cover.webp` dengan placeholder bertema yang rapi. Saya isi sendiri nanti.
- Bahasa: Indonesia sebagai utama. Siapkan struktur supaya Inggris bisa ditambah nanti (tidak wajib sekarang).

## 5. Performa, aksesibilitas, SEO (wajib)

- Target Lighthouse mobile: Performance ≥ 90, A11y/SEO/Best Practices 100. LCP < 2.5 detik, CLS < 0.1.
- 3D: `dpr={[1, 2]}`, `frameloop` berhenti saat hero tidak terlihat, poligon secukupnya, dan **tanpa** texture besar. Di HP kelas bawah atau saat WebGL tidak tersedia, tampilkan gambar statis batu kaca (render dari scene yang sama).
- `prefers-reduced-motion`: matikan Lenis, animasi scroll, dan rotasi 3D otomatis; konten tetap terlihat penuh.
- Navigasi keyboard lengkap, fokus terlihat, alt text, satu `h1`.
- Tambahkan `app/robots.ts`, `app/sitemap.ts`, metadata per halaman, dan OG image dinamis (`opengraph-image.tsx`) bertema Kabut Sage (latar krem kabut, nama, peran, dan bentuk batu sage).
- `NEXT_PUBLIC_SITE_URL` dibaca dari env (saya isi di Vercel).

## 6. Bersih-bersih

- Hapus kode dan komponen lama yang tidak terpakai lagi (setelah saya setujui di rencana).
- Tulis ulang `README.md` sesuai stack dan struktur baru.
- Perbarui `CLAUDE.md` berisi aturan proyek: tema, token warna, pembagian Motion/GSAP, dan larangan mengarang konten.

## 7. Laporan akhir

Setelah selesai, berikan:
1. Ringkasan perubahan dan struktur folder baru.
2. Hasil `pnpm build`, typecheck, lint, dan Lighthouse (desktop + mobile).
3. Daftar semua `TODO(syahroni)` yang harus saya isi.
4. Cara preview di Vercel (preview deployment dari branch), **tanpa** deploy ke production.

---

## Persiapan (jalankan sekali di Claude Code sebelum menempel prompt)

```
/plugin marketplace add anthropics/claude-code
/plugin install frontend-design@claude-code-plugins
```

Opsional (referensi gaya tambahan):
```
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill
```

MCP dokumentasi Motion (di terminal, bukan di dalam Claude Code):
```
claude mcp add --transport http motion https://mcp.motion.dev
```

Skill resmi GSAP (di terminal):
```
npx skills add greensock/gsap-skills
```
