export type ProjectStatus = 'live' | 'concept';

export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  id: string;
  index: string;
  title: string;
  category: string;
  status: ProjectStatus;
  summary: string;
  description: string;
  highlights?: string[];
  stack: string[];
  links: ProjectLink[];
  image: {
    src: string;
    alt: string;
    position?: string;
    /** Optional WebP source; the JPEG `src` remains the fallback. */
    webp?: string;
  };
  /** 'left' places the visual on the left; 'right' mirrors the slide. */
  visualSide?: 'left' | 'right';
  /** Small honest note shown in the project footer. */
  note?: string;
};

export type Service = {
  id: string;
  index: string;
  title: string;
  description: string;
  tags: string[];
  glyph: number;
};

export type ProcessStage = {
  index: string;
  title: string;
  description: string;
  deliverables: string[];
};

export type TechItem = {
  name: string;
  category: string;
  note: string;
};

export type WhyPoint = {
  index: string;
  title: string;
  description: string;
};

export type Stat = {
  value: number;
  label: string;
  detail: string;
};

export type Testimonial = {
  quote: string;
  name: string;
  company?: string;
  project?: string;
  photoUrl?: string;
};
