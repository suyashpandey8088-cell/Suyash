import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile';
import { stats } from '../data/stats';
import { useAnimatedNumber } from '../lib/use-animated-number';
import { Reveal } from '../lib/reveal';
import { watchSpan } from '../lib/scroll-engine';

function Stat({ value, label, detail }: (typeof stats)[number]) {
  const [active, setActive] = useState(false);
  const count = useAnimatedNumber(value, active);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="about__stat" ref={ref}>
      <span className="about__stat-value">{String(count).padStart(2, '0')}</span>
      <span className="about__stat-label">{label}</span>
      <span className="about__stat-detail">{detail}</span>
    </div>
  );
}

export function About() {
  const visualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = visualRef.current;
    if (!element) return;
    return watchSpan(element);
  }, []);

  return (
    <section className="section about section--progress" id="about" data-tone="light" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__visual" ref={visualRef}>
          <div className="portrait" data-tone="dark" role="img" aria-label="An abstract monogram portrait of Suyash Pandey: large initials framed by concentric rings and a lime accent line.">
            <div className="portrait__wash" aria-hidden="true" />
            <svg className="portrait__rings" viewBox="0 0 600 760" aria-hidden="true">
              <circle cx="300" cy="380" r="300" />
              <circle cx="300" cy="380" r="252" />
              <circle cx="300" cy="380" r="196" />
              <circle cx="300" cy="380" r="128" />
              <path d="M300 60v640M60 380h480" />
            </svg>
            <span className="portrait__monogram" aria-hidden="true">
              SP
            </span>
            <span className="portrait__index mono-label">Portrait / 01</span>
            <div className="portrait__caption">
              <span>{profile.name}</span>
              <span>Independent developer</span>
            </div>
          </div>
          <div className="about__chips" aria-hidden="true">
            <span className="floating-chip floating-chip--one">React</span>
            <span className="floating-chip floating-chip--two">Three.js</span>
            <span className="floating-chip floating-chip--three">GSAP</span>
            <span className="floating-chip floating-chip--four">TypeScript</span>
          </div>
        </div>

        <div className="about__content">
          <Reveal>
            <p className="eyebrow">01 — About</p>
            <h2 className="about__title" id="about-title">
              Not just websites.
              <br />
              <em>Digital experiences.</em>
            </h2>
          </Reveal>

          <div className="about__copy">
            <Reveal delay={120}>
              <p>
                I&rsquo;m Suyash Pandey, an independent freelance web developer passionate about
                transforming ideas into powerful digital experiences.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <p>
                I combine design, technology, creativity, and attention to detail to build websites
                that don&rsquo;t just look impressive but also deliver meaningful experiences.
              </p>
            </Reveal>
            <Reveal delay={360}>
              <p>
                From business websites and personal portfolios to interactive digital experiences, I
                focus on creating products that help brands stand out.
              </p>
            </Reveal>
          </div>

          <div className="about__stats" aria-label="Verified counts">
            {stats.map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
