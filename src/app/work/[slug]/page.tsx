import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy } from "@/content/projects";
import ArchitectureDiagram from "@/components/work/ArchitectureDiagram";
import Button from "@/components/Button";
import Rise from "@/components/Rise";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getCaseStudy((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title}: ${p.tagline}`,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title}: ${p.tagline}`, description: p.summary, url: `/work/${p.slug}`, type: "article" },
  };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-12 md:grid-cols-[12rem_1fr] md:gap-10">
      <h2 className="text-lg font-medium text-accent">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const p = getCaseStudy(slug);
  if (!p) notFound();
  const i = caseStudies.indexOf(p);
  const next = caseStudies[(i + 1) % caseStudies.length];
  const results = p.results.filter(Boolean);

  return (
    <article className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8 md:pt-36">
      <Link
        href="/#karya"
        className="inline-flex min-h-11 items-center text-sm text-text-soft transition-colors hover:text-text"
      >
        ← Kembali ke karya
      </Link>

      <header className="mt-8">
        <p className="text-sm text-text-soft">{p.kind}</p>
        <h1 className="mt-4 text-[clamp(2.6rem,7vw,5rem)] font-light leading-[1] tracking-[-0.04em]">{p.title}</h1>
        <p className="mt-4 text-xl text-accent sm:text-2xl">{p.tagline}</p>
        <p className="mt-6 max-w-[60ch] text-lg text-text-soft">{p.summary}</p>
        {p.live && (
          <div className="mt-8">
            <Button href={p.live.href} external>
              {p.live.label}
            </Button>
          </div>
        )}
      </header>

      <div
        className="relative mt-14 aspect-[16/10] overflow-hidden rounded-[var(--radius-plate)] shadow-mist"
        style={{ viewTransitionName: `cover-${p.slug}` }}
      >
        <Image src={p.cover.src} alt={p.cover.alt} fill priority sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
      </div>

      {p.note && (
        <p className="mt-8 rounded-[var(--radius-soft)] bg-tint px-5 py-4 text-sm text-text">{p.note}</p>
      )}

      <div className="mt-12">
        <Block title="Masalah">
          <p className="max-w-[62ch] text-lg">{p.problem}</p>
        </Block>
        <Block title="Peran saya">
          <p className="max-w-[62ch] text-lg">{p.role}</p>
        </Block>
        <Block title="Solusi teknis">
          <ol className="grid gap-8">
            {p.solution.map((s) => (
              <li key={s.title}>
                <h3 className="text-xl font-medium">{s.title}</h3>
                <p className="mt-2 max-w-[62ch] text-text-soft">{s.body}</p>
              </li>
            ))}
          </ol>
          {p.diagram === "erp-go-pos" && (
            <Rise className="mt-12">
              <ArchitectureDiagram />
            </Rise>
          )}
        </Block>
        {p.challenges && (
          <Block title="Tantangan">
            <ul className="grid gap-8">
              {p.challenges.map((c) => (
                <li key={c.title}>
                  <h3 className="text-xl font-medium">{c.title}</h3>
                  <p className="mt-2 max-w-[62ch] text-text-soft">{c.body}</p>
                </li>
              ))}
            </ul>
          </Block>
        )}
        {results.length > 0 && (
          <Block title="Hasil">
            <ul className="grid gap-3">
              {results.map((r) => (
                <li key={r} className="flex gap-3 text-lg">
                  <span aria-hidden className="mt-3 size-1.5 shrink-0 rounded-full bg-accent" />
                  {r}
                </li>
              ))}
            </ul>
          </Block>
        )}
        <Block title="Teknologi">
          <ul className="flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <li key={s} className="rounded-full bg-surface px-4 py-1.5 ring-1 ring-line">
                {s}
              </li>
            ))}
          </ul>
        </Block>
      </div>

      <nav aria-label="Studi kasus lain" className="mt-10 border-t border-line pt-10">
        <Link
          href={`/work/${next.slug}`}
          className="group block rounded-[var(--radius-plate)] bg-surface p-8 shadow-mist transition-colors hover:bg-tint"
        >
          <span className="text-sm text-text-soft">Studi kasus berikutnya</span>
          <span className="mt-2 block text-3xl font-normal">{next.title}</span>
          <span className="mt-1 block text-accent">{next.tagline}</span>
        </Link>
      </nav>
    </article>
  );
}
