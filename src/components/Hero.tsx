import { lazy, Suspense, useEffect, useRef } from 'react';
import { profile } from '../data/profile';
import { gsap } from '../lib/gsap';
import { isReducedMotion } from '../lib/utils';
import { scrollToId } from '../lib/scroll';
import { watchSpan } from '../lib/scroll-engine';
import { ArrowDown, ArrowUpRight } from './icons';

// Three.js is heavy; load it as a separate chunk so the first paint and the
// rest of the page are not blocked by WebGL initialisation.
const HeroSculpture = lazy(() => import('./three/HeroSculpture'));

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = heroRef.current;
    if (!element) return;
    return watchSpan(element);
  }, []);

  useEffect(() => {
    if (isReducedMotion()) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      timeline
        .from('.hero__eyebrow', { opacity: 0, y: 16, duration: 0.8 })
        .from(
          '.hero__title .line',
          {
            opacity: 0,
            y: 34,
            duration: 1.05,
            stagger: 0.11,
          },
          '-=0.15',
        )
        .from('.hero__lede', { opacity: 0, y: 22, duration: 0.9 }, '-=0.55')
        .from(
          '.hero__actions .btn',
          { opacity: 0, y: 24, duration: 0.8, stagger: 0.12 },
          '-=0.45',
        )
        .from('.hero__meta > *', { opacity: 0, y: 18, duration: 0.7, stagger: 0.09 }, '-=0.25')
        .from('.hero__visual > .hero__orbit', { opacity: 0, duration: 1.1, stagger: 0.16 }, '-=0.2');
    });
    return () => context.revert();
  }, []);

  return (
    <section className="hero" id="top" data-tone="light" aria-labelledby="hero-title" ref={heroRef}>
      <div className="hero__wash" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow">
            <span className="pulse-dot" aria-hidden="true" />
            Independent web developer <span className="hero__sep">/</span> {profile.location}
          </p>

          <h1 className="hero__title" id="hero-title">
            <span className="line">I build digital</span>
            <span className="line">experiences that</span>
            <span className="line">make brands</span>
            <span className="line">
              <em>impossible</em> to ignore.
            </span>
          </h1>

          <p className="hero__lede">
            Independent freelance web developer crafting immersive, high-performance websites for
            ambitious brands, businesses, and people.
          </p>

          <div className="hero__actions">
            <a
              className="btn btn--acid"
              href="#contact"
              data-magnetic
              onClick={(event) => {
                event.preventDefault();
                scrollToId('contact');
              }}
            >
              <span className="btn__inner">
                <span>Let&rsquo;s build something</span>
                <ArrowUpRight size={18} />
              </span>
            </a>
            <a
              className="btn btn--ghost"
              href="#work"
              onClick={(event) => {
                event.preventDefault();
                scrollToId('work');
              }}
            >
              <span className="btn__inner">
                <span>Explore my work</span>
                <ArrowDown size={18} />
              </span>
            </a>
          </div>

          <div className="hero__meta">
            <div className="hero__identity">
              <span className="mono-label">Name</span>
              <span className="hero__name">{profile.name}</span>
            </div>
            <div className="hero__identity hero__identity--role">
              <span className="mono-label">Role</span>
              <span className="hero__role">{profile.role}</span>
            </div>
            <div className="hero__availability">
              <span className="pulse-dot" aria-hidden="true" />
              {profile.availability}
            </div>
          </div>
        </div>

        <div
          className="hero__visual"
          role="img"
          aria-label="An abstract three-dimensional sculpture of interlocking chrome and wireframe forms with a lime accent, floating against a warm paper field."
        >
          <div className="hero__orbit hero__orbit--one" aria-hidden="true" />
          <div className="hero__orbit hero__orbit--two" aria-hidden="true" />
          <div className="hero__labels" aria-hidden="true">
            <span className="hero-label hero-label--a" style={{ animationDelay: '0s' }}>
              Three.js / Sculpture
            </span>
            <span className="hero-label hero-label--b" style={{ animationDelay: '1.4s' }}>
              GSAP / Choreography
            </span>
            <span className="hero-label hero-label--c" style={{ animationDelay: '2.8s' }}>
              React / Interface
            </span>
          </div>
          <Suspense fallback={null}>
            <HeroSculpture />
          </Suspense>
          <span className="hero__visual-index mono-label" aria-hidden="true">
            Sculpture / 01
          </span>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span className="hero__scroll-line" />
        <span className="mono-label">Scroll</span>
      </div>
    </section>
  );
}
