import Lenis from 'lenis';
import { isReducedMotion } from './utils';

type LenisOptions = {
  duration?: number;
  easing?: (t: number) => number;
  wheelMultiplier?: number;
  touchMultiplier?: number;
};

let lenis: Lenis | null = null;
let rafId = 0;

const easing = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

function loop() {
  if (lenis) lenis.raf(performance.now());
  rafId = window.requestAnimationFrame(loop);
}

export function initLenis(options: LenisOptions = {}) {
  if (lenis || isReducedMotion()) return;
  lenis = new Lenis({
    duration: options.duration ?? 1.25,
    easing: options.easing ?? easing,
    smoothWheel: true,
    wheelMultiplier: options.wheelMultiplier ?? 1.15,
    touchMultiplier: options.touchMultiplier ?? 1.4,
  });
  rafId = window.requestAnimationFrame(loop);
}

export function getLenis() {
  return lenis;
}

export function scrollToId(id: string, duration = 1200) {
  const element = document.getElementById(id);
  if (!element) return;
  scrollToPosition(window.scrollY + element.getBoundingClientRect().top - 96, duration);
}

export function scrollToPosition(y: number, duration = 1200) {
  const top = Math.max(0, y);
  if (lenis) {
    lenis.scrollTo(top, { duration: duration / 1000, easing });
    return;
  }
  const reduce = isReducedMotion();
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
}

export function stopLenis() {
  if (rafId) window.cancelAnimationFrame(rafId);
  rafId = 0;
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
}
