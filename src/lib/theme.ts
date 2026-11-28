"use client";

// Tema: terang = default. Gelap hanya bila pengunjung memilih lewat tombol
// (disimpan di localStorage "theme"). Tidak mengikuti setelan sistem.
// Skrip anti-kedip di layout memasang kelas .dark sebelum paint pertama.

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme-script";


function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

export function useIsDark() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

export function setDark(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {}
}
