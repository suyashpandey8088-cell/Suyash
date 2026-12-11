import { useEffect, useState } from 'react';
import { profile } from '../data/profile';
import { scrollToId } from '../lib/scroll';
import { cn } from '../lib/utils';
import { ArrowUpRight, Menu } from './icons';

const links = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'process', label: 'Process' },
  { id: 'tech', label: 'Tech' },
  { id: 'contact', label: 'Contact' },
];

type NavProps = {
  menuOpen: boolean;
  onToggleMenu: () => void;
};

export function Nav({ menuOpen, onToggleMenu }: NavProps) {
  const [active, setActive] = useState('top');

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          setActive(id);
        }
      },
      {
        rootMargin: '-45% 0px -50% 0px',
        threshold: 0,
      },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setActive(id);
    scrollToId(id);
  };

  return (
    <header className="site-nav" id="site-nav">
      <div className="container nav-inner">
        <a
          className="brand"
          href="#top"
          aria-label={`${profile.name} — back to top`}
          onClick={(event) => {
            event.preventDefault();
            scrollToId('top');
          }}
        >
          <span className="brand__mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="brand__text">
            <span className="brand__first">Suyash</span>
            <span className="brand__last">Pandey</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={cn('nav-link', active === link.id && 'is-active')}
              aria-current={active === link.id ? 'location' : undefined}
              onClick={(event) => handleClick(event, link.id)}
            >
              <span className="nav-link__dot" aria-hidden="true" />
              <span>{link.label}</span>
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <span className="nav-status">
            <span className="pulse-dot" aria-hidden="true" />
            Available
          </span>
          <a
            className="btn btn--acid btn--small nav-cta"
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              scrollToId('contact');
            }}
          >
            Start a project
            <ArrowUpRight size={15} />
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={onToggleMenu}
          >
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}
