"use client";

// Naik pelan saat masuk layar (Motion). Dipakai untuk kartu/plate saja —
// jangan dipakai pada elemen yang dianimasikan GSAP.

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion-prefs";

export default function Rise({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
