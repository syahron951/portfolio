import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Journey from "@/components/sections/Journey";
import Work from "@/components/sections/Work";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";
import IslandBackdrop from "@/components/island/IslandBackdrop";
import FogBand from "@/components/sections/FogBand";
import { existsSync } from "node:fs";
import path from "node:path";

// Model Quaternius dipakai bila pipeline sudah menghasilkan island.glb; selain itu pulau prosedural.
const hasModels = existsSync(path.join(process.cwd(), "public/island/island.glb"));

export default function HomePage() {
  return (
    <>
      <IslandBackdrop hasModels={hasModels} />
      <Hero />
      <About />
      <FogBand />
      <Journey />
      <Work />
      <Skills />
      <Contact />
    </>
  );
}
