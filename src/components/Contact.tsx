import { useState } from 'react';
import { profile } from '../data/profile';
import { ContactForm } from './ContactForm';
import { ArrowUpRight, Copy, Github, Linkedin, Mail } from './icons';
import { Reveal } from '../lib/reveal';
import { useSectionProgress } from '../lib/use-section-progress';

export function Contact() {
  const [copied, setCopied] = useState(false);
  const sectionRef = useSectionProgress<HTMLElement>();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access can be denied; the address remains selectable.
    }
  };

  return (
    <section className="section contact section--progress" id="contact" data-tone="dark" aria-labelledby="contact-title" ref={sectionRef}>
      <div className="container contact__grid">
        <div className="contact__intro">
          <Reveal>
            <p className="eyebrow">09 — Contact</p>
            <h2 id="contact-title">
              Have an idea?
              <br />
              <em>Let&rsquo;s make it real.</em>
            </h2>
            <p className="contact__lede">
              Whether you&rsquo;re launching a new business, building your personal brand, or looking
              to transform your existing website, I&rsquo;d love to hear about your project.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="contact__links">
              <a href={`mailto:${profile.email}`} className="contact__email">
                <Mail size={18} />
                <span>{profile.email}</span>
              </a>
              <div className="contact__socials">
                <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
                  <Linkedin />
                </a>
                <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
                  <Github />
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={240}>
            <div className="contact__availability">
              <span className="pulse-dot" aria-hidden="true" />
              <div>
                <p className="mono-label">Currently</p>
                <p>{profile.availability}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={360}>
            <div className="contact__notes">
              <p className="mono-label">A useful enquiry includes</p>
              <ul>
                <li>A short description of the brand or idea</li>
                <li>The outcome you need — launches, enquiries, sign-ups</li>
                <li>Any timing or scope constraints</li>
              </ul>
            </div>
          </Reveal>

        </div>

        <div className="contact__form-wrap">
          <div className="contact__arrow" aria-hidden="true">
            <span className="contact__arrow-ring" />
            <ArrowUpRight size={54} />
          </div>
          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
          <Reveal delay={220}>
            <div className="contact__direct">
              <p className="mono-label">Prefer email?</p>
              <p>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <button type="button" className="copy-button" onClick={() => void copyEmail()}>
                  <Copy size={14} />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </p>
              <p className="contact__direct-note">
                {profile.location} · Working with clients across time zones
              </p>
            </div>
          </Reveal>
        </div>
      </div>

    </section>
  );
}
