"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import LottiePlayer from "@/components/fx/LottiePlayer";

export default function CopyEmail({ email, sentLottie }: { email: string; sentLottie: string | null }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="relative inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-medium ring-1 ring-line transition-colors hover:bg-tint"
      >
        {/* "Terkirim": Lottie bila tersedia, selain itu centang yang tergambar dengan Motion. */}
        <span aria-hidden className="grid size-5 place-items-center">
          {sentLottie ? (
            <LottiePlayer src={sentLottie} mode="trigger" play={copied} className={`size-6 transition-opacity ${copied ? "opacity-100" : "opacity-0"}`} />
          ) : (
            <svg viewBox="0 0 20 20" className="size-5 text-accent" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <m.path
                d="M4 10.5l4 4 8-9"
                initial={false}
                animate={{ pathLength: copied ? 1 : 0, opacity: copied ? 1 : 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
          )}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={copied ? "ok" : "copy"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {copied ? "Email tersalin" : "Salin alamat email"}
          </m.span>
        </AnimatePresence>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Alamat email tersalin" : ""}
      </span>
    </>
  );
}
