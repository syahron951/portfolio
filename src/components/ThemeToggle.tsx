"use client";

import { setDark, useIsDark } from "@/lib/theme";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useIsDark();
  return (
    <button
      type="button"
      onClick={() => setDark(!dark)}
      aria-pressed={dark}
      aria-label="Mode gelap"
      title={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      className={`inline-flex size-11 items-center justify-center rounded-full text-text-soft transition-colors duration-300 hover:bg-tint hover:text-text ${className}`}
    >
      {/* Matahari pagi ↔ bulan; ikon garis tipis, mengikuti warna teks. */}
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
        {dark ? (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
