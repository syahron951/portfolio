// Kerangka satu bab (Server Component): label kecil di kolom kiri (menempel di
// desktop), judul + isi di kanan. Hanya judulnya yang client (SplitHeading).

import { chapter, type ChapterId } from "@/content/chapters";
import SplitHeading from "@/components/SplitHeading";

type Props = {
  id: ChapterId;
  title: string;
  intro?: string;
  tint?: boolean;
  /** Latar panel (mis. video loop) — di bawah lapisan kaca, dekoratif. */
  media?: React.ReactNode;
  /** Panel lebar (galeri) — pulau tetap terlihat di tepi kanan. */
  wide?: boolean;
  children: React.ReactNode;
};

export default function Chapter({ id, title, intro, tint, media, wide, children }: Props) {
  const { label } = chapter(id);

  return (
    <section id={id} aria-labelledby={`${id}-judul`} className="scroll-mt-20">
      <div className="mx-auto grid min-h-[90svh] max-w-6xl items-center gap-x-12 gap-y-6 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-[10rem_1fr]">
        <p className="flex items-center gap-3 self-start text-sm font-medium text-accent lg:sticky lg:top-28">
          <span aria-hidden className="h-px w-8 bg-accent-soft" />
          {label}
        </p>
        {/* Panel kaca buram: teks selalu di atas permukaan solid (kontras AA) di depan pulau/langit. */}
        <div
          className={`relative isolate min-w-0 overflow-hidden rounded-[var(--radius-plate)] p-7 shadow-mist ring-1 ring-line backdrop-blur-xl sm:p-10 ${wide ? "lg:max-w-[58rem]" : "lg:max-w-[40rem]"} ${
            tint ? "bg-surface/85" : "bg-surface/80"
          }`}
        >
          {media && (
            <div aria-hidden className="absolute inset-0 -z-10">
              {media}
              {/* lapisan kaca di atas video: teks tetap kontras AA */}
              <div className="absolute inset-0 bg-surface/80" />
            </div>
          )}
          <SplitHeading id={`${id}-judul`} className="max-w-[18ch] text-[clamp(2.1rem,4.6vw,3.6rem)] font-normal">
            {title}
          </SplitHeading>
          {intro && <p className="mt-6 max-w-[60ch] text-lg text-text-soft">{intro}</p>}
          <div className="mt-14">{children}</div>
        </div>
      </div>
    </section>
  );
}
