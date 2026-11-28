"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Chapter from "@/components/Chapter";
import Button from "@/components/Button";
import { site } from "@/config/site";
import { contact } from "@/content/home";

const socials = [
  { label: "GitHub", href: site.socials.github },
  { label: "LinkedIn", href: site.socials.linkedin },
  { label: "Instagram", href: site.socials.instagram },
];

export default function Contact() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  }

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
        <button
          type="button"
          onClick={copy}
          className="relative inline-flex min-h-12 items-center rounded-full px-6 font-medium ring-1 ring-line transition-colors hover:bg-tint"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "ok" : "copy"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {copied ? "Email tersalin" : "Salin alamat email"}
            </motion.span>
          </AnimatePresence>
        </button>
        <span role="status" className="sr-only">
          {copied ? "Alamat email tersalin" : ""}
        </span>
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
