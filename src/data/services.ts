import type { Service } from './types';

export const services: Service[] = [
  {
    id: 'business',
    index: '01',
    title: 'Business Websites',
    description:
      'Professional sites that establish credibility, explain what you do, and turn visitors into enquiries.',
    tags: ['Brand systems', 'Conversion structure', 'CMS-ready builds'],
    glyph: 1,
  },
  {
    id: 'portfolio',
    index: '02',
    title: 'Portfolio Websites',
    description:
      'Editorial, personality-led portfolios for creators and professionals who want their work to feel unmistakably theirs.',
    tags: ['Art direction', 'Editorial layout', 'Image systems'],
    glyph: 2,
  },
  {
    id: 'landing',
    index: '03',
    title: 'Landing Pages',
    description:
      'Focused, conversion-oriented pages for product launches, campaigns, events and early-stage startups.',
    tags: ['Messaging', 'A/B-ready structure', 'Performance'],
    glyph: 3,
  },
  {
    id: 'ecommerce',
    index: '04',
    title: 'E-commerce Websites',
    description:
      'Modern shopping experiences with intuitive discovery, clear product presentation and a checkout flow that feels effortless.',
    tags: ['Product browsing', 'Checkout UX', 'Payments integration'],
    glyph: 4,
  },
  {
    id: 'interactive',
    index: '05',
    title: 'Interactive Websites',
    description:
      'Scroll-based storytelling, advanced animation, 3D moments and immersive interactions — built to perform, not just impress.',
    tags: ['Three.js', 'Scroll choreography', 'Micro-interactions'],
    glyph: 5,
  },
  {
    id: 'redesign',
    index: '06',
    title: 'Website Redesign',
    description:
      'Transforming an outdated site into a faster, clearer and more distinctive digital presence without losing what already works.',
    tags: ['Audit', 'Visual refresh', 'Migration'],
    glyph: 6,
  },
];
