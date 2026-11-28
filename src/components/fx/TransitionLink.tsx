"use client";

// Tautan dengan View Transition (cover kartu "terbang" ke cover halaman studi kasus lewat
// view-transition-name yang sama). Browser tanpa dukungan / reduced-motion → navigasi biasa.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion-prefs";

type Doc = Document & { startViewTransition?: (cb: () => Promise<void>) => unknown };

export default function TransitionLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const done = useRef<(() => void) | null>(null);

  // Transisi selesai saat rute baru sudah dirender.
  useEffect(() => {
    done.current?.();
    done.current = null;
  }, [pathname]);

  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        const doc = document as Doc;
        if (reduced || !doc.startViewTransition || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        doc.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              done.current = resolve;
              router.push(href);
              setTimeout(resolve, 1500); // pengaman bila render tertunda
            }),
        );
      }}
    >
      {children}
    </Link>
  );
}
