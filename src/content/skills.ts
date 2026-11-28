// Keahlian — hanya alat yang memang dipakai di proyek/pengalaman di situs ini.
// Tanpa persentase atau bar.

export const skillGroups = [
  {
    name: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Astro", "SolidJS", "Vue", "GSAP", "Motion"],
  },
  {
    name: "Backend & ERP",
    items: ["Python", "Frappe", "ERPNext", "Cloudflare Workers", "D1 / SQLite", "Sanity CMS"],
  },
  {
    name: "Mobile",
    items: ["Flutter", "Dart"],
  },
  {
    name: "Infra & Tools",
    items: ["Docker", "Git", "Vercel", "Netlify", "Vitest", "Playwright", "Leaflet", "Chart.js"],
  },
] as const;
