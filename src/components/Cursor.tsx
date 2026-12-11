import { useEffect } from 'react';

type CursorProps = {
  trail?: boolean;
};

const MAX_TRAILS = 14;
const TRAIL_INTERVAL = 55;
const IDLE_STOP = 140;

export function Cursor({ trail = true }: CursorProps) {
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const root = document.documentElement;
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');

    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');

    const label = document.createElement('div');
    label.className = 'cursor-label';
    label.setAttribute('aria-hidden', 'true');

    document.body.append(dot, ring, label);
    root.classList.add('has-custom-cursor');

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let activeMagnetic: HTMLElement | null = null;
    let raf = 0;
    let lastMove = performance.now();
    let lastTrail = 0;
    const pool: HTMLSpanElement[] = [];
    let trails = 0;

    const setTone = (tone: string | undefined) => {
      if (tone === 'light' || tone === 'dark' || tone === 'acid') {
        root.dataset.tone = tone;
      }
    };

    const toneObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setTone(entry.target.getAttribute('data-tone') ?? undefined);
        }
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>('[data-tone]').forEach((element) => toneObserver.observe(element));

    const paint = () => {
      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      label.style.transform = `translate3d(${ringX + 18}px, ${ringY + 18}px, 0)`;
    };

    const frame = () => {
      raf = 0;
      ringX += (pointerX - ringX) * 0.22;
      ringY += (pointerY - ringY) * 0.22;
      paint();
      if (performance.now() - lastMove > IDLE_STOP && Math.abs(ringX - pointerX) < 0.4 && Math.abs(ringY - pointerY) < 0.4) {
        return;
      }
      raf = window.requestAnimationFrame(frame);
    };

    const wake = () => {
      lastMove = performance.now();
      if (!raf) raf = window.requestAnimationFrame(frame);
    };

    const spawnTrail = (x: number, y: number) => {
      if (!trail || trails >= MAX_TRAILS) return;
      const dotElement = pool.pop() ?? document.createElement('span');
      dotElement.className = 'cursor-trail-dot';
      dotElement.style.left = `${x}px`;
      dotElement.style.top = `${y}px`;
      dotElement.style.setProperty('--trail-x', `${(Math.random() - 0.5) * 12}px`);
      dotElement.style.setProperty('--trail-y', `${-6 - Math.random() * 16}px`);
      dotElement.addEventListener('animationend', () => {
        dotElement.remove();
        pool.push(dotElement);
        trails -= 1;
      }, { once: true });
      document.body.append(dotElement);
      trails += 1;
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      wake();
      if (!trail) return;
      const now = performance.now();
      if (now - lastTrail < TRAIL_INTERVAL) return;
      lastTrail = now;
      spawnTrail(event.clientX, event.clientY);
    };

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const magnetic = target.closest<HTMLElement>('[data-magnetic]');
      if (magnetic) {
        activeMagnetic = magnetic;
        const rect = magnetic.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
        const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
        magnetic.style.setProperty('--mx', `${Math.max(-12, Math.min(12, dx * 18))}px`);
        magnetic.style.setProperty('--my', `${Math.max(-12, Math.min(12, dy * 18))}px`);
      }

      const labelled = target.closest<HTMLElement>('[data-cursor-label]');
      if (labelled) {
        label.textContent = labelled.getAttribute('data-cursor-label') ?? '';
        label.classList.add('is-visible');
      }

      const expandable = target.closest<HTMLElement>('a, button, [data-cursor-expand]');
      if (expandable) ring.classList.add('is-active');
    };

    const onPointerOut = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const magnetic = target.closest<HTMLElement>('[data-magnetic]');
      if (magnetic && (!activeMagnetic || activeMagnetic === magnetic)) {
        magnetic.style.removeProperty('--mx');
        magnetic.style.removeProperty('--my');
        activeMagnetic = null;
      }
      const labelled = target.closest<HTMLElement>('[data-cursor-label]');
      if (labelled && !(event.relatedTarget instanceof Node && labelled.contains(event.relatedTarget))) {
        label.classList.remove('is-visible');
      }
      const expandable = target.closest<HTMLElement>('a, button, [data-cursor-expand]');
      if (expandable) ring.classList.remove('is-active');
    };

    const onPointerDown = () => {
      dot.classList.add('is-down');
      ring.classList.add('is-down');
    };
    const onPointerUp = () => {
      dot.classList.remove('is-down');
      ring.classList.remove('is-down');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerOver);
    window.addEventListener('pointerout', onPointerOut);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('blur', onPointerUp);

    return () => {
      window.cancelAnimationFrame(raf);
      raf = 0;
      toneObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onPointerUp);
      dot.remove();
      ring.remove();
      label.remove();
      pool.forEach((element) => element.remove());
      document.querySelectorAll('.cursor-trail-dot').forEach((element) => element.remove());
      root.classList.remove('has-custom-cursor');
    };
  }, [trail]);

  return null;
}
