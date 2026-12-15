import { SITE } from "@/data/site";
// The one-page portfolio. Sections appear in the same order as the prototype.
import Nav from "@/components/layout/Nav";
import Hero from "@/components/hero/Hero";
import Process from "@/components/sections/Process";
import Showcase from "@/components/work/Showcase";
import Experience from "@/components/sections/Experience";
import Services from "@/components/sections/Services";
import Skills from "@/components/sections/Skills";
import About from "@/components/sections/About";
// import Blog from "@/components/sections/Blog"; // product phase 2
import Contact from "@/components/sections/Contact";
import Footer from "@/components/layout/Footer";
import PageEffects from "@/components/effects/PageEffects";

export default function Home() {
  return (
    <>
      <a href="#main" className="sr">{SITE.skipLink}</a>
      <Nav />
      <main id="main">
        <Hero />
        <Process />
        <Showcase />
        <Experience />
        <Services />
        <Skills />
        <About />
        {/* <Blog /> */}
        <Contact />
      </main>
      <Footer />
      <PageEffects />
    </>
  );
}
