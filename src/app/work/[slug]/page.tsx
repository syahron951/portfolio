import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects, getProject } from "@/content/projects";
import ArchitectureDiagram from "@/components/work/ArchitectureDiagram";

// Halaman proyek minimalis: judul besar, satu kalimat masalah, satu kalimat solusi, 3–5 chip,
// satu gambar/diagram besar. Tanpa link repo & tanpa link situs klien.

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.problem,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: p.title, description: p.problem, url: `/work/${p.slug}`, type: "article" },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  return (
    <article className="px-5 pb-20 pt-[18vh] sm:px-8">
      <h1 className="display max-w-[14ch] text-[clamp(3rem,10vw,10rem)]">{p.title}</h1>

      <div className="mt-[10vh] grid gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className="text-sm text-ink-soft">Masalah</h2>
          <p className="mt-3 max-w-[34ch] text-2xl leading-snug sm:text-3xl">{p.problem}</p>
        </div>
        <div>
          <h2 className="text-sm text-ink-soft">Solusi</h2>
          <p className="mt-3 max-w-[34ch] text-2xl leading-snug sm:text-3xl">{p.solution}</p>
        </div>
      </div>

      <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-ink-soft" aria-label="Teknologi">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>

      <div className="mt-[10vh]">
        {p.diagram ? (
          <ArchitectureDiagram />
        ) : (
          <picture>
            <source type="image/avif" media="(min-width: 1024px)" srcSet={`${p.image.src}-2560.avif`} />
            <source type="image/avif" srcSet={`${p.image.src}-1280.avif`} />
            <img src={`${p.image.src}-1280.webp`} alt={p.image.alt} width={2560} height={1440} loading="lazy" className="w-full rounded-[18px]" />
          </picture>
        )}
      </div>

      <nav aria-label="Navigasi proyek" className="mt-[12vh] flex flex-wrap items-baseline justify-between gap-6 border-t border-line pt-8">
        <Link href="/#karya" className="inline-flex min-h-11 items-center text-ink-soft hover:text-ink">
          ← Kembali
        </Link>
        <Link href={`/work/${next.slug}`} className="group inline-flex min-h-11 items-baseline gap-3 text-right">
          <span className="text-sm text-ink-soft">Proyek berikutnya</span>
          <span className="display text-[clamp(1.8rem,4vw,3.4rem)] transition-transform duration-700 ease-[var(--ease-soft)] group-hover:translate-x-2">
            {next.title}
          </span>
        </Link>
      </nav>
    </article>
  );
}
