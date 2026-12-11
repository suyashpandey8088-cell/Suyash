import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRateLimiter, handleContactRequest } from './contact-service.mjs';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export function createApp({
  env = process.env,
  distDir = path.resolve(currentDir, '../dist'),
  serveStatic = true,
} = {}) {
  const app = express();
  app.disable('x-powered-by');
  const rateLimiter = createRateLimiter();

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: true }));
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const result = await handleContactRequest(req.body, {
        env,
        rateLimiter,
        clientIp: req.ip ?? 'unknown',
      });
      res.status(result.status);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result.body));
    } catch (error) {
      console.error('Contact endpoint error:', error);
      res.status(500);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, code: 'SERVER_ERROR', message: 'Something went wrong.' }));
    }
  });

  app.use((error, _req, res, _next) => {
    if (error && (error.type === 'entity.parse.failed' || error.type === 'entity.too.large')) {
      res.status(400);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, code: 'INVALID_JSON' }));
      return;
    }
    res.status(500);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, code: 'SERVER_ERROR' }));
  });

  if (serveStatic) {
    app.use(express.static(distDir, { fallthrough: true }));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, code: 'NOT_FOUND' }));
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(404);
        res.end('Build output not found. Run npm run build first.');
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(indexFile);
    });
  }

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentDir, 'index.mjs')) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, '0.0.0.0', () => {
    console.log(`Portfolio server listening on http://0.0.0.0:${port}`);
  });
}
