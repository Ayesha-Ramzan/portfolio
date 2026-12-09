import About from "@/components/About";
import Certificates from "@/components/Certificates";
import ChatBot from "@/components/ChatBot";
import Contact, { Footer } from "@/components/Contact";
import Cursor from "@/components/Cursor";
import Education from "@/components/Education";
import Experience from "@/components/Experience";
import Hero from "@/components/Hero";
import Jump from "@/components/Jump";
import Loader from "@/components/Loader";
import Marketplaces from "@/components/Marketplaces";
import Nav from "@/components/Nav";
import PauseOffscreen from "@/components/PauseOffscreen";
import Projects from "@/components/Projects";
import Services from "@/components/Services";
import Skills from "@/components/Skills";
import Testimonials from "@/components/Testimonials";
import ToTop from "@/components/ToTop";

export default function Home() {
  return (
    <>
      <Loader />
      <Nav />
      <main className="relative">
        <Hero />
        <About />
        <Education />
        <Certificates />
        <Skills />
        <Projects />
        <Experience />
        <Services />
        <Testimonials />
        <Marketplaces />
        <Contact />
      </main>
      <Footer />
      <ChatBot />
      <ToTop />
      <Jump />
      <Cursor />
      <PauseOffscreen />
    </>
  );
}
