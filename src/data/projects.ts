import type { Project } from './types';

/**
 * Project data is the single source of truth for the work section.
 * Projects 02–04 are clearly marked concepts: replace the title, copy,
 * image and links with a real engagement when it is ready.
 */
export const projects: Project[] = [
  {
    id: 'redacta',
    index: '01',
    title: 'Redacta',
    category: 'Privacy Tool · Client-Side',
    status: 'live',
    summary: 'A privacy-first workspace that finds and redacts sensitive data entirely in the browser.',
    description:
      'Redacta detects emails, phone numbers, IP addresses, PAN, Aadhaar and credit-card numbers, validates each candidate, and masks or pseudonymizes it before anything leaves the tab. Built as a static, client-side application, it removes the server from the trust model rather than asking users to rely on one.',
    highlights: [
      'Six detectors with format, range and Luhn validation',
      'Full mask, partial mask and stable pseudonyms',
      'Web Worker scanning with a local-only audit trail',
    ],
    stack: ['React', 'TypeScript', 'Client-side JavaScript', 'Web Workers'],
    links: [
      { label: 'View live website', url: 'https://redacta-nu.vercel.app/' },
      { label: 'GitHub repository', url: 'https://github.com/suyashpandey8088-cell/Redacta' },
    ],
    image: {
      src: '/assets/redacta-cover.jpg',
      webp: '/assets/redacta-cover.webp',
      alt: 'An editorial still life of a warm paper document partly covered by black redaction bars with a single lime accent.',
      position: 'center 38%',
    },
    visualSide: 'left',
    note: 'Live product. The visual is an editorial composition, not a product screenshot.',
  },
  {
    id: 'business',
    index: '02',
    title: 'Business Website',
    category: 'Business Website · Concept',
    status: 'concept',
    summary: 'A conversion-led site for a growing company.',
    description:
      'A representative business-site concept: a clear information hierarchy, credible storytelling and a fast, accessible build. The structure moves visitors from first impression to enquiry without unnecessary friction.',
    highlights: [
      'Clear narrative hierarchy',
      'Conversion-focused calls to action',
      'Responsive, accessible interface',
    ],
    stack: ['Discovery', 'Interface design', 'Responsive build'],
    links: [],
    image: {
      src: '/assets/project-business.jpg',
      webp: '/assets/project-business.webp',
      alt: 'A minimal architectural interior with tall windows, pale plaster walls and a single lime-green chair.',
      position: 'center 45%',
    },
    visualSide: 'right',
    note: 'Concept direction — case study in progress.',
  },
  {
    id: 'portfolio',
    index: '03',
    title: 'Personal Portfolio',
    category: 'Portfolio Website · Concept',
    status: 'concept',
    summary: 'An editorial portfolio for a creative professional.',
    description:
      'A personal brand site concept built around strong typography, generous pacing and a single clear call to action. The work is allowed to breathe, while the navigation stays quiet and the experience remains quick to explore.',
    highlights: [
      'Editorial typographic system',
      'Slow, deliberate pacing',
      'Work-first information architecture',
    ],
    stack: ['Art direction', 'Editorial layout', 'Front-end build'],
    links: [],
    image: {
      src: '/assets/project-portfolio.jpg',
      webp: '/assets/project-portfolio.webp',
      alt: 'Stacked translucent sheets of frosted acrylic, vellum and brushed silver film arranged in a spiral.',
      position: 'center 50%',
    },
    visualSide: 'left',
    note: 'Concept direction — case study in progress.',
  },
  {
    id: 'experimental',
    index: '04',
    title: 'Experimental Digital Experience',
    category: 'Interactive · Concept',
    status: 'concept',
    summary: 'A scroll-driven experience with layered motion and a 3D centerpiece.',
    description:
      'A concept for an immersive, animation-led digital experience: layered visuals, scroll choreography and a bespoke 3D moment that responds to the visitor. The ambition is high, but every effect is tied to a clear narrative beat.',
    highlights: [
      'Scroll-controlled 3D',
      'Layered image and type choreography',
      'Performance-aware animation',
    ],
    stack: ['Three.js', 'GSAP', 'React'],
    links: [],
    image: {
      src: '/assets/project-experimental.jpg',
      webp: '/assets/project-experimental.webp',
      alt: 'A liquid-chrome sculpture twisting upward against a charcoal background with a lime reflection.',
      position: 'center 45%',
    },
    visualSide: 'right',
    note: 'Concept direction — case study in progress.',
  },
];
