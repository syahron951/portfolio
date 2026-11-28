import Link from "next/link";
import { site } from "@/config/site";

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-5 pb-10 pt-16 text-sm text-text-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p>
        © {new Date().getFullYear()} {site.name}
      </p>
      <p className="flex flex-wrap items-center gap-x-4">
        <span>Dibuat di {site.location.split(",")[0]} dengan Next.js dan sedikit kabut.</span>
        <Link href="/credits" className="inline-flex min-h-11 items-center underline decoration-accent-soft underline-offset-4 hover:text-text">
          Kredit aset
        </Link>
      </p>
    </footer>
  );
}
