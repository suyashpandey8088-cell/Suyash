import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bodoni Moda"', 'Times New Roman', 'serif'],
        sans: ['Inter', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['"Space Mono"', 'SFMono-Regular', 'Consolas', 'monospace'],
        italic: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#f4f0e8',
        paper2: '#eae4d7',
        ink: '#11110f',
        ink2: '#1b1a17',
        silver: '#a9a396',
        acid: '#d8ff3e',
        signal: '#ff5a36',
      },
      letterSpacing: {
        tightest: '-0.055em',
        editorial: '-0.035em',
      },
      boxShadow: {
        card: '0 30px 80px -40px rgba(17, 17, 15, 0.45)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
        marqueeReverse: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(50%, 0, 0)' },
        },
        pulse: {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.45, transform: 'scale(0.82)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -10px, 0)' },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        marqueeReverse: 'marqueeReverse 32s linear infinite',
        pulse: 'pulse 2.6s ease-in-out infinite',
        drift: 'drift 9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
