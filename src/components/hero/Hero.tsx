import { Fragment } from "react";
import { site } from "@/config/site";
import { hero } from "@/content/home";
import Button from "@/components/Button";
import HeroVisual from "./HeroVisual";

// Bab 1 — "Pagi". Satu-satunya <h1>. Kata-kata muncul blur → tajam lewat CSS
// (.word-in) supaya terlihat sejak paint pertama.

function Words({ text, start = 0 }: { text: string; start?: number }) {
  // Spasi di LUAR span inline-block supaya baris tetap bisa patah antar-kata.
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="word-in" style={{ "--i": start + i } as React.CSSProperties}>
        {w}
      </span>
    </Fragment>
  ));
}

export default function Hero() {
  const words = site.name.split(" ");
  const last = words.pop()!;

  return (
    <section id="pagi" aria-labelledby="pagi-judul" className="relative overflow-clip">
      <div className="mx-auto grid min-h-svh max-w-6xl items-center gap-6 px-5 pb-16 pt-24 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pb-10">
        <div className="relative z-10 order-2 lg:order-1">
          <p className="word-in flex items-center gap-3 text-sm font-medium text-accent">
            <span aria-hidden className="h-px w-8 bg-accent-soft" />
            {hero.label}
          </p>

          <h1
            id="pagi-judul"
            className="mt-6 text-[clamp(2.7rem,6.6vw,5.6rem)] font-light leading-[0.98] tracking-[-0.045em]"
          >
            <span className="whitespace-nowrap">
              <Words text={words.join(" ")} />
            </span>
            <br />
            <span className="font-normal">
              <Words text={last} start={words.length} />
            </span>
          </h1>

          <p
            className="word-in mt-7 text-lg font-medium sm:text-xl"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            {site.roles.join(" · ")}
          </p>
          <p
            className="word-in mt-3 max-w-[46ch] text-text-soft"
            style={{ "--i": 5 } as React.CSSProperties}
          >
            {hero.lead}
          </p>

          <div className="word-in mt-8 flex flex-wrap items-center gap-3" style={{ "--i": 6 } as React.CSSProperties}>
            <Button href="#karya">Lihat karya</Button>
            <Button href="#sapa" variant="ghost">
              Hubungi saya
            </Button>
          </div>

          <dl
            className="word-in mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-text-soft"
            style={{ "--i": 7 } as React.CSSProperties}
          >
            <div className="flex items-center gap-2">
              <dt className="sr-only">Lokasi</dt>
              <dd>{site.location}</dd>
            </div>
            {site.availability && (
              <div className="flex items-center gap-2 rounded-full bg-tint px-3 py-1.5 text-text">
                <dt className="sr-only">Status</dt>
                <dd className="flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-full bg-accent" />
                  {site.availability}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="order-1 mx-auto w-[min(88vw,30rem)] lg:order-2 lg:-mr-10 lg:w-[min(48vw,40rem)]">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
