import { useEffect } from 'react';
import { registerDriver } from '../lib/scroll-engine';

/**
 * Top progress hairline plus a slim chapter rail of ticks on the left edge.
 * Everything is written straight to the DOM inside the shared rAF ticker.
 */
export function ScrollProgress() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.scroll-progress__bar');
    const ticks = document.querySelector<HTMLElement>('.section-ticks');
    const root = document.documentElement;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));

    let geometry: Array<{ top: number; height: number }> = [];
    let dots: HTMLSpanElement[] = [];
    let activeIndex = -1;
    let scrolled = '';

    const measure = () => {
      const docHeight = root.scrollHeight;
      geometry = sections.map((element) => {
        const rect = element.getBoundingClientRect();
        return { top: rect.top + window.scrollY, height: rect.height };
      });

      if (ticks) {
        ticks.style.height = `${docHeight}px`;
        ticks.replaceChildren();
        dots = geometry.map((section) => {
          const dot = document.createElement('span');
          dot.className = 'section-tick';
          dot.style.top = `${Math.min(docHeight - 1, section.top)}px`;
          ticks.append(dot);
          return dot;
        });
      }
    };

    const update = (scrollY: number, viewportHeight: number) => {
      const scrollable = Math.max(1, root.scrollHeight - viewportHeight);
      const progress = Math.min(1, Math.max(0, scrollY / scrollable));

      if (bar) bar.style.transform = `scaleX(${progress})`;
      const nextScrolled = scrollY > 24 ? 'true' : 'false';
      if (nextScrolled !== scrolled) {
        scrolled = nextScrolled;
        root.dataset.scrolled = nextScrolled;
      }

      const next = geometry.reduce(
        (current, section, index) => (section.top <= scrollY + viewportHeight * 0.45 ? index : current),
        0,
      );

      if (next !== activeIndex) {
        activeIndex = next;
        dots.forEach((dot, index) => dot.classList.toggle('is-active', index === next));
      }
    };

    window.addEventListener('load', measure);
    if (typeof document.fonts?.ready?.then === 'function') {
      document.fonts.ready.then(() => measure());
    }

    const unregister = registerDriver({ measure, update });
    return () => {
      window.removeEventListener('load', measure);
      unregister();
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress__bar" />
      </div>
      <div className="section-ticks" aria-hidden="true" />
    </>
  );
}
