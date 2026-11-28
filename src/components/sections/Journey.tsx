// Timeline vertikal (Server Component). Garis sage-200 terisi mengikuti scroll
// lewat TimelineScene (GSAP, desktop). Tanpa GSAP garis tampil penuh.

import Chapter from "@/components/Chapter";
import TimelineScene from "@/components/TimelineScene";
import { experience, formatRange } from "@/content/experience";
import { journey } from "@/content/home";

export default function Journey() {
  return (
    <Chapter id="jejak" title={journey.title} tint>
      <TimelineScene>
      <ol className="relative grid gap-14 pl-8 sm:pl-10">
        <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-line" />
        <span
          aria-hidden
          data-fill
          className="absolute bottom-2 left-[4px] top-2 w-[3px] origin-top rounded-full bg-accent-soft"
        />
        {experience.map((e) => (
          <li key={`${e.org}-${e.start}`} data-step className="relative rounded-[var(--radius-soft)] bg-bg/60 p-5 ring-1 ring-line">
            <span
              aria-hidden
              data-dot
              className="absolute -left-8 top-2 size-[11px] rounded-full border-2 border-accent bg-accent sm:-left-10"
            />
            <p className="text-sm text-text-soft">
              <time dateTime={e.start}>{formatRange(e)}</time>
            </p>
            <h3 className="mt-2 text-2xl font-normal sm:text-[1.75rem]">
              {e.role}
              <span className="text-text-soft"> di {e.org}</span>
            </h3>
            <p className="mt-1 text-sm text-text-soft">
              {e.type}, {e.place}
            </p>
            {e.summary && <p className="mt-4 max-w-[60ch]">{e.summary}</p>}
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Keahlian">
              {e.skills.map((s) => (
                <li key={s} className="rounded-full bg-surface px-3 py-1 text-sm text-text">
                  {s}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      </TimelineScene>
    </Chapter>
  );
}
