import { tapes } from "@content/data";
import { About } from "@/components/scrapbook/About";
import { Contact } from "@/components/scrapbook/Contact";
import { Hero } from "@/components/scrapbook/Hero";
import { Tape } from "@/components/scrapbook/Tape";
import { Work } from "@/components/scrapbook/Work";

export default function Home() {
  return (
    <>
      <Hero />
      <Tape items={tapes.hero} tone="a2" />
      <About />
      <Tape items={tapes.about} tone="a3" reverse />
      <Work />
      <Tape items={tapes.contact} tone="a1" />
      <Contact />
    </>
  );
}
