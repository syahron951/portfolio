"use client";

// Kerangka satu bab: label kecil di kolom kiri (menempel di desktop),
// judul + isi di kanan. Judul bab "mengendap" per kata saat di-scroll
// (GSAP SplitText, desktop saja). Tanpa GSAP judul tampil normal.

import { useRef } from "react";
import { chapter, type ChapterId } from "@/content/chapters";
import { useScrollScene } from "@/components/MotionRoot";

type Props = {
  id: ChapterId;
  title: string;
  intro?: string;
  tint?: boolean;
  children: React.ReactNode;
};

export default function Chapter({ id, title, intro, tint, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { label } = chapter(id);

  useScrollScene(ref, ({ gsap, SplitText }, root) => {
    const h = root.querySelector("[data-split]");
    if (!h) return;
    const split = SplitText.create(h, { type: "words" });
    // Tanpa memudarkan opacity: teks tetap memenuhi kontras di setiap posisi scroll.
    gsap.from(split.words, {
      yPercent: 35,
      filter: "blur(5px)",
      stagger: 0.08,
      ease: "none",
      scrollTrigger: { trigger: h, start: "top 85%", end: "top 45%", scrub: 0.6 },
    });
  });

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={`${id}-judul`}
      className={`scroll-mt-20 ${tint ? "bg-tint/50" : ""}`}
    >
      <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-[10rem_1fr]">
        <p className="flex items-center gap-3 self-start text-sm font-medium text-accent lg:sticky lg:top-28">
          <span aria-hidden className="h-px w-8 bg-accent-soft" />
          {label}
        </p>
        <div className="min-w-0">
          <h2
            id={`${id}-judul`}
            data-split
            className="max-w-[18ch] text-[clamp(2.1rem,4.6vw,3.6rem)] font-normal"
          >
            {title}
          </h2>
          {intro && <p className="mt-6 max-w-[60ch] text-lg text-text-soft">{intro}</p>}
          <div className="mt-14">{children}</div>
        </div>
      </div>
    </section>
  );
}
