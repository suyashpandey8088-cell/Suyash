import { useEffect, useRef } from 'react';
import { processStages } from '../data/process';
import { watchSection } from '../lib/scroll-engine';
import { cn } from '../lib/utils';
import { Reveal } from '../lib/reveal';
import { SectionHead } from './SectionHead';

export function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const steps = Array.from(section.querySelectorAll<HTMLElement>('.process-step'));

    return watchSection(section, (progress) => {
      if (percentRef.current) {
        percentRef.current.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
      }
      const next = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      steps.forEach((step, index) => step.classList.toggle('is-active', index === next));
    });
  }, []);

  return (
    <section
      className="section process section--progress"
      id="process"
      data-tone="light"
      aria-labelledby="process-title"
      ref={sectionRef}
    >
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="05 — Process"
            title={
              <>
                A process
                <br />
                <em>built around you.</em>
              </>
            }
            intro="Five stages, each with a clear purpose. The sequence keeps decisions grounded in your objectives and gives you a defined point of review at every step."
            meta={
              <span className="section-index">
                <span className="section-index__current">05</span>
                <span className="section-index__total">Stages</span>
              </span>
            }
          />
        </Reveal>

        <div className="process__layout">
          <aside className="process__rail" aria-label="Development process progress">
            <span className="mono-label">Workflow</span>
            <span className="process__rail-number">05</span>
            <span className="process__rail-label">stages</span>
            <div className="process__bar" aria-hidden="true">
              <span />
            </div>
            <span className="process__rail-percent mono-label" ref={percentRef}>
              00%
            </span>
            <p className="process__rail-note">
              A structured path from first conversation to launch — with room for the project to
              teach you something along the way.
            </p>
          </aside>

          <div className="process__steps">
            {processStages.map((stage, index) => (
              <article
                key={stage.index}
                className={cn('process-step', index === 0 && 'is-active')}
              >
                <div className="process-step__number">
                  <span className="mono-label">Stage</span>
                  <span>{stage.index}</span>
                </div>
                <div className="process-step__content">
                  <Reveal delay={index * 60}>
                    <p className="eyebrow">Stage {stage.index}</p>
                    <h3>{stage.title}</h3>
                    <p className="process-step__description">{stage.description}</p>
                  </Reveal>
                  <ul className="process-step__deliverables">
                    {stage.deliverables.map((deliverable) => (
                      <li key={deliverable}>{deliverable}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
