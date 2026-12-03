import type { IncomingMessage, ServerResponse } from 'http';
import { handleAdminRequest } from '../src/server/adminHandler';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

async function readRawBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body || '{}');
    }
    return req.body;
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
      if (raw.length > 65536) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function writeJson(res: VercelResponse, statusCode: number, payload: unknown, setCookie?: string) {
  if (setCookie) {
    res.setHeader('Set-Cookie', setCookie);
  }
  if (typeof res.status === 'function') {
    const nextRes = res.status(statusCode);
    if (typeof nextRes.json === 'function') {
      nextRes.json(payload);
      return;
    }
  }
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const method = (req.method || 'GET').toUpperCase();
  if (!['GET', 'POST', 'DELETE'].includes(method)) {
    res.setHeader('Allow', 'GET, POST, DELETE');
    writeJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const parsedUrl = new URL(req.url || '/api/admin', 'http://localhost');
    const action = parsedUrl.searchParams.get('action') || 'session';
    const docIdParam = parsedUrl.searchParams.get('id') || undefined;
    const body = method === 'POST' ? await readRawBody(req) : undefined;

    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    const protoHeader = req.headers['x-forwarded-proto'];
    const proto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader;
    const isHttps = proto === 'https' || process.env.NODE_ENV === 'production';

    const result = await handleAdminRequest({
      method,
      action,
      docIdParam,
      body,
      cookieHeader: req.headers.cookie,
      clientIp,
      isHttps,
      env: {
        ADMIN_EMAIL: process.env.ADMIN_EMAIL,
        ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
        ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
        DATABASE_URL: process.env.DATABASE_URL,
        NODE_ENV: process.env.NODE_ENV,
        UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
        UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
      },
    });

    writeJson(res, result.status, result.body, result.setCookie);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      writeJson(res, 413, { ok: false, error: 'Payload Too Large' });
      return;
    }
    writeJson(res, 400, { ok: false, error: 'Invalid JSON request' });
  }
}
