import { useEffect, useRef, useState } from 'react';
import { processStages } from '../data/process';
import { cn } from '../lib/utils';
import { Reveal } from '../lib/reveal';
import { SectionHead } from './SectionHead';

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const steps = Array.from(section.querySelectorAll<HTMLElement>('.process-step'));
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const value = clamp((window.scrollY - sectionTop) / distance, 0, 1);
      setProgress(value);

      const center = window.scrollY + window.innerHeight * 0.52;
      let next = 0;
      steps.forEach((step, index) => {
        const top = step.getBoundingClientRect().top + window.scrollY;
        if (top <= center) next = index;
      });
      setActiveStage((current) => (current === next ? current : next));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      className="section process"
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
              <span style={{ transform: `scaleX(${progress})` }} />
            </div>
            <span className="process__rail-percent mono-label">
              {String(Math.round(progress * 100)).padStart(2, '0')}%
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
                className={cn('process-step', activeStage === index && 'is-active')}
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
