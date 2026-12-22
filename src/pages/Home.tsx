import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { homeMeta } from "../lib/routeMeta";
import { Hero } from "../sections/Hero";
import { Work } from "../sections/Work";
import { About } from "../sections/About";
import { Skills } from "../sections/Skills";
import { Experience } from "../sections/Experience";
import { GitHub } from "../sections/GitHub";
import { Contact } from "../sections/Contact";

export default function Home() {
  useDocumentMeta(homeMeta());

  return (
    <>
      <Hero />
      <Work />
      <About />
      <Skills />
      <Experience />
      <GitHub />
      <Contact />
    </>
  );
}
