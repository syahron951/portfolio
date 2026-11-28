// Modul biasa (bukan "use client") supaya bisa dipakai layout (Server Component).
export const THEME_KEY = "theme";

/** Inline di <head>: pasang .dark sebelum paint bila pengunjung pernah memilih gelap. */
export const themeInitScript = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
