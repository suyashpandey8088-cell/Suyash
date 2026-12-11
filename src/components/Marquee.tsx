import { cn } from '../lib/utils';

const rowOne = [
  'React',
  'Three.js',
  'GSAP',
  'TypeScript',
  'Motion design',
  'Performance',
  'Accessibility',
  'Interface systems',
];

const rowTwo = [
  'Scroll storytelling',
  '3D & interaction',
  'Editorial typography',
  'Responsive layouts',
  'API integration',
  'Client-side privacy',
  'Design engineering',
];

function MarqueeRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className={cn('marquee__row', reverse && 'marquee__row--reverse')} aria-hidden="true">
      <div className="marquee__track">
        {[...items, ...items].map((item, index) => (
          <span className="marquee__item" key={`${item}-${index}`}>
            <span>{item}</span>
            <span className="marquee__slash">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <section className="marquee" data-tone="dark" aria-label="Capabilities and tools">
      <MarqueeRow items={rowOne} />
      <MarqueeRow items={rowTwo} reverse />
      <p className="sr-only">
        Tools and capabilities used across projects: React, Three.js, GSAP, TypeScript, motion design,
        performance, accessibility, interface systems, scroll storytelling, editorial typography and
        responsive layouts.
      </p>
    </section>
  );
}
