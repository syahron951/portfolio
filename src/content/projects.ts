// Proyek — studi kasus (masalah → peran → solusi → hasil).
// ATURAN KONTEN:
// - Jangan mengarang angka, pengguna, testimoni, atau hasil bisnis.
// - ERP-GO POS: repo privat milik klien. JANGAN tampilkan link repo, nama klien/brand,
//   IP, email, nomor invoice, atau potongan kode. Arsitektur & tantangan saja.
// - Syahdu: link live saja; jangan link repo; jangan data pasangan/tamu sungguhan.
// - HITA: studi kasus di situs HITA (mis. Bank Indonesia) adalah klien HITA, BUKAN klien Syahroni.

export type CaseStudy = {
  slug: string;
  title: string;
  tagline: string;
  kind: string;
  summary: string;
  problem: string;
  role: string;
  solution: { title: string; body: string }[];
  challenges?: { title: string; body: string }[];
  results: string[];
  stack: string[];
  live?: { href: string; label: string };
  note?: string;
  cover: { src: string; alt: string };
  diagram?: "erp-go-pos";
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "erp-go-pos",
    title: "ERP-GO POS",
    tagline: "Sistem kasir di atas ERPNext",
    kind: "Proyek klien · repo privat",
    summary:
      "Kasir yang cepat dan sesuai alur kerja bisnis F&B, sementara ERPNext tetap menjadi pusat stok, akuntansi, dan invoice.",
    problem:
      "Bisnis F&B butuh kasir yang cepat dan mengikuti cara mereka bekerja: ukuran menu, tambahan berbayar, catatan pesanan. Di saat yang sama, stok, akuntansi, dan invoice harus tetap tercatat rapi di ERPNext.",
    role: "Merancang dan membangun lapisan kasir dari ujung ke ujung: image Docker, app Frappe kustom, sampai aplikasi kasir Android.",
    solution: [
      {
        title: "Fondasi yang bisa diulang",
        body: "ERPNext v15 dan POS Awesome dijalankan di Docker dengan layered image frappe_docker. Bug line-ending dan custom field POS Profile yang hilang diperbaiki lewat app posa_fixup yang idempoten, jadi aman dijalankan berulang kali.",
      },
      {
        title: "Modifier menu tanpa menyentuh inti",
        body: "App Frappe keepup_modifier menambahkan modifier menu: ukuran menjadi varian, add-on berbayar menjadi baris invoice terpisah, dan pilihan gratis menjadi catatan. Semua aturannya dihitung di backend, tanpa mengedit inti ERPNext maupun POS Awesome.",
      },
      {
        title: "Lapisan POS yang diuji identik",
        body: "App erpgo_pos dibangun berdampingan dengan POS Awesome. Sebelum dipakai, keduanya dibandingkan lewat diff harness nol-toleransi: hasilnya harus identik.",
      },
      {
        title: "Kasir Android",
        body: "Aplikasi Flutter: daftar item → keranjang → bayar tunai → invoice POS tercatat di ERPNext lewat API, dan stok berkurang otomatis.",
      },
    ],
    challenges: [
      {
        title: "Tidak boleh mengedit inti",
        body: "Perubahan di inti ERPNext atau POS Awesome akan hilang saat update. Karena itu semua logika baru hidup di app terpisah dan dihitung di backend.",
      },
      {
        title: "Mengganti lapisan yang sedang dipakai",
        body: "Lapisan POS baru harus berperilaku persis sama dengan yang lama. Diff harness nol-toleransi menjadi pagar sebelum perpindahan.",
      },
    ],
    results: [
      "Invoice POS dari aplikasi Android tercatat di ERPNext, dan stok berkurang otomatis.",
      "Aturan modifier menu berjalan di backend tanpa satu pun perubahan pada inti ERPNext atau POS Awesome.",
      "Lapisan POS baru lolos pengujian diff nol-toleransi terhadap POS Awesome sebelum dipakai.",
      // TODO(syahroni): tambahkan dampak nyata bila ada datanya (mis. jumlah outlet/transaksi) — jangan dikira-kira.
    ],
    stack: ["Python", "Frappe", "ERPNext v15", "Vue (patch POS Awesome)", "Flutter", "Dart", "Docker"],
    note: "Repo privat milik klien. Yang ditampilkan di sini hanya arsitektur dan tantangannya.",
    cover: { src: "/work/erp-go-pos/cover.webp", alt: "Sampul proyek ERP-GO POS" },
    diagram: "erp-go-pos",
  },
  {
    slug: "syahdu",
    title: "Syahdu",
    tagline: "Platform undangan pernikahan digital",
    kind: "Produk sendiri · live",
    summary:
      "Undangan pernikahan digital multi-tenant dengan tiga tema, nama tamu personal, RSVP, dan amplop digital, berjalan di infrastruktur yang sepenuhnya gratis.",
    problem:
      "Undangan digital harus terasa personal untuk setiap tamu, mudah dikelola oleh pengantin, dan murah dijalankan, sementara banyak pasangan bisa memakai platform yang sama.",
    role: "Produk sendiri: merancang, membangun, menguji, dan menjalankannya.",
    solution: [
      {
        title: "Satu undangan, satu berkas",
        body: "Multi-tenant yang sederhana: satu undangan adalah satu berkas JSON ditambah satu folder foto. Halaman di-prerender statis dengan Astro.",
      },
      {
        title: "Tema dan tamu personal",
        body: "Tiga tema (Sakinah, Minimalis, Nusantara), nama tamu personal, RSVP dan ucapan, amplop digital, serta panel pengantin yang dilindungi kunci admin.",
      },
      {
        title: "Edge tanpa server",
        body: "Cloudflare Workers melayani aset sekaligus API, dengan D1 (SQLite) untuk RSVP dan ucapan. Deploy otomatis di setiap push.",
      },
      {
        title: "Diuji di layar HP",
        body: "Vitest untuk logika, Playwright untuk end-to-end di ukuran HP 390×844 dan 360×640.",
      },
    ],
    results: [
      "Live di undangan.syahdu.workers.dev.",
      "Infrastruktur 100% gratis.",
      "Deploy otomatis di setiap push, dengan e2e di dua ukuran HP.",
      // TODO(syahroni): jumlah undangan/pasangan yang sudah memakai Syahdu, bila ingin ditampilkan.
    ],
    stack: ["Astro", "Cloudflare Workers", "D1 (SQLite)", "Vitest", "Playwright"],
    live: { href: "https://undangan.syahdu.workers.dev", label: "Buka Syahdu" },
    cover: { src: "/work/syahdu/cover.webp", alt: "Sampul proyek Syahdu" },
  },
  {
    slug: "hita-creative-agency",
    title: "HITA Creative Agency",
    tagline: "Website agensi kreatif",
    kind: "Proyek klien · live",
    summary:
      "Website dwibahasa untuk agensi kreatif: kaya animasi di desktop, tetap ringan di HP, dan kontennya dikelola sendiri lewat Sanity.",
    problem:
      "Agensi kreatif butuh website yang terasa hidup dan berani, tapi tetap cepat dibuka dari HP dan mudah diperbarui tanpa developer.",
    role: "Developer tunggal: frontend, integrasi CMS, pipeline media, dan deploy.",
    solution: [
      {
        title: "Konten di tangan klien",
        body: "Next.js 16 (App Router) dengan Sanity CMS. Studio ter-embed di /studio, dwibahasa ID/EN, dan ada fallback konten saat CMS kosong.",
      },
      {
        title: "Animasi hanya di tempat yang tepat",
        body: "GSAP + ScrollTrigger dimuat hanya di perangkat dengan mouse. Di layar sentuh, GSAP tidak diunduh sama sekali. Motion dipakai untuk komponen.",
      },
      {
        title: "Pipeline media otomatis",
        body: "Aset berat dikonversi otomatis. Contohnya, GIF 2,2 MB menjadi video hero 138 KB.",
      },
    ],
    results: [
      "Lighthouse build produksi, desktop: 99 / 100 / 100 / 100.",
      "Lighthouse build produksi, mobile: 93 / 100 / 100 / 100.",
      "Hero turun dari GIF 2,2 MB ke video 138 KB.",
    ],
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS 4", "Sanity", "GSAP", "Motion", "Netlify"],
    live: { href: "https://hitacreativeagency.com", label: "Buka hitacreativeagency.com" },
    note: "Studi kasus yang tampil di situs HITA (misalnya Bank Indonesia) adalah klien HITA, bukan klien saya.",
    cover: { src: "/work/hita-creative-agency/cover.webp", alt: "Sampul proyek HITA Creative Agency" },
  },
];

export type SideProject = {
  title: string;
  summary: string;
  stack: string[];
  links?: { href: string; label: string }[];
};

export const sideProjects: SideProject[] = [
  {
    title: "Monitor Sinyal Kering Madura",
    summary: "Sistem pendukung keputusan pemasaran berbasis data iklim dan geospasial.",
    stack: ["Vite", "Leaflet", "Chart.js"],
    // TODO(syahroni): tambahkan link demo/repo bila boleh dipublikasikan.
  },
  {
    title: "Lumero",
    summary: "Website resmi dan sistem membership untuk Lumero Malang (lihat Perjalanan).",
    stack: ["SolidJS"],
    links: [
      { href: "https://lumero.id", label: "lumero.id" },
      { href: "https://member.lumero.id", label: "member.lumero.id" },
    ],
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((p) => p.slug === slug);
}
