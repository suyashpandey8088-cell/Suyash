import { profile } from '../data/profile';
import { scrollToId } from '../lib/scroll';
import { ArrowUpRight, Mail } from './icons';
import { Reveal } from '../lib/reveal';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" id="site-footer" data-tone="dark">
      <div className="container">
        <Reveal>
        <div className="footer__top">
          <a
            className="footer__wordmark"
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              scrollToId('top');
            }}
          >
            <span className="footer__name">Suyash</span>
            <span className="footer__last">Pandey</span>
          </a>

          <div className="footer__columns">
            <div className="footer__column">
              <p className="mono-label">Navigate</p>
              <ul>
                <li><a href="#about" onClick={(event) => { event.preventDefault(); scrollToId('about'); }}>About</a></li>
                <li><a href="#services" onClick={(event) => { event.preventDefault(); scrollToId('services'); }}>Services</a></li>
                <li><a href="#work" onClick={(event) => { event.preventDefault(); scrollToId('work'); }}>Work</a></li>
                <li><a href="#contact" onClick={(event) => { event.preventDefault(); scrollToId('contact'); }}>Contact</a></li>
              </ul>
            </div>
            <div className="footer__column">
              <p className="mono-label">Elsewhere</p>
              <ul>
                <li><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
                <li><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
                <li><a href={`mailto:${profile.email}`}><Mail size={15} /> Email</a></li>
              </ul>
            </div>
            <div className="footer__column footer__column--status">
              <p className="mono-label">Availability</p>
              <p className="footer__status">
                <span className="pulse-dot" aria-hidden="true" />
                {profile.availability}
              </p>
              <a className="footer__cta" href="#contact" onClick={(event) => { event.preventDefault(); scrollToId('contact'); }}>
                Start a project
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
        </Reveal>

        <Reveal delay={120}>
        <div className="footer__bottom">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <p className="footer__built">Designed and built by {profile.name}.</p>
          <a href="#top" onClick={(event) => { event.preventDefault(); scrollToId('top'); }}>
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
        </Reveal>
      </div>
    </footer>
  );
}
