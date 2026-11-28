import { site } from "@/config/site";

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-5 pb-10 pt-16 text-sm text-text-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p>
        © {new Date().getFullYear()} {site.name}
      </p>
      <p>Dibuat di {site.location.split(",")[0]} dengan Next.js dan sedikit kabut.</p>
    </footer>
  );
}
