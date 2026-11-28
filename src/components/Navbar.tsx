import Link from "next/link";
import { site } from "@/config/site";

// Hanya monogram kecil di pojok kiri atas, tanpa menu. mix-blend-difference → terbaca
// di atas latar terang maupun section gelap.
export default function Navbar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 mix-blend-difference">
      <Link
        href="/"
        aria-label="S. — Beranda"
        className="pointer-events-auto inline-flex min-h-11 min-w-11 items-center px-5 py-4 text-xl font-medium tracking-tight text-[#f1f0ea] sm:px-8"
      >
        {site.monogram}
      </Link>
    </header>
  );
}
