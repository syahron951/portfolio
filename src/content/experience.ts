// Pengalaman kerja — sumber: LinkedIn (diberikan pemilik). Urut terbaru dulu.
// Jangan menambah capaian yang tidak diberikan. Data belum ada → TODO(syahroni).

export type Experience = {
  role: string;
  org: string;
  type: string;
  start: string; // "2026-06"
  end: string | null; // null = sekarang
  place: string;
  summary?: string;
  skills: string[];
};

export const experience: Experience[] = [
  {
    role: "Software Engineer",
    org: "ERP-GO",
    type: "Purnawaktu",
    start: "2026-06",
    end: null,
    place: "Kota Malang · hybrid",
    // TODO(syahroni): tambahkan 1–2 kalimat tentang apa yang kamu kerjakan di ERP-GO.
    skills: ["Manajemen proyek", "Deployment aplikasi"],
  },
  {
    role: "Web Developer",
    org: "Bimbel DND",
    type: "Purnawaktu",
    start: "2026-07",
    end: "2026-09",
    place: "Kota Malang · on-site",
    summary: "Mengerjakan website untuk Bimbel CPNS by Dosendeso dan Dosen Trader.",
    skills: ["Web development", "Prompt engineering"],
  },
  {
    role: "Pengembang Web",
    org: "Lumero Malang",
    type: "Magang",
    start: "2024-12",
    end: "2025-12",
    place: "Remote",
    summary:
      "Mengembangkan dan memelihara website resmi lumero.id dan sistem membership member.lumero.id (SolidJS): UI responsif, alur autentikasi, dashboard, serta optimasi performa dan keamanan.",
    skills: ["SolidJS", "Autentikasi", "Performa web"],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function formatMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function formatRange(e: Pick<Experience, "start" | "end">) {
  return `${formatMonth(e.start)} – ${e.end ? formatMonth(e.end) : "sekarang"}`;
}
