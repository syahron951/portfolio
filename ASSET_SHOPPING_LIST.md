# Daftar belanja aset (unduh manual)

Beberapa sumber tidak bisa diunduh otomatis (perlu klik/login). Unduh file berikut ke folder yang
disebutkan, lalu jalankan:

```bash
pnpm assets          # = node scripts/build-assets.mjs
```

Pipeline melewati aset yang belum ada (dengan peringatan), jadi boleh diunduh bertahap.
Semua folder `assets-src/` di-ignore git — hanya hasil optimasi di `public/` yang di-commit.

| # | Aset | Link persis | Simpan sebagai | Lisensi |
|---|---|---|---|---|
| 1 | Quaternius — Stylized Nature MegaKit **[Standard]** (gratis, "name your price" → isi 0 / *No thanks, just take me to the downloads*) | https://quaternius.itch.io/stylized-nature-megakit | Ekstrak seluruh zip ke `assets-src/models/megakit/` (biarkan struktur foldernya) | CC0 |
| 2 | Video Pexels — *Misty forest with sunlight filtering through trees* (pilih kualitas **Full HD 1920×1080**) | https://www.pexels.com/video/misty-forest-with-sunlight-filtering-through-trees-30762707/ | `assets-src/video/fog.mp4` | Pexels License |
| 3 | Video Pexels — *Close-up of dew on green leaf* (pilih **Full HD**) | https://www.pexels.com/video/close-up-of-dew-on-green-leaf-37602586/ | `assets-src/video/dew.mp4` | Pexels License |
| 4 | Lottie — *Falling Leaf* (Ryan Roehl) → tombol Download → **Lottie JSON** | https://lottiefiles.com/free-animation/falling-leaf-qnGJWYxJIz | `assets-src/lottie/leaf.json` | Lottie Simple License |
| 5 | Lottie — *Butterfly flapping wings* (Tarryn Myburgh) → **Lottie JSON** | https://lottiefiles.com/free-animation/butterfly-flapping-wings-t1KCJS5Zu2 | `assets-src/lottie/butterfly.json` | Lottie Simple License |
| 6 | Lottie — *Birds* (Orhan Deniz) → **Lottie JSON** | https://lottiefiles.com/free-animation/birds-Nfh3e0Kcku | `assets-src/lottie/birds.json` | Lottie Simple License |
| 7 | Lottie — ikon "terkirim" (pilih satu: checkmark / paper plane, gaya garis tipis) | https://lottiefiles.com/free-animations/paper-plane | `assets-src/lottie/sent.json` | Lottie Simple License |
| 8 | Lottie — 4 ikon keahlian (gaya garis tipis, satu warna) | https://lottiefiles.com/free-animations/code · https://lottiefiles.com/free-animations/server · https://lottiefiles.com/free-animations/smartphone · https://lottiefiles.com/free-animations/tools | `assets-src/lottie/skill-frontend.json`, `skill-backend.json`, `skill-mobile.json`, `skill-tools.json` | Lottie Simple License |

Catatan:
- File `.lottie` juga diterima (pipeline mengekstraknya ke JSON). Pipeline me-recolor semua Lottie ke palet sage.
- Setelah mengunduh Lottie, isi nama pembuat & link-nya di `src/content/credits.ts` bila berbeda dari yang tertulis.
- Video: pilih resolusi Full HD; file 4K juga diterima (lebih lama di-encode).

## Sudah otomatis (tidak perlu diunduh)
- HDRI **Kloppenheim 04** (Greg Zaal, Poly Haven, CC0) — `assets-src/hdri/kloppenheim_04_1k.hdr`
- Video orbit pulau untuk HP, poster, dan OG image — dirender dari scene sendiri (`pnpm render:island`).

## Opsional — milikmu sendiri
- Rekaman layar 6–8 detik tiap proyek untuk preview hover di bab Karya:
  `assets-src/video/preview-erp-go-pos.mp4`, `preview-syahdu.mp4`, `preview-hita-creative-agency.mp4`
  (ERP-GO POS: **jangan** tampilkan nama klien, data, atau URL internal).
