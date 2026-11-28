// ─────────────────────────────────────────────────────────────────────────
// CANONICAL IDENTITY — single source of truth.
// Every component reads name / role / email / socials from here.
// ─────────────────────────────────────────────────────────────────────────

export const site = {
  /** Full canonical name. Use this for headings, metadata, copyright. */
  name: "M. Abdullah Syahroni",
  /** Compact form for tight UI (logo, mobile). */
  shortName: "Syahroni",

  roles: ["Software Engineer", "Fullstack Developer"] as const,
  description:
    "Software engineer dan fullstack developer di Malang. Membangun sistem yang benar-benar dipakai bisnis: ERP, kasir, dan website.",

  location: "Malang, Indonesia",
  email: "m.abdullahsyahroni@gmail.com",
  /** Status di badge hero. Set ke null untuk menyembunyikan. */
  availability: "Terbuka untuk peluang" as string | null,

  socials: {
    github: "https://github.com/syahron951",
    linkedin: "https://www.linkedin.com/in/syahronii/",
    instagram: "https://www.instagram.com/m.a_syahroni/",
  },
} as const;

/**
 * Absolute origin. Set NEXT_PUBLIC_SITE_URL in Vercel; falls back to Vercel's
 * production domain (auto-provided at build), then localhost in dev.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export type Site = typeof site;
