import type { Testimonial } from './types';

/**
 * Testimonials are intentionally empty by default.
 *
 * The section is rendered only when real, approved feedback exists — never
 * with invented quotes. To add one, append an entry below (and optionally a
 * photograph URL) and the section will appear automatically:
 *
 * {
 *   quote: 'The finished site felt unmistakably like our brand.',
 *   name: 'Client Name',
 *   company: 'Company',
 *   project: 'Project name',
 *   photoUrl: '/assets/testimonial.jpg',
 * }
 */
export const testimonials: Testimonial[] = [];
