// Karya — tiga proyek, dijelaskan secara umum.
// ATURAN: tanpa nama produk/brand/klien, tanpa link repo, tanpa link situs klien,
// tanpa angka/hasil yang tidak bisa dibuktikan.

export type Project = {
  slug: string;
  title: string;
  /** satu frasa di baris beranda */
  phrase: string;
  problem: string;
  solution: string;
  stack: string[];
  /** gambar hover di beranda & gambar besar di halaman proyek (render hutan, generik) */
  image: { src: string; alt: string };
  diagram?: boolean;
};

export const projects: Project[] = [
  {
    slug: "sistem-kasir",
    title: "Sistem kasir & ERP",
    phrase: "untuk bisnis F&B",
    problem: "Bisnis F&B butuh kasir yang cepat, tapi stok dan pembukuan tetap harus rapi di satu tempat.",
    solution: "Aplikasi kasir Android yang tersambung ke ERP lewat API, dengan aturan menu dihitung di server.",
    stack: ["Python", "Flutter", "Docker", "REST API"],
    image: { src: "/forest/renders/stump-34", alt: "Tunggul pohon di hutan pagi" },
    diagram: true,
  },
  {
    slug: "undangan-digital",
    title: "Platform undangan digital",
    phrase: "multi-tenant, serverless",
    problem: "Undangan pernikahan harus terasa personal untuk tiap tamu, tapi tetap murah dijalankan.",
    solution: "Satu undangan adalah satu berkas data, dirender statis dan dilayani dari edge tanpa server.",
    stack: ["Astro", "Edge workers", "SQLite", "Playwright"],
    image: { src: "/forest/renders/rings-macro", alt: "Lingkar tahun pada potongan kayu" },
  },
  {
    slug: "website-agensi",
    title: "Website agensi kreatif",
    phrase: "CMS, dwibahasa",
    problem: "Agensi kreatif butuh situs yang hidup, tapi tetap cepat di HP dan mudah diperbarui sendiri.",
    solution: "Konten dari CMS headless dalam dua bahasa; animasi berat hanya dimuat di perangkat dengan mouse.",
    stack: ["Next.js", "TypeScript", "Headless CMS", "GSAP"],
    image: { src: "/forest/renders/stump-amber", alt: "Tunggul pohon dalam cahaya amber malam" },
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
