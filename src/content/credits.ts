// Atribusi semua aset & pustaka pihak ketiga yang tampil di situs. Ditampilkan di /credits.
// Tambahkan entri setiap kali aset baru dipakai. `used: false` = belum diunduh (tidak tampil).

import { hasPublic } from "@/lib/assets";

export type Credit = {
  name: string;
  author: string;
  url: string;
  license: string;
  licenseUrl?: string;
  usage: string;
  /** Berkas di public/ yang menandakan aset ini terpasang (kosong = selalu tampil). */
  file?: string;
};

const all: Credit[] = [
  {
    name: "Kloppenheim 04 (HDRI)",
    author: "Greg Zaal — Poly Haven",
    url: "https://polyhaven.com/a/kloppenheim_04",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    usage: "Pencahayaan lingkungan pulau 3D (diperkecil & di-host sendiri)",
    file: "island/env.hdr",
  },
  {
    name: "Stylized Nature MegaKit",
    author: "Quaternius",
    url: "https://quaternius.com/packs/stylizednaturemegakit.html",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    usage: "Pohon, semak, bunga, dan batu di pulau",
    file: "island/island.glb",
  },
  {
    name: "Misty forest with sunlight filtering through trees",
    author: "Pexels",
    url: "https://www.pexels.com/video/misty-forest-with-sunlight-filtering-through-trees-30762707/",
    license: "Pexels License",
    licenseUrl: "https://www.pexels.com/license/",
    usage: "Video transisi kabut (di-grade ke palet sage)",
    file: "video/fog.mp4",
  },
  {
    name: "Close-up of dew on green leaf",
    author: "Pexels",
    url: "https://www.pexels.com/video/close-up-of-dew-on-green-leaf-37602586/",
    license: "Pexels License",
    licenseUrl: "https://www.pexels.com/license/",
    usage: "Latar video bab Akar",
    file: "video/dew.mp4",
  },
  {
    name: "Falling Leaf",
    author: "Ryan Roehl — LottieFiles",
    url: "https://lottiefiles.com/free-animation/falling-leaf-qnGJWYxJIz",
    license: "Lottie Simple License",
    licenseUrl: "https://lottiefiles.com/page/license",
    usage: "Ilustrasi daun bergerak",
    file: "lottie/leaf.json",
  },
  {
    name: "Butterfly flapping wings",
    author: "Tarryn Myburgh — LottieFiles",
    url: "https://lottiefiles.com/free-animation/butterfly-flapping-wings-t1KCJS5Zu2",
    license: "Lottie Simple License",
    licenseUrl: "https://lottiefiles.com/page/license",
    usage: "Kupu-kupu di bab Sapa",
    file: "lottie/butterfly.json",
  },
  {
    name: "Birds",
    author: "Orhan Deniz — LottieFiles",
    url: "https://lottiefiles.com/free-animation/birds-Nfh3e0Kcku",
    license: "Lottie Simple License",
    licenseUrl: "https://lottiefiles.com/page/license",
    usage: "Burung di bab Sapa",
    file: "lottie/birds.json",
  },
  // TODO(syahroni): setelah memilih Lottie "terkirim" & ikon keahlian, isi pembuat & link aslinya.
  {
    name: "Ikon terkirim",
    author: "LottieFiles",
    url: "https://lottiefiles.com/free-animations/paper-plane",
    license: "Lottie Simple License",
    licenseUrl: "https://lottiefiles.com/page/license",
    usage: "Animasi tombol salin email",
    file: "lottie/sent.json",
  },
  {
    name: "Ikon keahlian (4)",
    author: "LottieFiles",
    url: "https://lottiefiles.com/free-animations/code",
    license: "Lottie Simple License",
    licenseUrl: "https://lottiefiles.com/page/license",
    usage: "Ikon bergerak bab Alat",
    file: "lottie/skill-frontend.json",
  },
  {
    name: "Paper Shaders (MeshGradient)",
    author: "Paper (Lost Coast Labs)",
    url: "https://shaders.paper.design",
    license: "Apache-2.0",
    licenseUrl: "https://github.com/paper-design/shaders/blob/main/LICENSE",
    usage: "Langit gradien yang mengalir",
  },
  {
    name: "lottie-web",
    author: "Airbnb",
    url: "https://github.com/airbnb/lottie-web",
    license: "MIT",
    usage: "Pemutar animasi Lottie",
  },
  {
    name: "React Three Fiber & drei",
    author: "Poimandres",
    url: "https://github.com/pmndrs/react-three-fiber",
    license: "MIT",
    usage: "Render pulau 3D",
  },
  {
    name: "three.js",
    author: "three.js authors",
    url: "https://threejs.org",
    license: "MIT",
    usage: "Mesin 3D",
  },
  {
    name: "GSAP (ScrollTrigger, SplitText)",
    author: "GreenSock / Webflow",
    url: "https://gsap.com",
    license: "GSAP Standard License (gratis, termasuk komersial)",
    licenseUrl: "https://gsap.com/standard-license/",
    usage: "Koreografi scroll & kamera",
  },
  {
    name: "Motion",
    author: "Motion Division",
    url: "https://motion.dev",
    license: "MIT",
    usage: "Animasi antarmuka",
  },
  {
    name: "Lenis",
    author: "darkroom.engineering",
    url: "https://github.com/darkroomengineering/lenis",
    license: "MIT",
    usage: "Smooth scroll (desktop)",
  },
  {
    name: "Tilted Card (pola)",
    author: "React Bits — David Haz",
    url: "https://reactbits.dev",
    license: "MIT + Commons Clause",
    usage: "Inspirasi efek kartu miring (ditulis ulang)",
  },
  {
    name: "Plus Jakarta Sans",
    author: "Tokotype",
    url: "https://fonts.google.com/specimen/Plus+Jakarta+Sans",
    license: "SIL Open Font License 1.1",
    usage: "Tipografi",
  },
];

/** Kredit untuk aset yang memang terpasang. */
export function activeCredits() {
  return all.filter((c) => !c.file || hasPublic(c.file));
}
