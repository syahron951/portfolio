// Enam bab halaman beranda — sumber tunggal untuk navbar, label bab, dan id anchor.
// `label` = nama bab (label kecil); `nav` = teks menu yang langsung jelas.

export const chapters = [
  { id: "pagi", label: "Pagi", nav: "Beranda" },
  { id: "akar", label: "Akar", nav: "Tentang" },
  { id: "jejak", label: "Jejak", nav: "Perjalanan" },
  { id: "karya", label: "Karya", nav: "Karya" },
  { id: "alat", label: "Alat", nav: "Keahlian" },
  { id: "sapa", label: "Sapa", nav: "Kontak" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export function chapter(id: ChapterId) {
  return chapters.find((c) => c.id === id)!;
}
