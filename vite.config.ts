import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import { handleChatRequest } from './src/server/chatHandler';
import { handleAdminRequest } from './src/server/adminHandler';

function readJsonBody(req: IncomingMessage, maxBytes = 20480): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk: Buffer | string) => {
      body += chunk.toString();
      if (body.length > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown, setCookie?: string) {
  if (setCookie) {
    res.setHeader('Set-Cookie', setCookie);
  }
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'api-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const parsedUrl = new URL(req.url || '/', 'http://localhost');
            const urlPath = parsedUrl.pathname;

            if (urlPath === '/api/admin' && ['GET', 'POST', 'DELETE'].includes(req.method || '')) {
              try {
                const method = (req.method || 'GET').toUpperCase();
                const action = parsedUrl.searchParams.get('action') || 'session';
                const docIdParam = parsedUrl.searchParams.get('id') || undefined;
                const body = method === 'POST' ? await readJsonBody(req, 65536) : undefined;
                const clientIp =
                  (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
                  req.socket?.remoteAddress ||
                  'local';

                const result = await handleAdminRequest({
                  method,
                  action,
                  docIdParam,
                  body,
                  cookieHeader: req.headers.cookie,
                  clientIp,
                  isHttps: false,
                  env: {
                    ADMIN_EMAIL: env.ADMIN_EMAIL || process.env.ADMIN_EMAIL,
                    ADMIN_PASSWORD: env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD,
                    ADMIN_SESSION_SECRET:
                      env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET,
                    DATABASE_URL: env.DATABASE_URL || process.env.DATABASE_URL,
                    NODE_ENV: env.NODE_ENV || process.env.NODE_ENV,
                    UPSTASH_REDIS_REST_URL:
                      env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_URL,
                    UPSTASH_REDIS_REST_TOKEN:
                      env.UPSTASH_REDIS_REST_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
                  },
                });

                sendJson(res, result.status, result.body, result.setCookie);
              } catch (err) {
                if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
                  sendJson(res, 413, { ok: false, error: 'Payload Too Large' });
                } else {
                  sendJson(res, 400, { ok: false, error: 'Invalid JSON request' });
                }
              }
              return;
            }

            if (urlPath === '/api/chat' && req.method === 'POST') {
              try {
                const body = await readJsonBody(req, 32768);
                const clientIp =
                  (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
                  req.socket?.remoteAddress ||
                  'local';

                const result = await handleChatRequest(body, clientIp, {
                  OPENROUTER_API_KEY: env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY,
                  OPENROUTER_MODEL: env.OPENROUTER_MODEL || process.env.OPENROUTER_MODEL,
                  GEMINI_API_KEY: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
                  GEMINI_MODEL: env.GEMINI_MODEL || process.env.GEMINI_MODEL,
                  VITE_SITE_URL: env.VITE_SITE_URL || process.env.VITE_SITE_URL,
                  DATABASE_URL: env.DATABASE_URL || process.env.DATABASE_URL,
                  UPSTASH_REDIS_REST_URL:
                    env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_URL,
                  UPSTASH_REDIS_REST_TOKEN:
                    env.UPSTASH_REDIS_REST_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
                });

                sendJson(res, result.status, result.body);
              } catch (err) {
                if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
                  sendJson(res, 413, { ok: false, error: 'Payload Too Large' });
                } else {
                  sendJson(res, 400, { ok: false, error: 'Invalid JSON request' });
                }
              }
              return;
            }

            if (urlPath === '/api/contact' && req.method === 'POST') {
              try {
                const data = (await readJsonBody(req, 20480)) as Record<string, unknown>;

                // Check honeypot
                if (data.website || data.honeypot) {
                  res.writeHead(204);
                  res.end();
                  return;
                }

                // Check environment configuration
                const resendApiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY;
                const toEmail = env.CONTACT_TO_EMAIL || process.env.CONTACT_TO_EMAIL;
                const fromEmail = env.CONTACT_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL;

                if (!resendApiKey || !toEmail || !fromEmail) {
                  sendJson(res, 503, {
                    ok: false,
                    code: 'NOT_CONFIGURED',
                    message:
                      'Our enquiry form is not connected yet. Please reach us using the contact details on this page.',
                  });
                  return;
                }

                sendJson(res, 200, {
                  ok: true,
                  id: 'WN-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
                });
              } catch (err) {
                if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
                  sendJson(res, 413, { ok: false, error: 'Payload Too Large' });
                } else {
                  sendJson(res, 400, { ok: false, error: 'Invalid JSON request' });
                }
              }
              return;
            }

            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      host: true,
    },
  };
});
