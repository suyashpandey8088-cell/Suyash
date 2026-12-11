import type { IncomingMessage } from 'node:http';
import type { Plugin } from 'vite';
import {
  createRateLimiter,
  handleContactRequest,
  type ContactEnv,
} from '../server/contact-service.mjs';

const MAX_BODY_BYTES = 16 * 1024;
const rateLimiter = createRateLimiter();

async function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export function contactApiPlugin(): Plugin {
  return {
    name: 'portfolio-contact-api',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.end(JSON.stringify({ ok: false, code: 'METHOD_NOT_ALLOWED' }));
          return;
        }

        try {
          const raw = await readBody(req as unknown as IncomingMessage);
          let payload: unknown;
          try {
            payload = JSON.parse(raw.toString('utf8'));
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, code: 'INVALID_JSON' }));
            return;
          }

          const forwarded = String(req.headers['x-forwarded-for'] ?? '').split(',')[0]?.trim();
          const result = await handleContactRequest(payload, {
            env: process.env as ContactEnv,
            rateLimiter,
            clientIp: forwarded || 'local',
          });

          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.body));
        } catch (error) {
          next(error);
        }
      });

      server.middlewares.use('/api/health', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true }));
      });
    },
  };
}
