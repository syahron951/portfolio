// Bab "Sapa" (Server Component). Hanya tombol salin email yang client.

import Chapter from "@/components/Chapter";
import Button from "@/components/Button";
import CopyEmail from "@/components/CopyEmail";
import { site } from "@/config/site";
import { contact } from "@/content/home";

const socials = [
  { label: "GitHub", href: site.socials.github },
  { label: "LinkedIn", href: site.socials.linkedin },
  { label: "Instagram", href: site.socials.instagram },
];

export default function Contact() {
  return (
    <Chapter id="sapa" title={contact.title} intro={contact.intro}>
      <a
        href={`mailto:${site.email}`}
        className="block break-all text-[clamp(1.6rem,4.4vw,3.4rem)] font-light leading-tight tracking-[-0.03em] text-accent underline decoration-accent-soft decoration-1 underline-offset-[0.18em] transition-colors hover:decoration-accent sm:break-normal"
      >
        {site.email}
      </a>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button href={`mailto:${site.email}`}>Kirim email</Button>
        <CopyEmail email={site.email} />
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
