"use client";

import { useSyncExternalStore } from "react";

/** Subscribe to a media query; server snapshot is always `false`. */
function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
/** "Desktop" = mouse + wide screen. Heavy scroll choreography (GSAP) only runs here. */
export const DESKTOP_QUERY = "(pointer: fine) and (min-width: 1024px)";

export function useReducedMotion() {
  return useMedia(REDUCED_QUERY);
}

export function useIsDesktop() {
  return useMedia(DESKTOP_QUERY);
}

export function useDarkScheme() {
  return useMedia("(prefers-color-scheme: dark)");
}
