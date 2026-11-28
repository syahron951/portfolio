import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative flex items-center justify-between px-5 pb-8 pt-10 text-sm text-ink-soft sm:px-8">
      <p>© 2026</p>
      <Link href="/credits" className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:text-ink">
        Kredit
      </Link>
    </footer>
  );
}
