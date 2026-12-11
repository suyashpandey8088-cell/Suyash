import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

type SectionHeadProps = {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'left' | 'right';
  meta?: ReactNode;
  className?: string;
};

export function SectionHead({
  eyebrow,
  title,
  intro,
  align = 'left',
  meta,
  className,
}: SectionHeadProps) {
  return (
    <header className={cn('section-head', align === 'right' && 'section-head--right', className)}>
      <div className="section-head__main">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="section-head__title">{title}</h2>
        {intro ? <p className="section-head__intro">{intro}</p> : null}
      </div>
      {meta ? <div className="section-head__meta">{meta}</div> : null}
    </header>
  );
}
