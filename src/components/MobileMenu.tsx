import { useEffect, useRef } from 'react';
import { profile } from '../data/profile';
import { scrollToId } from '../lib/scroll';
import { cn } from '../lib/utils';
import { Close, ArrowUpRight } from './icons';

const links = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'process', label: 'Process' },
  { id: 'tech', label: 'Tech' },
  { id: 'contact', label: 'Contact' },
];

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const body = document.body;
    const main = document.getElementById('main');
    const footer = document.getElementById('site-footer');
    const nav = document.getElementById('site-nav');

    root.classList.add('menu-open');
    if (main) main.setAttribute('inert', '');
    if (footer) footer.setAttribute('inert', '');
    if (nav) nav.setAttribute('inert', '');

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute('hidden'));

      if (!focusables.length) {
        event.preventDefault();
        closeRef.current?.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    body.style.overflow = 'hidden';

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      root.classList.remove('menu-open');
      body.style.overflow = '';
      if (main) main.removeAttribute('inert');
      if (footer) footer.removeAttribute('inert');
      if (nav) nav.removeAttribute('inert');
      previousFocus.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    onClose();
    window.setTimeout(() => scrollToId(id), 260);
  };

  return (
    <div
      className="mobile-menu"
      id="mobile-menu"
      data-tone="dark"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      ref={dialogRef}
    >
      <div className="mobile-menu__wash" aria-hidden="true" />
      <header className="mobile-menu__bar container">
        <span className="brand brand--light">
          <span className="brand__mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="brand__text">
            <span className="brand__first">Suyash</span>
            <span className="brand__last">Pandey</span>
          </span>
        </span>
        <button ref={closeRef} type="button" className="menu-close" onClick={onClose} aria-label="Close menu">
          <Close />
        </button>
      </header>

      <div className="container mobile-menu__body">
        <p className="eyebrow mobile-menu__eyebrow">Navigation / {links.length.toString().padStart(2, '0')}</p>
        <nav aria-label="Mobile navigation">
          {links.map((link, index) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={cn('mobile-link', link.id === 'contact' && 'mobile-link--accent')}
              style={{ '--i': index } as React.CSSProperties}
              onClick={(event) => handleLinkClick(event, link.id)}
            >
              <span className="mobile-link__index">{String(index + 1).padStart(2, '0')}</span>
              <span className="mobile-link__label">{link.label}</span>
              <span className="mobile-link__arrow" aria-hidden="true">
                <ArrowUpRight size={18} />
              </span>
            </a>
          ))}
        </nav>

        <div className="mobile-menu__footer">
          <p>
            <span className="pulse-dot" aria-hidden="true" />
            {profile.availability}
          </p>
          <a
            className="btn btn--acid"
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              handleLinkClick(event, 'contact');
            }}
          >
            Start a project
          </a>
          <p className="mobile-menu__email">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </div>
      </div>

      <div className="mobile-menu__watermark" aria-hidden="true">
        {profile.monogram}
      </div>
    </div>
  );
}
