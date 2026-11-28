import Hero from "@/components/hero/Hero";
import Chapter from "@/components/Chapter";

// TEMPORARY (Tahap 2): hero 3D + kerangka. Bab lain diisi di Tahap 3.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Chapter id="akar" title="Belajar dari sistem yang dipakai setiap hari.">
        <p>Isi menyusul.</p>
      </Chapter>
      <section id="karya" className="h-screen" />
      <section id="sapa" className="h-screen" />
    </>
  );
}
