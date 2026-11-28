import Image from "next/image";
import ForestStage from "@/components/forest/ForestStage";
import ForestTimeline from "@/components/forest/ForestTimeline";
import WorkRows from "@/components/home/WorkRows";
import CopyEmail from "@/components/home/CopyEmail";
import { hero, work, contact } from "@/content/home";
import { rings } from "@/content/experience";
import { projects } from "@/content/projects";
import { site } from "@/config/site";

// Beranda v5: 4 bagian, ≤ 12 kata per layar. Satu canvas tunggul di belakang semuanya.

export default function HomePage() {
  return (
    <>
      <ForestStage />
      <ForestTimeline />

      {/* 1 — Awal */}
      <section id="awal" aria-labelledby="awal-judul" className="relative flex min-h-svh flex-col justify-end px-5 pb-[9vh] sm:px-8">
        {/* Poster hero (render Tahap A) = LCP; memudar saat 3D siap. */}
        <div aria-hidden className="poster pointer-events-none absolute inset-0 -z-10">
          <Image src="/forest/renders/hero-poster-2560.avif" alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        <h1 id="awal-judul" className="display max-w-[12ch] text-[clamp(3.2rem,10.5vw,11rem)]">
          {hero.line}
        </h1>
        <div className="mt-6 flex items-end justify-between gap-6">
          <p className="text-sm text-ink-soft sm:text-base">{hero.sub}</p>
          <span aria-hidden className="flex flex-col items-center gap-2 text-xs text-ink-soft">
            {hero.scrollHint}
            <span className="block h-12 w-px overflow-hidden bg-line">
              <span className="scroll-hint block h-full w-px bg-ink" />
            </span>
          </span>
        </div>
      </section>

      {/* 2 — Jejak: kamera menukik ke lingkar tahun; tiga cincin menyala bergantian */}
      <section id="jejak" aria-label="Jejak" className="relative h-[400svh] motion-reduce:h-svh">
        <div className="sticky top-0 flex h-svh items-end px-5 pb-[12vh] sm:px-8">
          <ol className="relative grid w-full gap-6">
            {rings.map((r, i) => (
              <li
                key={r.period}
                data-ring-label={i}
                className="flex flex-col gap-1 [html[data-tl]_&]:col-start-1 [html[data-tl]_&]:row-start-1 [text-shadow:0_1px_18px_rgb(241_240_234/0.9)]"
              >
                <span className="display text-[clamp(2.6rem,9vw,8.5rem)] tabular-nums">{r.period}</span>
                <span className="text-base text-ink-soft sm:text-lg">{r.role}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3 — Karya: hutan malam, tiga baris besar */}
      <section
        id="karya"
        aria-labelledby="karya-judul"
        className="on-night relative flex min-h-[130svh] flex-col justify-center bg-night px-5 py-[16vh] text-fog sm:px-8 [html[data-3d]_&]:bg-transparent"
      >
        <h2 id="karya-judul" className="text-sm text-fog-soft">
          {work.label}
        </h2>
        <WorkRows projects={projects.map(({ slug, title, phrase, image }) => ({ slug, title, phrase, image }))} />
      </section>

      {/* 4 — Kontak */}
      <section id="kontak" aria-labelledby="kontak-judul" className="relative flex min-h-svh flex-col items-center justify-end px-5 pb-[14vh] text-center sm:px-8">
        <h2 id="kontak-judul" className="display text-[clamp(3.2rem,12vw,12rem)]">
          {contact.line}
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <a href={`mailto:${site.email}`} className="text-lg underline decoration-line underline-offset-[6px] hover:decoration-ink sm:text-xl">
            {site.email}
          </a>
          <CopyEmail email={site.email} label={contact.copy} done={contact.copied} />
        </div>
        <ul className="mt-6 flex gap-2" aria-label="Profil">
          <li>
            <a href={site.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:text-ink">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.030 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.830 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z" />
              </svg>
            </a>
          </li>
          <li>
            <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:text-ink">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
              </svg>
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}
