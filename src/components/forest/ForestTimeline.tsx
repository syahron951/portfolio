"use client";

// SATU timeline GSAP ScrollTrigger (scrub) untuk seluruh beranda. Durasi timeline = jarak scroll (px),
// jadi posisi tiap tween = posisi section di halaman. Menggerakkan:
//   - pose tunggul/kamera/cahaya/cincin (objek `pose`, dibaca scene R3F),
//   - label Jejak (DOM: opacity & transform saja).
// Reduced-motion: tanpa timeline; pose berpindah per bagian dengan fade (IntersectionObserver).

import { useEffect } from "react";
import { useGsap } from "@/components/MotionRoot";
import { useReducedMotion } from "@/lib/motion-prefs";
import { kick, pose, POSES, type Pose } from "./pose";

const SECTIONS = ["awal", "jejak", "karya", "kontak"] as const;

export default function ForestTimeline() {
  const kit = useGsap();
  const reduced = useReducedMotion();

  // Reduced-motion: lompat ke pose bagian aktif, dibungkus fade canvas.
  useEffect(() => {
    if (!reduced) return;
    const canvas = document.querySelector<HTMLElement>(".forest-canvas");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id as (typeof SECTIONS)[number];
          canvas?.setAttribute("data-fading", "");
          setTimeout(() => {
            Object.assign(pose, POSES[id], id === "jejak" ? { ring0: 1, ring1: 1, ring2: 1 } : {});
            kick();
            canvas?.removeAttribute("data-fading");
          }, 450);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!kit || reduced) return;
    const { gsap, ScrollTrigger } = kit;
    let tl: gsap.core.Timeline | null = null;

    const build = () => {
      tl?.scrollTrigger?.kill();
      tl?.kill();
      Object.assign(pose, POSES.awal);
      const vh = innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const top = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + scrollY;
      const jejak = document.getElementById("jejak")!;
      const J = top("jejak"), Jlen = jejak.offsetHeight - vh, K = top("karya"), C = top("kontak");
      const labels = gsap.utils.toArray<HTMLElement>("[data-ring-label]");
      const to = (p: Partial<Pose>, at: number, dur: number) => tl!.to(pose, { ...p, duration: Math.max(1, dur), ease: "power2.inOut" }, Math.max(0, at));

      tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: kick,
        scrollTrigger: { start: 0, end: max, scrub: 0.8 },
      });
      tl.set({}, {}, max); // durasi timeline = jarak scroll

      // awal → jejak: menukik ke lingkar tahun
      to(POSES.jejak, J - vh * 0.75, vh * 0.75);
      // jejak: tiga cincin & label menyala bergantian (bagian ini "menempel" lewat CSS sticky)
      const step = Jlen / 3;
      labels.forEach((el, i) => {
        tl!.set(el, { autoAlpha: 0, y: 24 }, 0);
        const at = J + i * step;
        const ring = { [`ring${i}`]: 1 } as Partial<Pose>;
        const off = { [`ring${i}`]: 0 } as Partial<Pose>;
        to(ring, at, step * 0.3);
        tl!.to(el, { autoAlpha: 1, y: 0, duration: step * 0.3, ease: "power2.out" }, at);
        if (i < 2) {
          to(off, at + step * 0.85, step * 0.15);
          tl!.to(el, { autoAlpha: 0, y: -24, duration: step * 0.15 }, at + step * 0.85);
        }
      });
      // jejak → karya: mundur ke samping, hutan malam, cahaya amber
      to({ ...POSES.karya, ring2: 0 }, K - vh * 0.9, vh * 0.9);
      // karya → kontak: kembali kecil di tengah, terang lagi
      to(POSES.kontak, C - vh * 0.5, vh * 0.5);
      document.documentElement.setAttribute("data-tl", ""); // label Jejak ditumpuk (CSS) hanya saat timeline hidup
      ScrollTrigger.refresh();
      if (process.env.NODE_ENV === "development") {
        (window as unknown as Record<string, unknown>).__forest = { J, Jlen, K, C, max, vh, pose, tl };
      }
      kick();
    };

    build();
    let t = 0;
    const onResize = () => {
      clearTimeout(t);
      t = window.setTimeout(build, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
      tl?.scrollTrigger?.kill();
      tl?.kill();
      document.documentElement.removeAttribute("data-tl");
    };
  }, [kit, reduced]);

  return null;
}
