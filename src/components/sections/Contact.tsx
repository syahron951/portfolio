// Bab "Sapa" (Server Component). Hanya tombol salin email yang client.

import Chapter from "@/components/Chapter";
import Button from "@/components/Button";
import CopyEmail from "@/components/CopyEmail";
import { site } from "@/config/site";
import { contact } from "@/content/home";
import LottiePlayer from "@/components/fx/LottiePlayer";
import { lottieAsset } from "@/lib/assets";

const socials = [
  { label: "GitHub", href: site.socials.github },
  { label: "LinkedIn", href: site.socials.linkedin },
  { label: "Instagram", href: site.socials.instagram },
];

export default function Contact() {
  const birds = lottieAsset("birds");
  const butterfly = lottieAsset("butterfly");
  return (
    <Chapter id="sapa" title={contact.title} intro={contact.intro}>
      {/* Langit terbuka: burung & kupu-kupu melintas pelan (dekoratif, CSS drift + Lottie). */}
      {birds && (
        <div aria-hidden className="drift-across pointer-events-none absolute -top-2 right-0 w-40 opacity-70">
          <LottiePlayer src={birds} className="w-full" />
        </div>
      )}
      {butterfly && (
        <div aria-hidden className="drift-across-slow pointer-events-none absolute bottom-6 right-6 w-16 opacity-80">
          <LottiePlayer src={butterfly} className="w-full" />
        </div>
      )}
      <a
        href={`mailto:${site.email}`}
        className="block text-[clamp(1.25rem,2.7vw,2.25rem)] [overflow-wrap:anywhere] font-light leading-tight tracking-[-0.03em] text-accent underline decoration-accent-soft decoration-1 underline-offset-[0.18em] transition-colors hover:decoration-accent"
      >
        {site.email}
      </a>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button href={`mailto:${site.email}`}>Kirim email</Button>
        <CopyEmail email={site.email} sentLottie={lottieAsset("sent")} />
      </div>

      <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-2" aria-label="Media sosial">
        {socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-lg text-text-soft transition-colors hover:text-text"
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}
