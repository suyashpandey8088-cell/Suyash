import { describe, expect, it } from 'vitest';
import { projects } from './projects';

describe('project data', () => {
  it('includes the four portfolio entries', () => {
    expect(projects).toHaveLength(4);
    expect(projects.map((project) => project.index)).toEqual(['01', '02', '03', '04']);
  });

  it('keeps Redacta as the only live project with real links', () => {
    const live = projects.filter((project) => project.status === 'live');
    expect(live).toHaveLength(1);
    expect(live[0].title).toBe('Redacta');
    expect(live[0].links.length).toBeGreaterThanOrEqual(2);
    expect(live[0].links.every((link) => link.url.startsWith('https://'))).toBe(true);
  });

  it('marks placeholder projects as concepts and avoids invented links', () => {
    const concepts = projects.filter((project) => project.status === 'concept');
    expect(concepts).toHaveLength(3);
    concepts.forEach((project) => {
      expect(project.links).toEqual([]);
      expect(project.note).toBeTruthy();
      expect(project.summary.length).toBeGreaterThan(10);
    });
  });

  it('uses local artwork and descriptive alt text for every project', () => {
    projects.forEach((project) => {
      expect(project.image.src).toMatch(/^\/assets\/.*\.jpg$/);
      expect(project.image.alt.length).toBeGreaterThan(20);
      expect(project.stack.length).toBeGreaterThan(0);
      expect(project.description.length).toBeGreaterThan(80);
    });
  });
});
