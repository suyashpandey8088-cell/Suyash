// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createRateLimiter,
  deliverContact,
  handleContactRequest,
  validateContactPayload,
} from './contact-service.mjs';

const payload = {
  name: 'Suyash Test',
  email: 'hello@example.com',
  brand: 'Studio',
  projectType: 'Business Website',
  budget: '₹75,000',
  message: 'I would like to discuss a new website for my studio.',
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('validateContactPayload', () => {
  it('accepts a valid payload and normalises whitespace', () => {
    const result = validateContactPayload({ ...payload, name: '  Suyash Test  ' });
    expect(result.valid).toBe(true);
    expect(result.data.name).toBe('Suyash Test');
    expect(result.data.email).toBe('hello@example.com');
  });

  it('rejects invalid email, short message and unknown project type', () => {
    const result = validateContactPayload({
      ...payload,
      email: 'bad',
      message: 'too short',
      projectType: 'Not a real service',
    });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeTruthy();
    expect(result.errors.message).toBeTruthy();
    expect(result.errors.projectType).toBeTruthy();
  });

  it('strips control characters', () => {
    const result = validateContactPayload({ ...payload, message: 'Hello\u0000 world\u0007' });
    expect(result.data.message).toBe('Hello world');
  });
});

describe('createRateLimiter', () => {
  it('allows up to the configured limit and then rejects', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 60_000 });
    expect(limiter('client').allowed).toBe(true);
    expect(limiter('client').allowed).toBe(true);
    const blocked = limiter('client');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });
});

describe('deliverContact', () => {
  it('posts to a configured webhook', async () => {
    const fetchMock = vi.fn(async () => new Response('', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const result = await deliverContact({
      data: payload,
      env: { CONTACT_WEBHOOK_URL: 'https://example.com/hook' },
    });
    expect(result.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://example.com/hook');
    expect(JSON.parse(init.body)).toMatchObject({ name: 'Suyash Test', source: 'portfolio-contact-form' });
  });

  it('reports when no delivery transport is configured', async () => {
    const result = await deliverContact({ data: payload, env: {} });
    expect(result).toMatchObject({ ok: false, code: 'EMAIL_NOT_CONFIGURED' });
  });

  it('reports webhook failures', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })));
    const result = await deliverContact({
      data: payload,
      env: { CONTACT_WEBHOOK_URL: 'https://example.com/hook' },
    });
    expect(result).toMatchObject({ ok: false, code: 'DELIVERY_FAILED' });
  });
});

describe('handleContactRequest', () => {
  it('returns a reference for a valid request', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 200 })));
    const result = await handleContactRequest(payload, {
      env: { CONTACT_WEBHOOK_URL: 'https://example.com/hook' },
      rateLimiter: () => ({ allowed: true }),
      clientIp: '127.0.0.1',
    });
    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
    expect(typeof result.body.reference).toBe('string');
  });

  it('rejects invalid payloads with 400', async () => {
    const result = await handleContactRequest({ ...payload, email: 'nope' });
    expect(result.status).toBe(400);
    expect(result.body.code).toBe('VALIDATION_ERROR');
  });

  it('rejects honeypot submissions', async () => {
    const result = await handleContactRequest({ ...payload, website: 'https://spam.example' });
    expect(result.status).toBe(400);
    expect(result.body.code).toBe('SPAM_DETECTED');
  });

  it('returns 503 when delivery is not configured', async () => {
    const result = await handleContactRequest(payload, { env: {}, rateLimiter: () => ({ allowed: true }) });
    expect(result.status).toBe(503);
    expect(result.body.code).toBe('EMAIL_NOT_CONFIGURED');
  });

  it('enforces the rate limit', async () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 200 })));
    const env = { CONTACT_WEBHOOK_URL: 'https://example.com/hook' };
    const first = await handleContactRequest(payload, { env, rateLimiter: limiter, clientIp: '1.2.3.4' });
    const second = await handleContactRequest(payload, { env, rateLimiter: limiter, clientIp: '1.2.3.4' });
    expect(first.status).toBe(200);
    expect(second.status).toBe(429);
    expect(second.body.code).toBe('RATE_LIMITED');
  });
});
