import { describe, expect, it } from 'vitest';
import { PROJECT_TYPES, validateContact } from './contact';

const base = {
  name: 'Suyash Test',
  email: 'hello@example.com',
  brand: '',
  projectType: PROJECT_TYPES[0],
  budget: '',
  message: 'I would like to discuss a new website for my studio.',
};

describe('validateContact', () => {
  it('accepts a complete enquiry', () => {
    const result = validateContact(base);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.data.email).toBe('hello@example.com');
  });

  it('rejects a missing name and message', () => {
    const result = validateContact({ ...base, name: '', message: 'short' });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeTruthy();
    expect(result.errors.message).toBeTruthy();
  });

  it('rejects an invalid email', () => {
    const result = validateContact({ ...base, email: 'not-an-email' });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeTruthy();
  });

  it('rejects an unknown project type', () => {
    const result = validateContact({ ...base, projectType: 'Unknown' });
    expect(result.valid).toBe(false);
    expect(result.errors.projectType).toBeTruthy();
  });

  it('trims optional fields and omits empty values', () => {
    const result = validateContact({ ...base, brand: '  Studio  ', budget: '   ' });
    expect(result.valid).toBe(true);
    expect(result.data.brand).toBe('Studio');
    expect(result.data.budget).toBeUndefined();
  });

  it('enforces the message length limit', () => {
    const result = validateContact({ ...base, message: 'x'.repeat(2001) });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toContain('2,000');
  });
});
