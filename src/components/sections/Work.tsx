import Image from "next/image";
import Chapter from "@/components/Chapter";
import Rise from "@/components/Rise";
import TiltCard from "@/components/fx/TiltCard";
import TransitionLink from "@/components/fx/TransitionLink";
import VideoLoop from "@/components/fx/VideoLoop";
import { caseStudies, sideProjects } from "@/content/projects";
import { work } from "@/content/home";
import { videoAsset } from "@/lib/assets";

// Galeri kartu besar: tilt lembut (desktop), cover HD, video preview saat hover
// (bila rekaman tersedia), dan cover yang "terbang" ke halaman studi kasus
// (view-transition-name sama di kedua halaman).

export default function Work() {
  return (
    <Chapter id="karya" title={work.title} intro={work.intro} wide>
      <div className="grid gap-8 lg:grid-cols-2">
        {caseStudies.map((p, i) => {
          const preview = videoAsset(`preview-${p.slug}`);
          return (
            <Rise key={p.slug} className={i === 0 ? "lg:col-span-2" : ""} delay={i * 0.08}>
              <TiltCard className="group h-full rounded-[var(--radius-plate)]">
                <article className="relative flex h-full flex-col overflow-hidden rounded-[var(--radius-plate)] bg-surface shadow-mist ring-1 ring-line">
                  <div
                    className={`relative overflow-hidden ${i === 0 ? "aspect-[16/8]" : "aspect-[16/10]"}`}
                    style={{ viewTransitionName: `cover-${p.slug}` }}
                  >
                    <Image
                      src={p.cover.src}
                      alt={p.cover.alt}
                      fill
                      sizes={i === 0 ? "(min-width: 1024px) 56rem, 100vw" : "(min-width: 1024px) 28rem, 100vw"}
                      className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-mist)] group-hover:scale-[1.04]"
                    />
                    {preview && (
                      <VideoLoop
                        src={preview}
                        playOn="hover"
                        className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-7 sm:p-8">
                    <p className="text-sm text-text-soft">{p.kind}</p>
                    <div>
                      <h3 className="text-3xl font-normal">{p.title}</h3>
                      <p className="mt-1.5 text-lg text-accent">{p.tagline}</p>
                    </div>
                    <p className="text-text-soft">{p.summary}</p>
                    <ul className="flex flex-wrap gap-2" aria-label="Teknologi">
                      {p.stack.map((s) => (
                        <li key={s} className="rounded-full bg-tint px-3 py-1 text-sm text-text">
                          {s}
                        </li>
                      ))}
                    </ul>
                    <TransitionLink
                      href={`/work/${p.slug}`}
                      className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-medium text-accent underline decoration-accent-soft decoration-2 underline-offset-[6px] transition-colors after:absolute after:inset-0 hover:decoration-accent"
                    >
                      Baca studi kasus {p.title}
                    </TransitionLink>
                  </div>
                </article>
              </TiltCard>
            </Rise>
          );
        })}
      </div>

      <h3 className="mt-20 text-2xl font-normal">{work.moreTitle}</h3>
      <ul className="mt-6 grid gap-px overflow-hidden rounded-[var(--radius-soft)] bg-line sm:grid-cols-2">
        {sideProjects.map((p) => (
          <li key={p.title} className="flex flex-col gap-3 bg-surface p-7">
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
