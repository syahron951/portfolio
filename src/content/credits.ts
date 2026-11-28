// Atribusi aset & pustaka yang dipakai situs (ditampilkan di /credits).

export type Credit = { name: string; author: string; url: string; license: string; licenseUrl?: string; usage: string };

export const credits: Credit[] = [
  {
    name: "Tree Stump 01",
    author: "Rob Tuytel — Poly Haven",
    url: "https://polyhaven.com/a/tree_stump_01",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    usage: "Model tunggul (dipotong rata, lingkar tahun prosedural, tekstur di-bake)",
  },
  {
    name: "Misty Pines (HDRI)",
    author: "Greg Zaal — Poly Haven",
    url: "https://polyhaven.com/a/misty_pines",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    usage: "Pencahayaan lingkungan (diperkecil & di-host sendiri)",
  },
  { name: "three.js", author: "three.js authors", url: "https://threejs.org", license: "MIT", usage: "Render 3D" },
  { name: "React Three Fiber & drei", author: "Poimandres", url: "https://github.com/pmndrs/react-three-fiber", license: "MIT", usage: "3D di React" },
  {
    name: "GSAP + ScrollTrigger",
    author: "GreenSock / Webflow",
    url: "https://gsap.com",
    license: "GSAP Standard License",
    licenseUrl: "https://gsap.com/standard-license/",
    usage: "Timeline gerak mengikuti scroll",
  },
  { name: "Blender", author: "Blender Foundation", url: "https://www.blender.org", license: "GPL (alat, bukan bagian situs)", usage: "Pengolahan & render aset offline" },
  { name: "Plus Jakarta Sans", author: "Tokotype", url: "https://fonts.google.com/specimen/Plus+Jakarta+Sans", license: "SIL Open Font License 1.1", usage: "Tipografi" },
];
