import Image from "next/image";
import Link from "next/link";
import Chapter from "@/components/Chapter";
import Rise from "@/components/Rise";
import { caseStudies, sideProjects } from "@/content/projects";
import { work } from "@/content/home";

// Studi kasus sebagai "plate" lebar yang bergantian sisi — bukan grid kartu.

export default function Work() {
  return (
    <Chapter id="karya" title={work.title} intro={work.intro}>
      <div className="grid gap-10 md:gap-16">
        {caseStudies.map((p, i) => (
          <Rise key={p.slug}>
            <article className="group relative grid overflow-hidden rounded-[var(--radius-plate)] bg-surface shadow-mist md:grid-cols-2">
              <div className={`relative aspect-[16/10] md:aspect-auto ${i % 2 ? "md:order-2" : ""}`}>
                <Image
                  src={p.cover.src}
                  alt={p.cover.alt}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-mist)] group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col gap-5 p-7 sm:p-10">
                <p className="text-sm text-text-soft">{p.kind}</p>
                <div>
                  <h3 className="text-3xl font-normal sm:text-4xl">{p.title}</h3>
                  <p className="mt-2 text-lg text-accent">{p.tagline}</p>
                </div>
                <p className="text-text-soft">{p.summary}</p>
                <ul className="flex flex-wrap gap-2" aria-label="Teknologi">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full bg-tint px-3 py-1 text-sm text-text">
                      {s}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/work/${p.slug}`}
                  className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-medium text-accent underline decoration-accent-soft decoration-2 underline-offset-[6px] transition-colors hover:decoration-accent after:absolute after:inset-0"
                >
                  Baca studi kasus {p.title}
                </Link>
              </div>
            </article>
          </Rise>
        ))}
      </div>

      <h3 className="mt-24 text-2xl font-normal">{work.moreTitle}</h3>
      <ul className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-soft)] bg-line sm:grid-cols-2">
        {sideProjects.map((p) => (
          <li key={p.title} className="flex flex-col gap-3 bg-bg p-7">
            <h4 className="text-xl font-medium">{p.title}</h4>
            <p className="text-text-soft">{p.summary}</p>
            <p className="text-sm text-text-soft">{p.stack.join(", ")}</p>
            {p.links && (
              <p className="mt-auto flex flex-wrap gap-x-5 gap-y-1">
                {p.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-accent underline decoration-accent-soft underline-offset-4 hover:decoration-accent"
                  >
                    {l.label}
                  </a>
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>
    </Chapter>
  );
}
