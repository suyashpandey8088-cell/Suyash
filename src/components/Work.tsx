import { useEffect, useRef, useState } from 'react';
import { projects } from '../data/projects';
import { scrollToPosition } from '../lib/scroll';
import { useMediaQuery } from '../lib/use-media-query';
import { clamp01, watchSection } from '../lib/scroll-engine';
import { cn } from '../lib/utils';
import { ArrowUpRight, External } from './icons';
import { Reveal } from '../lib/reveal';
import { SectionHead } from './SectionHead';

const liveCount = projects.filter((project) => project.status === 'live').length;
const conceptCount = projects.filter((project) => project.status === 'concept').length;

function ProjectLinks({ project }: { project: (typeof projects)[number] }) {
  if (project.links.length) {
    return (
      <div className="project__links">
        {project.links.map((link) => (
          <a
            key={`${link.label}-${link.url}`}
            className="project__link"
            href={link.url}
            target="_blank"
            rel="noreferrer"
            data-cursor-label="Open link"
          >
            {link.label}
            <External size={14} />
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="project__links">
      <span className="project__link project__link--muted">Case study in progress</span>
      <a
        className="project__link"
        href="#contact"
        onClick={(event) => {
          event.preventDefault();
          const contact = document.getElementById('contact');
          scrollToPosition(
            contact ? window.scrollY + contact.getBoundingClientRect().top : window.scrollY,
            1200,
          );
        }}
      >
        Discuss a similar project
        <ArrowUpRight size={14} />
      </a>
    </div>
  );
}

function ProjectSlide({
  project,
  active,
}: {
  project: (typeof projects)[number];
  active: boolean;
}) {
  return (
    <article
      className={cn('work-slide', project.visualSide === 'right' && 'work-slide--reverse', active && 'work-slide--active')}
      aria-label={`${project.index} — ${project.title}`}
    >
      <div className="work-slide__visual">
        <div className="work-slide__frame">
          <picture>
            {project.image.webp ? (
              <source type="image/webp" srcSet={project.image.webp} />
            ) : null}
            <img
              src={project.image.src}
              alt={project.image.alt}
              style={{ objectPosition: project.image.position ?? 'center' }}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className="work-slide__scrim" aria-hidden="true" />
          <span className="work-slide__index">{project.index}</span>
          <span className={cn('status-badge', project.status === 'live' && 'status-badge--live')}>
            {project.status === 'live' ? 'Live product' : 'Concept'}
          </span>
          <span className="work-slide__meta mono-label">
            {project.category.split('·')[0]?.trim()}
          </span>
        </div>
      </div>

      <div className="work-slide__details">
        <p className="eyebrow">Project {project.index}</p>
        <h3 className="work-slide__title">{project.title}</h3>
        <p className="work-slide__summary">{project.summary}</p>
        <p className="work-slide__description">{project.description}</p>

        {project.highlights?.length ? (
          <ul className="work-slide__highlights">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        ) : null}

        <div className="work-slide__stack">
          <span className="mono-label">Stack</span>
          <ul>
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <ProjectLinks project={project} />
        {project.note ? <p className="work-slide__note">{project.note}</p> : null}
      </div>
    </article>
  );
}

export function Work() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slidesRef = useRef<Array<HTMLDivElement | null>>([]);
  const [active, setActive] = useState(0);
  const desktop = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    if (!desktop) {
      setActive(0);
      return;
    }

    const slides = Array.from(gallery.querySelectorAll<HTMLElement>('.work-slide-slot'));
    const track = trackRef.current;
    const lastIndex = Math.max(1, projects.length - 1);
    let zoomed = -1;

    return watchSection(gallery, (progress) => {
      if (track) track.style.transform = `translate3d(${-progress * lastIndex * 100}%, 0, 0)`;
      const next = Math.round(progress * lastIndex);
      setActive((current) => (current === next ? current : next));
      if (next !== zoomed) {
        if (zoomed >= 0) slides[zoomed]?.style.setProperty('--zoom', '0');
        zoomed = next;
      }
      slides[zoomed]?.style.setProperty('--zoom', clamp01(progress * lastIndex - zoomed).toFixed(3));
    });
  }, [desktop]);

  useEffect(() => {
    document.querySelectorAll<HTMLElement>('.work-slide-slot').forEach((slot, index) => {
      const slide = slot.querySelector<HTMLElement>('.work-slide');
      if (!slide) return;
      if (desktop && index !== active) {
        slide.setAttribute('inert', '');
      } else {
        slide.removeAttribute('inert');
      }
    });
  }, [active, desktop]);

  const goTo = (index: number) => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const top = window.scrollY + gallery.getBoundingClientRect().top;
    const distance = Math.max(1, gallery.offsetHeight - window.innerHeight);
    scrollToPosition(top + (index / Math.max(1, projects.length - 1)) * distance, 1300);
  };

  return (
    <section className="section work" id="work" data-tone="light" aria-labelledby="work-title">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="04 — Selected work"
            title={
              <>
                Work with
                <br />
                <em>a point of view.</em>
              </>
            }
            intro="A selection of projects spanning privacy tooling, brand websites and interactive experiences. Each case study documents the problem, the thinking and the craft behind the build."
            meta={
              <span className="section-index">
                <span className="section-index__current">{projects.length.toString().padStart(2, '0')}</span>
                <span className="section-index__total">
                  {liveCount} live / {conceptCount} concept
                </span>
              </span>
            }
          />
        </Reveal>
      </div>

      <div className="container work__gallery" ref={galleryRef}>
        <div className="work-sticky">
          <div className="work-track" ref={trackRef}>
            {projects.map((project, index) => (
              <div
                key={project.id}
                className="work-slide-slot"
                ref={(element) => {
                  slidesRef.current[index] = element;
                }}
              >
                <ProjectSlide project={project} active={active === index} />
              </div>
            ))}
          </div>

          <div className="work-progress" aria-label="Project navigation">
            <div className="work-progress__rail" aria-hidden="true">
              {projects.map((project) => (
                <span key={project.id} className="work-progress__segment" />
              ))}
            </div>
            <div className="work-progress__dots">
              {projects.map((project, index) => (
                <button
                  key={project.id}
                  type="button"
                  className={cn('work-progress__dot', active === index && 'is-active')}
                  aria-label={`Go to project ${index + 1}: ${project.title}`}
                  aria-current={active === index ? 'true' : undefined}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
            <span className="work-progress__count mono-label">
              {String(active + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </span>
          </div>

          <p className="work-hint mono-label" aria-hidden="true">
            Scroll to travel <span>/</span>
          </p>
        </div>
      </div>
    </section>
  );
}
