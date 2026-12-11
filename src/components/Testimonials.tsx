import { testimonials } from '../data/testimonials';
import { Reveal } from '../lib/reveal';

export function Testimonials() {
  if (!testimonials.length) return null;

  return (
    <section className="section testimonials" id="testimonials" data-tone="light" aria-labelledby="testimonials-title">
      <div className="container">
        <Reveal>
          <div className="testimonials__head">
            <div>
              <p className="eyebrow">08 — Client feedback</p>
              <h2 id="testimonials-title">
                In their
                <br />
                <em>words.</em>
              </h2>
            </div>
            <p className="testimonials__intro">
              Feedback is published only with permission, and only after a project has been
              delivered.
            </p>
          </div>
        </Reveal>

        <div className="testimonials__grid">
          {testimonials.map((item, index) => (
            <Reveal key={`${item.name}-${index}`} delay={index * 90} className="testimonial">
              <div className="testimonial__mark" aria-hidden="true">
                &ldquo;
              </div>
              {item.photoUrl ? (
                <img className="testimonial__photo" src={item.photoUrl} alt={`${item.name} portrait`} loading="lazy" />
              ) : null}
              <blockquote>{item.quote}</blockquote>
              <footer className="testimonial__footer">
                <span className="testimonial__name">{item.name}</span>
                <span className="testimonial__company">
                  {[item.company, item.project].filter(Boolean).join(' · ')}
                </span>
              </footer>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
