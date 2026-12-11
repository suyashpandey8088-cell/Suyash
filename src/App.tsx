import { useEffect, useState } from 'react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Cursor } from './components/Cursor';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { MobileMenu } from './components/MobileMenu';
import { Nav } from './components/Nav';
import { Process } from './components/Process';
import { ScrollProgress } from './components/ScrollProgress';
import { Services } from './components/Services';
import { Tech } from './components/Tech';
import { Testimonials } from './components/Testimonials';
import { Work } from './components/Work';
import { Why } from './components/Why';
import { initLenis, scrollToId, stopLenis } from './lib/scroll';
import { startScrollEngine } from './lib/scroll-engine';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const stopEngine = startScrollEngine();
    initLenis();
    const hash = window.location.hash;
    if (hash.length > 1) {
      window.setTimeout(() => scrollToId(hash.slice(1)), 650);
    }
    return () => {
      stopEngine();
      stopLenis();
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Cursor />
      <ScrollProgress />
      <Nav menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((open) => !open)} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Work />
        <Process />
        <Tech />
        <Why />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
