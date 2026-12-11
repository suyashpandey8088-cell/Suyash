/**
 * A single, rAF-batched scroll ticker shared by every scroll-linked effect.
 *
 * Each effect registers a driver that receives the current scroll position and
 * viewport height. Drivers read their geometry once (or on resize) and write
 * CSS custom properties / transforms, so scrolling never triggers React
 * re-renders or repeated layout reads mid-frame.
 */

type Driver = {
  update: (scrollY: number, viewportHeight: number) => void;
  measure?: () => void;
};

const drivers = new Set<Driver>();

let frameId = 0;
let needsMeasure = false;
let started = false;
let viewportHeight = typeof window === 'undefined' ? 0 : window.innerHeight;

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

function tick() {
  frameId = 0;
  if (typeof window === 'undefined') return;

  if (needsMeasure) {
    needsMeasure = false;
    drivers.forEach((driver) => driver.measure?.());
  }

  const scrollY = window.scrollY;
  const vh = viewportHeight || window.innerHeight;

  drivers.forEach((driver) => driver.update(scrollY, vh));
}

function schedule() {
  if (frameId || typeof window === 'undefined') return;
  frameId = window.requestAnimationFrame(tick);
}

function onScroll() {
  schedule();
}

function onResize() {
  if (typeof window === 'undefined') return;
  viewportHeight = window.innerHeight;
  needsMeasure = true;
  schedule();
}

/**
 * Starts the shared engine. Safe to call more than once; returns a stop
 * function for teardown (tests, HMR).
 */
export function startScrollEngine() {
  if (started || typeof window === 'undefined') {
    return () => {};
  }
  started = true;
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  drivers.forEach((driver) => driver.measure?.());
  tick();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    started = false;
  };
}

/** Registers a driver; returns an unregister function. */
export function registerDriver(driver: Driver) {
  drivers.add(driver);
  driver.measure?.();
  schedule();
  return () => {
    drivers.delete(driver);
  };
}

/**
 * Tracks a section and exposes its scroll progress (0 → 1) as `--p` on the
 * element, optionally invoking `onProgress` for React-side discrete updates.
 */
export function watchSection(
  element: HTMLElement | null | undefined,
  onProgress?: (progress: number) => void,
) {
  if (!element || typeof window === 'undefined') return () => {};

  let top = 0;
  let height = 0;

  const measure = () => {
    const rect = element.getBoundingClientRect();
    top = rect.top + window.scrollY;
    height = element.offsetHeight;
  };

  measure();

  let last = -1;
  return registerDriver({
    measure,
    update: (scrollY, vh) => {
      const distance = Math.max(1, height - vh);
      const progress = clamp01((scrollY - top) / distance);
      const rounded = Math.round(progress * 1000) / 1000;
      if (rounded !== last) {
        last = rounded;
        element.style.setProperty('--p', rounded.toFixed(4));
      }
      onProgress?.(progress);
    },
  });
}

/**
 * Tracks an element's own span (0 → 1) rather than its viewport crossing.
 * Useful for hero parallax and sticky panels where "how far through this
 * element are we" is the meaningful value.
 */
export function watchSpan(
  element: HTMLElement | null | undefined,
  onProgress?: (progress: number) => void,
) {
  if (!element || typeof window === 'undefined') return () => {};

  let top = 0;
  let height = 0;
  const measure = () => {
    const rect = element.getBoundingClientRect();
    top = rect.top + window.scrollY;
    height = Math.max(1, element.offsetHeight);
  };
  measure();

  let last = -1;
  return registerDriver({
    measure,
    update: (scrollY) => {
      const progress = clamp01((scrollY - top) / height);
      const rounded = Math.round(progress * 1000) / 1000;
      if (rounded !== last) {
        last = rounded;
        element.style.setProperty('--p', rounded.toFixed(4));
      }
      onProgress?.(progress);
    },
  });
}

export function getScrollY() {
  return typeof window === 'undefined' ? 0 : window.scrollY;
}

export function getViewportHeight() {
  return typeof window === 'undefined' ? 0 : viewportHeight || window.innerHeight;
}

export { clamp01 };
