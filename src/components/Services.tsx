import { useEffect, useRef, useState } from 'react';
import { services } from '../data/services';
import { useAnimatedNumber } from '../lib/use-animated-number';
import { cn } from '../lib/utils';
import { scrollToId } from '../lib/scroll';
import { ArrowUpRight } from './icons';
import { Reveal } from '../lib/reveal';
import { SectionHead } from './SectionHead';
import { useSectionProgress } from '../lib/use-section-progress';

function ServiceGlyph({ variant }: { variant: number }) {
  switch (variant) {
    case 1:
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <rect x="18" y="34" width="84" height="14" rx="7" />
          <rect x="18" y="58" width="58" height="14" rx="7" />
          <rect x="18" y="82" width="72" height="14" rx="7" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="48" />
          <circle cx="60" cy="60" r="34" />
          <circle cx="60" cy="60" r="18" />
          <circle cx="60" cy="60" r="5" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {Array.from({ length: 25 }).map((_, index) => {
            const row = Math.floor(index / 5);
            const column = index % 5;
            return <circle key={index} cx={30 + column * 18} cy={30 + row * 18} r={1.6} />;
          })}
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <rect x="26" y="34" width="68" height="52" rx="2" />
          <rect x="44" y="52" width="68" height="52" rx="2" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <path d="M18 78 34 42l16 36 14-54 38 96" />
          <circle cx="34" cy="42" r="4" />
          <circle cx="50" cy="78" r="4" />
          <circle cx="64" cy="24" r="4" />
          <circle cx="102" cy="120" r="4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="46" />
          <path d="M60 14v92M14 60h92" />
          <path d="M31 31a46 46 0 0 1 58 58M89 31a46 46 0 0 1-58 58" />
        </svg>
      );
  }
}

function ServiceCard({ service, index }: { service: (typeof services)[number]; index: number }) {
  const [active, setActive] = useState(false);
  const count = useAnimatedNumber(Number(service.index), active);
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
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={ref}
      className={cn('service-card', active && 'is-in')}
      data-variant={service.glyph}
      style={{ '--i': index } as React.CSSProperties}
    >
      <div className="service-card__top">
        <span className="service-card__kicker">Service {service.index}</span>
        <span className="service-card__number" aria-hidden="true">
          {String(count).padStart(2, '0')}
        </span>
      </div>
      <h3 className="service-card__title">{service.title}</h3>
      <p className="service-card__description">{service.description}</p>
      <div className="service-card__foot">
        <span className="service-card__link">
          Discuss this service
          <ArrowUpRight size={15} />
        </span>
        <div className="service-card__glyph" aria-hidden="true">
          <ServiceGlyph variant={service.glyph} />
        </div>
      </div>
      <ul className="service-card__tags" aria-label="Typical deliverables">
        {service.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </article>
  );
}

export function Services() {
  const sectionRef = useSectionProgress<HTMLElement>();
  return (
    <section className="section services section--progress" id="services" data-tone="dark" aria-labelledby="services-title" ref={sectionRef}>
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="02 — Services"
            title={
              <>
                What I can
                <br />
                build for you.
              </>
            }
            intro="A focused set of disciplines, each shaped around the outcome the project needs — whether a first site, a new product launch or a complete digital refresh."
            meta={
              <span className="section-index">
                <span className="section-index__current">06</span>
                <span className="section-index__total">Services</span>
              </span>
            }
          />
        </Reveal>

        <div className="services__grid">
          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </div>

        <p className="services__note">
          Not sure which discipline fits?{' '}
          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              scrollToId('contact');
            }}
          >
            Describe the project
            <ArrowUpRight size={14} />
          </a>{' '}
          and I&rsquo;ll point you to the right starting point.
        </p>
      </div>
    </section>
  );
}
