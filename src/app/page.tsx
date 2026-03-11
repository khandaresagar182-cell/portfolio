import ScrollytellingHero from "@/components/ScrollyCanvas";
import Projects from "@/components/Projects";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      {/* Scroll-linked canvas animation with integrated text overlay */}
      <ScrollytellingHero />

      {/* Projects section — below the 500vh scroll area */}
      <Projects />

      {/* Footer */}
      <Footer />
    </main>
  );
}
