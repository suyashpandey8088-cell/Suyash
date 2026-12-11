import { useEffect, useRef, useState } from 'react';
import { cn } from './utils';

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
};

/**
 * A small IntersectionObserver reveal. Content is visible by default; the
 * hidden state is only applied after the page has confirmed JavaScript and
 * motion is allowed.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  threshold = 0.01,
  rootMargin = '0px 0px -2% 0px',
  once = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }

    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setShown(true);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal();
          if (once) observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(element);

    // Safety net. A short block pinned to the very end of the document (the
    // footer line, a one-row note) can never satisfy a percentage threshold
    // once the page stops scrolling; it would stay hidden for good. Anything
    // genuinely on screen is therefore revealed after a grace period too.
    const fallback = window.setTimeout(() => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) reveal();
    }, 2500);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [threshold, rootMargin, once]);

  return (
    <div
      ref={ref}
      className={cn('reveal', shown ? 'is-in' : '', className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
