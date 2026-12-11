import { techItems } from '../data/tech';
import { Reveal } from '../lib/reveal';
import { ArrowUpRight } from './icons';
import { SectionHead } from './SectionHead';
import { useSectionProgress } from '../lib/use-section-progress';

function TechItemCard({ item, index }: { item: (typeof techItems)[number]; index: number }) {
  return (
    <Reveal delay={index * 45} className="tech-item">
      <span className="tech-item__index mono-label">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="tech-item__category mono-label">{item.category}</span>
      <h3>{item.name}</h3>
      <p>{item.note}</p>
    </Reveal>
  );
}

export function Tech() {
  const sectionRef = useSectionProgress<HTMLElement>();
  return (
    <section className="section tech section--progress" id="tech" data-tone="dark" aria-labelledby="tech-title" ref={sectionRef}>
      <div className="tech__watermark" aria-hidden="true">
        STACK
      </div>
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="06 — Technology & capabilities"
            title={
              <>
                The tools
                <br />
                <em>behind the work.</em>
              </>
            }
            intro="A practical toolkit, not a checklist. The technologies below are the ones I use when a project calls for them — chosen for clarity, performance and maintainability."
            meta={
              <span className="section-index">
                <span className="section-index__current">
                  {techItems.length.toString().padStart(2, '0')}
                </span>
                <span className="section-index__total">Capabilities</span>
              </span>
            }
          />
        </Reveal>

        <div className="tech__grid">
          {techItems.map((item, index) => (
            <TechItemCard key={item.name} item={item} index={index} />
          ))}
        </div>

        <div className="tech__foot">
          <p>
            The through-line is not a framework. It is the same attention to structure, pacing and
            detail — applied to whatever medium the project needs.
          </p>
          <a
            className="text-link"
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            Start a conversation
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
