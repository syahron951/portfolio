"use client";

// Timeline vertikal. Garis sage-200 terisi mengikuti scroll (GSAP, desktop).
// Tanpa GSAP (HP / reduced-motion) garis tampil penuh.

import { useRef } from "react";
import Chapter from "@/components/Chapter";
import { useScrollScene } from "@/components/MotionRoot";
import { experience, formatRange } from "@/content/experience";
import { journey } from "@/content/home";

export default function Journey() {
  const list = useRef<HTMLOListElement>(null);

  useScrollScene(list, ({ gsap }, root) => {
    const fill = root.querySelector("[data-fill]");
    gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 70%", end: "bottom 60%", scrub: 0.8 },
      },
    );
    gsap.utils.toArray<HTMLElement>("[data-dot]", root).forEach((dot) => {
      gsap.fromTo(
        dot,
        { backgroundColor: "var(--color-bg)" },
        {
          backgroundColor: "var(--color-accent)",
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: { trigger: dot, start: "top 62%", toggleActions: "play none none reverse" },
        },
      );
    });
  });

  return (
    <Chapter id="jejak" title={journey.title} tint>
      <ol ref={list} className="relative grid gap-14 pl-8 sm:pl-10">
        <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-line" />
        <span
          aria-hidden
          data-fill
          className="absolute bottom-2 left-[4px] top-2 w-[3px] origin-top rounded-full bg-accent-soft"
        />
        {experience.map((e) => (
          <li key={`${e.org}-${e.start}`} className="relative">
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
    </Chapter>
  );
}
