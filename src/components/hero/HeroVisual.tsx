import Image from "next/image";
import HeroScene from "./HeroScene";

// Server Component. Poster statis (render dari scene 3D yang sama) = elemen LCP:
// next/image priority, AVIF/WebP, ukuran sesuai tampilan. Di HP poster melayang
// pelan lewat CSS (.pebble-float). Di desktop HeroScene memuat 3D setelah
// interaksi pertama lalu memberi data-live pada wadah → poster memudar.

const SIZES = "(min-width: 1024px) min(48vw, 640px), min(88vw, 480px)";
const poster =
  "pebble-float absolute inset-0 size-full object-contain transition-opacity duration-1000 group-data-[live]:opacity-0";

export default function HeroVisual() {
  return (
    <div
      aria-hidden
      className="group relative aspect-square w-full [mask-image:linear-gradient(to_bottom,black_70%,transparent_98%)]"
    >
      <Image
        src="/hero/pebble-light.webp"
        alt=""
        width={1200}
        height={1200}
        sizes={SIZES}
        priority
        className={`${poster} dark:hidden`}
      />
      {/* Hanya diunduh bila mode gelap aktif (display:none + lazy = tidak diambil). */}
      <Image
        src="/hero/pebble-dark.webp"
        alt=""
        width={1200}
        height={1200}
        sizes={SIZES}
        loading="lazy"
        className={`${poster} hidden dark:block`}
      />
      <HeroScene />
    </div>
  );
}
