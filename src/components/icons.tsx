type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

const base = (size: number, strokeWidth: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true,
  focusable: false,
});

export function ArrowUpRight({ size = 18, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

export function ArrowRight({ size = 20, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </svg>
  );
}

export function ArrowDown({ size = 18, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M12 4v16" />
      <path d="m6 14 6 6 6-6" />
    </svg>
  );
}

export function Mail({ size = 18, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}

export function Github({ size = 18, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M9 19c-4.4 0-8-2.7-8-6 0-2.1 1.1-3.6 2.7-4.5.3 1.2 1 2.1 2 2.7-.9-.5-1.7-1.3-2.3-2.2-.4 1.3-1 2.3-2 3.1 1.1-.1 2.2-.1 3.3 0" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export function Linkedin({ size = 18, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 11v5" />
      <path d="M5.5 14.5h2a2 2 0 0 0 2-2V9a2.5 2.5 0 0 0-2.5-2.5h-1A2.5 2.5 0 0 0 3 9v5" />
      <path d="M8 8h.01M12 8h.01M16 8h.01" />
    </svg>
  );
}

export function Check({ size = 18, strokeWidth = 1.6, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

export function Copy({ size = 16, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <rect x="9" y="9" width="11" height="11" rx="1" />
      <path d="M5 15V5a1 1 0 0 1 1-1h10" />
    </svg>
  );
}

export function Close({ size = 22, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function Menu({ size = 22, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

export function External({ size = 14, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function Chevron({ size = 16, strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg {...base(size, strokeWidth, className)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
