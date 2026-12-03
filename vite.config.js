import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleChatRequest } from './src/server/chatHandler.js';
import { handleAdminRequest } from './src/server/adminHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJsonBody(req, maxBytes = 32768) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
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

function sendJson(res, status, payload, setCookie) {
  if (setCookie) {
    res.setHeader('Set-Cookie', setCookie);
  }
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'webnexora-api-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const parsedUrl = new URL(req.url || '/', 'http://localhost');
            const urlPath = parsedUrl.pathname;

            if (urlPath === '/api/chat' && req.method === 'POST') {
              try {
                const body = await readJsonBody(req, 32768);
                const clientIp =
                  req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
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

            if (urlPath === '/api/admin' && ['GET', 'POST', 'DELETE'].includes(req.method || '')) {
              try {
                const method = (req.method || 'GET').toUpperCase();
                const action = parsedUrl.searchParams.get('action') || 'session';
                const docIdParam = parsedUrl.searchParams.get('id') || undefined;
                const body = method === 'POST' ? await readJsonBody(req, 65536) : undefined;
                const clientIp =
                  req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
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
    build: {
      sourcemap: false,
    },
  };
});
