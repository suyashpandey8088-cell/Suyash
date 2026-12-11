import { whyPoints } from '../data/why';
import { Reveal } from '../lib/reveal';
import { ArrowUpRight } from './icons';
import { useSectionProgress } from '../lib/use-section-progress';

export function Why() {
  const sectionRef = useSectionProgress<HTMLElement>();
  return (
    <section className="section why section--progress" id="why" data-tone="acid" aria-labelledby="why-title" ref={sectionRef}>
      <div className="why__wash" aria-hidden="true" />
      <div className="why__watermark" aria-hidden="true">
        WHY
      </div>
      <div className="container why__inner">
        <div className="why__intro">
          <p className="eyebrow">07 — Why work with me</p>
          <h2 id="why-title">
            Built with
            <br />
            <em>intention.</em>
          </h2>
          <p className="why__lede">
            A considered process, honest communication and a focus on the details that make a
            digital product feel inevitable.
          </p>
        </div>

        <div className="why__points">
          {whyPoints.map((point, index) => (
            <Reveal key={point.index} delay={index * 55} className="why__point">
              <span className="why__point-index mono-label">{point.index}</span>
              <h3>{point.title}</h3>
              <p>{point.description}</p>
            </Reveal>
          ))}
        </div>

        <div className="why__cta">
          <p className="mono-label">Ready when you are</p>
          <a className="btn btn--ink" href="#contact" onClick={(event) => {
            event.preventDefault();
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}>
            <span className="btn__inner">
              <span>Start a project</span>
              <ArrowUpRight size={18} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
