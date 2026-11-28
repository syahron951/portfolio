import Image from "next/image";
import { existsSync } from "node:fs";
import path from "node:path";

// Server Component. Poster pulau (render dari scene 3D yang sama) = elemen LCP kecil
// (AVIF). Desktop: memudar saat pulau 3D di belakang halaman siap (html[data-island]).
// HP: video orbit pulau ditambahkan di Tahap 3.

const has = (f: string) => existsSync(path.join(process.cwd(), "public", f));
const SIZES = "(min-width: 1024px) min(48vw, 640px), min(88vw, 480px)";
const fade =
  "absolute inset-0 size-full object-contain transition-opacity duration-1000 [html[data-island]_&]:opacity-0";

export default function HeroVisual() {
  const light = has("island/poster-light.webp");
  const dark = has("island/poster-dark.webp");
  return (
    <div
      aria-hidden
      className="relative aspect-square w-full [mask-image:radial-gradient(closest-side,black_72%,transparent)]"
    >
      {light && (
        <Image src="/island/poster-light.webp" alt="" width={1200} height={1200} sizes={SIZES} priority className={`${fade} dark:hidden`} />
      )}
      {dark && (
        <Image src="/island/poster-dark.webp" alt="" width={1200} height={1200} sizes={SIZES} loading="lazy" className={`${fade} hidden dark:block`} />
      )}
    </div>
  );
}
