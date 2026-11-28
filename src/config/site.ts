// Identitas situs — satu sumber. Beranda tidak menampilkan nama lengkap (hanya monogram "S.").
// ATURAN: jangan sebut nama produk, brand, atau klien mana pun di situs ini.

export const site = {
  name: "M. Abdullah Syahroni",
  shortName: "Syahroni",
  monogram: "S.",
  roles: ["Software engineer", "Fullstack developer"] as const,
  description: "Software engineer di Malang. Membangun sistem yang dipakai setiap hari: kasir, ERP, dan web.",
  location: "Malang",
  email: "m.abdullahsyahroni@gmail.com",
  socials: {
    github: "https://github.com/syahron951",
    linkedin: "https://www.linkedin.com/in/syahronii/",
  },
} as const;

/** Origin absolut. Set NEXT_PUBLIC_SITE_URL di Vercel; fallback ke domain produksi Vercel, lalu localhost. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
