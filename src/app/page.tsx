import Chapter from "@/components/Chapter";

// TEMPORARY (Tahap 1): kerangka untuk cek fondasi. Diganti di Tahap 3.
export default function HomePage() {
  return (
    <>
      <section id="pagi" className="flex min-h-svh items-center px-8">
        <h1 className="text-6xl font-light">M. Abdullah Syahroni</h1>
      </section>
      <Chapter id="akar" title="Membangun sistem yang benar-benar dipakai.">
        <p>Fondasi.</p>
      </Chapter>
      <Chapter id="jejak" title="Jejak" tint>
        <p>Fondasi.</p>
      </Chapter>
    </>
  );
}
