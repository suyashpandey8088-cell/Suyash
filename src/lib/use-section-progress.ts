import { useEffect, useRef } from 'react';
import { watchSection } from './scroll-engine';

/**
 * Marks a section element with `--p` (0 → 1) as it scrolls through the
 * viewport. CSS can drive hairlines, masks and parallax from that value.
 */
export function useSectionProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return watchSection(element);
  }, []);

  return ref;
}
