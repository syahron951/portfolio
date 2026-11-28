import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Journey from "@/components/sections/Journey";
import Work from "@/components/sections/Work";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Journey />
      <Work />
      <Skills />
      <Contact />
    </>
  );
}
