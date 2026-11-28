"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";

export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="relative inline-flex min-h-12 items-center rounded-full px-6 font-medium ring-1 ring-line transition-colors hover:bg-tint"
      >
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
