"use client";

// Tautan berbentuk tombol. Hover/tap = Motion (mengangkat sedikit, tanpa pantulan).

import { motion } from "motion/react";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "ghost";
  external?: boolean;
  className?: string;
};

const styles = {
  solid: "bg-accent text-on-accent shadow-mist",
  ghost: "bg-surface/60 text-text ring-1 ring-line backdrop-blur hover:bg-surface",
};

export default function Button({ href, children, variant = "solid", external, className = "" }: Props) {
  return (
    <motion.a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-medium transition-colors duration-300 ${styles[variant]} ${className}`}
      whileHover={{ y: -2 }}
      whileTap={{ y: 0, scale: 0.98 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.a>
  );
}
