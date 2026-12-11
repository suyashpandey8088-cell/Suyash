// @vitest-environment node
import { createServer } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './index.mjs';

let captureServer;
let appServer;
let baseUrl;
let received = [];

function listen(server) {
  return new Promise((resolve) => {
    const listeningServer = server.listen(0, '127.0.0.1', () => resolve(listeningServer));
  });
}

function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

beforeAll(async () => {
  captureServer = createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      received.push({ url: req.url, body: JSON.parse(body) });
      res.statusCode = 200;
      res.end('ok');
    });
  });
  await listen(captureServer);
  const capturePort = captureServer.address().port;

  appServer = await listen(
    createApp({
      serveStatic: false,
      env: {
        ...process.env,
        CONTACT_WEBHOOK_URL: `http://127.0.0.1:${capturePort}/hook`,
      },
    }),
  );
  baseUrl = `http://127.0.0.1:${appServer.address().port}`;
});

afterAll(async () => {
  if (appServer) await close(appServer);
  if (captureServer) await close(captureServer);
});

describe('contact API', () => {
  it('accepts a valid enquiry and forwards it to the configured webhook', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Suyash Test',
        email: 'hello@example.com',
        brand: 'Studio',
        projectType: 'Interactive Experience',
        budget: '',
        message: 'A complete enquiry for testing the API.',
      }),
    });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.ok).toBe(true);
    expect(typeof data.reference).toBe('string');
    expect(received).toHaveLength(1);
    expect(received[0].url).toBe('/hook');
    expect(received[0].body).toMatchObject({
      name: 'Suyash Test',
      email: 'hello@example.com',
      projectType: 'Interactive Experience',
      source: 'portfolio-contact-form',
    });
  });

  it('rejects an invalid enquiry with a JSON 400', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'bad', message: 'short' }),
    });
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.code).toBe('VALIDATION_ERROR');
  });

  it('rejects malformed JSON', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not json',
    });
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.code).toBe('INVALID_JSON');
  });

  it('exposes a health endpoint', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('returns 404 for unknown API routes', async () => {
    const response = await fetch(`${baseUrl}/api/unknown`);
    expect(response.status).toBe(404);
  });
});
