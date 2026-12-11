import type { ProcessStage } from './types';

export const processStages: ProcessStage[] = [
  {
    index: '01',
    title: 'Discovery',
    description:
      'We start with the business, not the layout: your goals, audience, competitors and the constraints that matter. The output is a shared understanding of what success looks like.',
    deliverables: ['Stakeholder interviews', 'Audience and competitor notes', 'Success criteria'],
  },
  {
    index: '02',
    title: 'Strategy',
    description:
      'The ideas and content are organised into a structure before they become pixels. Sitemaps, user journeys and messaging are agreed so the build has a clear spine.',
    deliverables: ['Sitemap and page hierarchy', 'User journeys', 'Messaging direction'],
  },
  {
    index: '03',
    title: 'Design',
    description:
      'A visual system emerges from the strategy: typography, spacing, colour and motion rules that keep the experience coherent across every state.',
    deliverables: ['Moodboards and references', 'Interface design', 'Design system'],
  },
  {
    index: '04',
    title: 'Development',
    description:
      'The design becomes a responsive, accessible front end. Components are built deliberately, animations are tuned, and performance is treated as part of the design.',
    deliverables: ['Component build', 'Motion and interaction', 'Performance checks'],
  },
  {
    index: '05',
    title: 'Launch',
    description:
      'The final stage is preparation, not handover: testing across devices and browsers, optimisation, deployment and a clear record of how to keep the site running.',
    deliverables: ['Cross-device QA', 'Optimisation', 'Deployment and documentation'],
  },
];
